---
slug: openai-function-calling-tool-use-guide
title: "OpenAI Function Calling Tutorial: Tool Use for Real Apps"
category: AI · LLM
date: December 7, 2026
excerpt: An OpenAI function calling tutorial with the Responses API — define strict tools, run the tool loop in Python and Laravel, use structured outputs, and keep tool calls safe.
tags: OpenAI, Function Calling, Python, Laravel, AI Agents
meta_title: "OpenAI Function Calling Tutorial: Python & Laravel"
meta_description: "OpenAI function calling tutorial: define strict tools, run the tool-call loop in Python and Laravel with the Responses API, plus structured outputs and safety."
cover_img: /images/blog/openai-function-calling-tool-use-guide.svg
---
OpenAI function calling lets the model ask *your code* to do something: look up an order, search products, create a ticket. You describe each tool with a name and a JSON Schema; the model replies with a `function_call` containing arguments; your code runs the function and sends the result back as a `function_call_output`; the model then writes the final answer. The model never executes anything itself.

This OpenAI function calling tutorial uses the Responses API and covers the full loop in Python and in Laravel, strict schemas, structured outputs, and the error and safety handling that real apps need. It assumes you can already make a basic call; if not, start with [building an LLM chatbot in Python](/blog/python-llm-chatbot-tutorial) or [Laravel OpenAI integration](/blog/openai-api-laravel-integration).

## What function calling is

Without tools, a chatbot can only talk. With the OpenAI tools API, it can act on live data:

- "Where is order A1001?" → the model calls `get_order_status(order_id="A1001")`.
- "Show me desks under 300 dollars" → the model calls `search_products(query="desk", max_price=300)`.
- "Hi!" → no tool needed; the model just answers.

One round trip looks like this:

1. You send the user message plus the list of tools.
2. The model returns either text or one or more `function_call` items, each with a `name`, a `call_id` and JSON `arguments`.
3. You run each function and send back a `function_call_output` with the same `call_id`.
4. The model reads the results and either answers or calls more tools.

The model chooses *which* tool and *what* arguments. Your code decides whether the call is allowed and what it actually does. Keeping that boundary clear is the whole safety story.

## Defining tools

A tool in the Responses API is a flat object: `type`, `name`, `description`, `parameters` (JSON Schema) and `strict`.

```python
TOOLS = [
    {
        "type": "function",
        "name": "get_order_status",
        "description": "Get the shipping status of one of the current customer's orders.",
        "parameters": {
            "type": "object",
            "properties": {
                "order_id": {"type": "string", "description": "Order number, e.g. A1001"},
            },
            "required": ["order_id"],
            "additionalProperties": False,
        },
        "strict": True,
    },
    {
        "type": "function",
        "name": "search_products",
        "description": "Search the product catalog by keyword, optionally under a maximum price in USD.",
        "parameters": {
            "type": "object",
            "properties": {
                "query": {"type": "string"},
                "max_price": {"type": ["number", "null"], "description": "Null for no limit"},
            },
            "required": ["query", "max_price"],
            "additionalProperties": False,
        },
        "strict": True,
    },
]
```

With `strict: True` the model's arguments are guaranteed to match the schema. Strict mode has rules, listed in [OpenAI's function calling guide](https://developers.openai.com/api/docs/guides/function-calling):

- `additionalProperties` must be `false` on every object.
- Every property must be listed in `required`.
- Optional fields are expressed by allowing `null`, as with `max_price` above.

Write descriptions for the model, not for humans reading your code. Say when to use the tool, what each argument means and the expected format. Vague descriptions are the most common reason a model calls the wrong tool or none at all.

### Controlling tool choice

- `tool_choice="auto"` (default): the model decides.
- `tool_choice="required"`: it must call at least one tool.
- `tool_choice={"type": "function", "name": "search_products"}`: force one specific tool.
- `parallel_tool_calls=False`: at most one tool call per turn, useful when calls depend on each other.

## Handling function calls in Python

The loop below runs until the model stops calling tools, with a hard limit on rounds so a confused model cannot loop forever.

```python
# tools_demo.py
import json
import os

from openai import OpenAI

client = OpenAI()  # reads OPENAI_API_KEY
MODEL = os.environ["OPENAI_MODEL"]

ORDERS = {"A1001": {"status": "shipped", "eta": "2026-12-10"},
          "A1002": {"status": "processing", "eta": None}}
PRODUCTS = [{"name": "Oak standing desk", "price": 289.0},
            {"name": "Walnut desk", "price": 449.0},
            {"name": "Desk lamp", "price": 39.0}]

def get_order_status(order_id: str) -> dict:
    order = ORDERS.get(order_id.upper())
    return order if order else {"error": f"No order {order_id} for this customer."}

def search_products(query: str, max_price: float | None) -> list[dict]:
    return [p for p in PRODUCTS
            if query.lower() in p["name"].lower()
            and (max_price is None or p["price"] <= max_price)][:5]

REGISTRY = {"get_order_status": get_order_status, "search_products": search_products}

def execute(call) -> str:
    fn = REGISTRY.get(call.name)
    if fn is None:
        return json.dumps({"error": f"Unknown tool {call.name}"})
    try:
        args = json.loads(call.arguments)
        return json.dumps(fn(**args))
    except Exception as exc:  # report the failure to the model instead of crashing
        return json.dumps({"error": str(exc)})

def run(user_message: str, max_rounds: int = 5) -> str:
    items = [{"role": "user", "content": user_message}]

    for _ in range(max_rounds):
        response = client.responses.create(
            model=MODEL,
            instructions="You are a shop assistant. Use tools for orders and products. Never guess.",
            tools=TOOLS,
            input=items,
        )
        calls = [item for item in response.output if item.type == "function_call"]
        if not calls:
            return response.output_text

        items += response.output  # keep the model's calls (and any reasoning items)
        for call in calls:
            items.append({
                "type": "function_call_output",
                "call_id": call.call_id,
                "output": execute(call),
            })

    return "Sorry, I couldn't complete that request."

if __name__ == "__main__":
    print(run("Where is order a1001, and do you have a desk under 300?"))
```

(`TOOLS` is the list from the previous section.) A few things worth noticing:

- **`items += response.output`** sends the model's own output back on the next turn. Reasoning models return reasoning items alongside tool calls, and those must be passed back too; appending the whole output does that.
- **Errors become tool output.** If a function raises, the model receives `{"error": "..."}` and can apologise or ask for a corrected order number instead of your app returning a 500.
- **The model can request several tools in one turn.** The example question usually triggers both tools at once, and the loop handles any number.

### Structured outputs vs function calling

If you only want the model's *reply* in a fixed shape (for example, extracting fields from an email), you do not need tools. Structured outputs OpenAI-style use `text_format` and return a parsed object:

```python
from pydantic import BaseModel

class Lead(BaseModel):
    name: str
    email: str | None
    budget_usd: float | None

response = client.responses.parse(
    model=MODEL,
    input=[{"role": "user", "content": "Hi, I'm Sara (sara@example.com). Budget around 5k."}],
    text_format=Lead,
)
lead = response.output_parsed  # a Lead instance
```

Rule of thumb from the [structured outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs): use function calling when the model needs to reach your systems or data; use structured outputs when you want to control the format of its answer.

## Handling function calls in Laravel

The same loop in PHP with `openai-php/laravel`. Instead of resending the whole history, this version passes `previous_response_id` so OpenAI keeps the earlier items for you (the default `store: true` is needed for that). Instructions are not carried over between chained responses, so they are sent on every call.

```php
<?php

namespace App\Services;

use App\Models\User;
use OpenAI\Laravel\Facades\OpenAI;

class ShopAssistant
{
    private const INSTRUCTIONS = 'You are a shop assistant. Use tools for orders and products. Never guess.';

    public function __construct(private User $user) {}

    public function ask(string $message, int $maxRounds = 5): string
    {
        $response = $this->call(['input' => [['role' => 'user', 'content' => $message]]]);

        for ($round = 0; $round < $maxRounds; $round++) {
            $calls = array_filter($response->output, fn ($item) => $item->type === 'function_call');

            if ($calls === []) {
                return $response->outputText ?? '';
            }

            $outputs = array_map(fn ($call) => [
                'type' => 'function_call_output',
                'call_id' => $call->callId,
                'output' => json_encode($this->execute($call->name, $call->arguments)),
            ], array_values($calls));

            $response = $this->call([
                'previous_response_id' => $response->id,
                'input' => $outputs,
            ]);
        }

        return "Sorry, I couldn't complete that request.";
    }

    private function call(array $params)
    {
        return OpenAI::responses()->create([
            'model' => config('services.openai.model'),
            'instructions' => self::INSTRUCTIONS,
            'tools' => $this->tools(),
            ...$params,
        ]);
    }

    private function execute(string $name, string $arguments): array
    {
        $args = json_decode($arguments, true) ?: [];

        try {
            return match ($name) {
                'get_order_status' => $this->orderStatus($args['order_id'] ?? ''),
                default => ['error' => "Unknown tool {$name}"],
            };
        } catch (\Throwable $e) {
            report($e);
            return ['error' => 'The tool failed. Ask the customer to try again later.'];
        }
    }

    private function orderStatus(string $orderId): array
    {
        // Scoped to the signed-in user: the model can never read someone else's order.
        $order = $this->user->orders()->where('number', strtoupper($orderId))->first();

        return $order
            ? ['status' => $order->status, 'eta' => $order->eta?->toDateString()]
            : ['error' => "No order {$orderId} for this customer."];
    }

    private function tools(): array
    {
        return [[
            'type' => 'function',
            'name' => 'get_order_status',
            'description' => "Get the shipping status of one of the current customer's orders.",
            'parameters' => [
                'type' => 'object',
                'properties' => ['order_id' => ['type' => 'string', 'description' => 'Order number, e.g. A1001']],
                'required' => ['order_id'],
                'additionalProperties' => false,
            ],
            'strict' => true,
        ]];
    }
}
```

Call it from a controller with `(new ShopAssistant($request->user()))->ask($validated['message'])`. Note that the user comes from Laravel's auth, never from the model's arguments. If the assistant is exposed through an API, protect the route as described in [Laravel Sanctum API authentication](/blog/laravel-sanctum-api-authentication) and the permissions in [Laravel role-based access control](/blog/laravel-role-based-access-control).

## Error and safety handling

Function calling connects a probabilistic model to real systems, so treat every tool call like untrusted user input.

- **Scope by the authenticated user.** Tools receive the user from your session, not from arguments. A prompt like "show me order A2002 for user 17" must fail because the query is scoped.
- **Validate arguments anyway.** Strict mode guarantees the *shape*, not that an order ID exists or a quantity is sensible.
- **Read tools are cheap; write tools need confirmation.** For refunds, cancellations or emails, have the tool return a summary ("Refund 49 USD on A1001?") and only execute after the user confirms in your UI.
- **Limit rounds and time.** Cap the loop (five rounds above), set HTTP timeouts on each tool, and return a polite fallback.
- **Keep outputs small.** Return only the fields the model needs. Big tool outputs cost tokens on every later round and can leak data you did not mean to show.
- **Beware prompt injection through tool results.** Text fetched from web pages, emails or user content can contain instructions. Tell the model in `instructions` to treat tool output as data, and never give a tool more permissions than the current user has.
- **Log every call** (name, arguments, duration, result status) so you can debug wrong choices and spot abuse.

## FAQ

### What is function calling?

Function calling (also called tool use) is a feature where you describe functions to the model with JSON Schema, and the model responds with structured requests to call them. Your code runs the function and returns the result, then the model uses it in its answer. It is how chatbots read live data and trigger actions safely.

### Function calling vs agents: what's the difference?

Function calling is the building block: one model choosing tools in a loop you control. An "agent" is usually that same loop with more autonomy, such as more tools, more rounds, memory and planning across steps. For most product features, a small, explicit tool loop like the one above is easier to test and safer than a general-purpose agent.

### Does the model run my functions?

No. The model only returns the function name and arguments. Your server decides whether to run it, runs it with your own permissions, and sends the result back. Nothing executes unless your code executes it.

### Should I use strict mode?

Yes, for almost every tool. Strict mode guarantees arguments match your schema, which removes a whole class of parsing errors. The cost is a few schema rules: every field in `required`, `additionalProperties: false`, and `null` for optional values.

### Can I use function calling with LLM agent tools in Python frameworks?

Yes. LangChain and similar frameworks wrap the same mechanism with decorators and agent loops. Learning the raw loop first, as shown here, makes those frameworks much easier to debug when a tool call goes wrong.

Want an assistant that can safely read and act on your app's data? [Hire me](/hire) and we can work out which tools it needs.
