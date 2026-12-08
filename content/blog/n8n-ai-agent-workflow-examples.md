---
slug: n8n-ai-agent-workflow-examples
title: "n8n AI Agent Workflows: 7 Practical Examples for Real Businesses"
category: Automation · n8n
date: December 7, 2026
excerpt: Seven practical n8n AI agent workflow examples, from support triage and lead enrichment to document summaries and an agent that calls your Laravel API, with error handling.
tags: n8n, AI Agents, Automation, OpenAI, Laravel, Webhooks
meta_title: "n8n AI Agent Workflow: 7 Practical Examples (2026)"
meta_description: "Seven n8n AI agent workflow examples: support triage, lead enrichment, document summaries, a chatbot and an agent that calls your Laravel API safely."
cover_img: /images/blog/n8n-ai-agent-workflow-examples.svg
---
An n8n AI agent workflow is a normal n8n workflow with an **AI Agent** node in the middle. A trigger (webhook, chat, email, schedule) passes in a task. The agent uses a connected chat model to decide which of its attached tools to call (HTTP requests, other workflows, databases, app nodes), then returns an answer or a structured result to the next node. The rest of the workflow can use that result like any other data.

Below are seven workflows I'd actually put in front of a business, each with the node layout and the settings that matter. They assume a running n8n instance; if you need one, see [self-hosting n8n with Docker Compose](/blog/self-host-n8n-docker-compose-vps), and for the basics of webhooks and the Code node see [n8n automation for developers](/blog/n8n-automation-for-developers).

## How AI nodes work in n8n

n8n's AI features are built from **root nodes** with **sub-nodes** attached underneath them:

- **AI Agent** (root): gets a prompt, reasons, calls tools in a loop and returns a result. All agents now work as a "Tools Agent". The old agent-type setting is deprecated ([AI Agent docs](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/)).
- **Chat model** (sub-node): OpenAI Chat Model, Anthropic Chat Model, Mistral, Groq and others. Store the API key as an n8n credential.
- **Memory** (sub-node): keeps the conversation across messages for chat use cases. Simple Memory is fine for testing; use a database-backed memory such as Postgres Chat Memory in production.
- **Tools** (sub-nodes): HTTP Request, Call n8n Workflow, Code, Vector Store and many app tools (Gmail, Slack, Google Sheets, Notion…).
- **Output parser** (sub-node): forces a JSON shape when you turn on **Require Specific Output Format**.

Useful options on the AI Agent node: **System Message** (the rules), **Max Iterations** (caps the tool-calling loop, default 10) and **Return Intermediate Steps** (shows which tools it called, handy for debugging) ([Tools Agent reference](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.agent/tools-agent/)).

Not every AI step needs an agent. n8n also has focused nodes that are cheaper and more predictable: **Text Classifier**, **Information Extractor**, **Sentiment Analysis**, **Summarization Chain** and **Basic LLM Chain**. My rule: if the steps are fixed, use a chain or one of these nodes. Use an agent only when the model really needs to choose which tools to call.

## 1. Support ticket triage

**Goal:** every new ticket gets a category, a priority and a suggested reply before a human opens it.

**Nodes:** Webhook (or your helpdesk trigger) → Text Classifier → Information Extractor → helpdesk node / HTTP Request → Slack.

1. **Webhook** receives `{ "ticket_id", "subject", "body", "customer_email" }` from your helpdesk or app. Turn on Header Auth.
2. **Text Classifier** with categories `billing`, `bug`, `how-to`, `account`, `other`. Write a one-line description for each category, because the model uses them to decide.
3. **Information Extractor** pulls structured fields: `urgency` (low/normal/high), `order_number` (optional), `language`, `summary` (one sentence).
4. **Update the ticket** with tags and an internal note containing the summary.
5. **Slack** only for `high` urgency or `bug` reports.

The classifier gives each output branch its own path, so billing tickets can go to a different team without an IF node. Don't let this workflow send replies to customers on its own. Post the suggested answer as an internal note and let an agent approve it.

## 2. Lead enrichment and scoring

**Goal:** a contact-form lead arrives and lands in the CRM with company details, a fit score and a draft follow-up.

**Nodes:** Webhook → HTTP Request (enrichment API) → AI Agent with Structured Output Parser → CRM → Gmail (create draft).

The agent prompt:

```text
You qualify inbound B2B leads for a software development agency.
Given the form message and enrichment data, return:
- fit_score: 1-5 (5 = clear budget, defined project, decision maker)
- project_type: one of web_app, mobile_app, ai_feature, automation, other
- reasons: up to 3 short bullet points
- follow_up: a 3-sentence personalised email draft, no prices or promises
Only use facts present in the input. If data is missing, say so in reasons.
```

Connect a **Structured Output Parser** with a JSON example of those fields, so the CRM node always gets the same keys. Write the score to a CRM field and create the email as a **draft**, not a sent message. That keeps a human in the loop at the point where mistakes would be visible to the customer.

## 3. Document summaries (PDFs, contracts, reports)

**Goal:** someone drops a PDF into a shared folder and gets a summary and key dates in Slack or email.

**Nodes:** Google Drive / Dropbox trigger (or Webhook with a file upload) → Extract from File (PDF) → Summarization Chain → Information Extractor → Slack / Gmail.

- **Extract from File** turns the PDF into text.
- **Summarization Chain** handles long documents by splitting them into chunks and combining the partial summaries. That's better than pasting a 60-page contract into one prompt.
- **Information Extractor** pulls specific fields: parties, start and end dates, renewal terms, amounts.

For scanned PDFs (images rather than text), extraction returns nothing. Add an OCR step first, or send the page images to a vision-capable model.

## 4. An AI agent that calls your Laravel API

This is where n8n becomes really useful for a product team. The agent answers questions such as "where is order 10452?" by calling **your own API** as a tool, instead of guessing.

**Nodes:** Chat Trigger (or Webhook) → AI Agent → OpenAI Chat Model + Postgres Chat Memory + HTTP Request Tool.

### The Laravel side

Expose a small, read-only endpoint protected by a Sanctum token that can only read orders (see [Laravel Sanctum API authentication](/blog/laravel-sanctum-api-authentication)):

```php
// routes/api.php
use App\Http\Controllers\Api\AgentOrderController;

Route::middleware(['auth:sanctum', 'abilities:orders:read', 'throttle:60,1'])
    ->get('/v1/agent/orders/{number}', [AgentOrderController::class, 'show']);
```

```php
// app/Http/Controllers/Api/AgentOrderController.php
namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\JsonResponse;

class AgentOrderController extends Controller
{
    public function show(string $number): JsonResponse
    {
        $order = Order::with('shipment')->where('number', $number)->first();

        if (! $order) {
            return response()->json(['found' => false, 'message' => 'No order with that number.'], 404);
        }

        // Return only what the assistant needs, never the full model.
        return response()->json([
            'found'        => true,
            'number'       => $order->number,
            'status'       => $order->status,
            'placed_at'    => $order->created_at->toDateString(),
            'carrier'      => $order->shipment?->carrier,
            'tracking_url' => $order->shipment?->tracking_url,
        ]);
    }
}
```

Create the token once with `$user->createToken('n8n-agent', ['orders:read'])->plainTextToken` for a dedicated service user. Make sure the `abilities` middleware alias is registered in `bootstrap/app.php`.

### The n8n side

Add an **HTTP Request Tool** to the agent:

- **Description** (the model reads this to decide when to call it): "Look up an order by its order number. Use when the user asks about order status, delivery or tracking."
- **Method / URL:** `GET https://app.example.com/api/v1/agent/orders/{number}`. Let the model fill the `number` placeholder.
- **Authentication:** a Header Auth credential with `Authorization: Bearer <token>` and `Accept: application/json`.

System message:

```text
You are the order-status assistant for Example Store.
Always call the order lookup tool before answering anything about a specific order.
If the tool returns found=false, ask the customer to double-check the number.
Never invent order details, refunds or delivery dates. For refunds or complaints,
tell the customer you are passing them to a human and stop.
```

The same pattern works for any internal API: stock levels, appointment slots, invoice status. Keep each tool **narrow and read-only** to start. If the agent should ever *change* data, put the change behind a separate tool that only creates a request for a human to approve. If you'd rather call the model from PHP itself, see [OpenAI API integration in Laravel](/blog/openai-api-laravel-integration).

## 5. Website chat assistant with memory

**Nodes:** Chat Trigger (public, embedded on your site) → AI Agent → chat model + Postgres Chat Memory + Vector Store tool (your FAQ/docs) + the order tool from example 4.

- Set the Chat Trigger to **public** and embed it with n8n's chat widget, or call the webhook from your own frontend.
- Use the session ID from the trigger as the memory key, so each visitor has their own history.
- Load your help articles into a vector store (Postgres with pgvector, Qdrant, Pinecone…) with a separate ingestion workflow. The agent then searches them instead of relying on what the model already knows.
- The AI Agent's **Enable Streaming** option streams tokens back to the chat when the trigger supports it.

For a customer-facing product, a dedicated chatbot app gives you more control over UI and analytics (see my [AI website chatbot](/project/ai-website-chatbot) project). For an internal tool or a first version, though, the n8n chat is quick to ship.

## 6. Inbox assistant that drafts replies

**Nodes:** Gmail Trigger (new email with label `sales`) → Text Classifier (needs-reply / FYI / spam) → AI Agent with Google Calendar tool (check availability) → Gmail (create draft in thread).

The agent can suggest meeting times because it checks your real calendar through a tool, but it only ever creates a **draft**. You review and send.
## 7. Weekly business report

**Nodes:** Schedule Trigger (Monday 08:00) → Postgres / MySQL node (fixed SQL queries) → Code node → Basic LLM Chain → Slack / email.

Fetch the numbers with **fixed SQL you wrote**, not with an agent writing SQL against your production database. Then reshape them in a Code node:

```javascript
// Code node (JavaScript): turn query rows into a compact JSON for the model
const rows = $input.all().map(item => item.json);

const totals = rows.reduce((acc, r) => {
  acc.orders += Number(r.orders);
  acc.revenue += Number(r.revenue);
  return acc;
}, { orders: 0, revenue: 0 });

return [{ json: { week: rows[0]?.week ?? null, totals, byChannel: rows } }];
```

The LLM only writes the narrative ("orders up on mobile, email channel down"). The numbers come straight from your database, so the report can't invent them.

## Error handling

AI steps fail in more ways than normal nodes: rate limits, timeouts, invalid JSON, a model that ignores instructions. Build for that:

- **Retry On Fail** in the node settings for the chat model and HTTP tools, with a wait between attempts.
- **On Error → Continue (using error output)** on risky nodes, then route the error branch to a fallback such as "send to human queue".
- **An error workflow**: create a workflow that starts with the **Error Trigger** node and posts the failed workflow name, node and execution URL to Slack. Select it under each workflow's settings.
- **Validate before acting.** After the agent, use an IF node to check that required fields exist and values are in the allowed set before writing to your CRM or database.
- **Cap cost.** Set Max Iterations, limit input length with a Code node, and use smaller models for classification and extraction.
- **Secure the triggers.** Use authentication on every production Webhook node and rate limits on public chat endpoints.

## n8n vs Zapier for AI workflows

Both connect SaaS apps, but they suit different teams:

- **Hosting:** n8n can be self-hosted (the Community edition is free), so data can stay on your own server. Zapier is cloud-only.
- **Pricing model:** Zapier charges per task. n8n Cloud charges per workflow execution, and self-hosted n8n costs whatever your server costs. Check both vendors' current pricing pages for your volume.
- **Developer control:** n8n has JavaScript/Python Code nodes, raw HTTP requests, sub-workflows and LangChain-based agent building blocks. Zapier is simpler for non-technical users with straightforward app-to-app triggers.

If you have a developer and complex or high-volume workflows, n8n is usually the better fit. For a few simple automations owned by a non-technical team, Zapier is fine.

## FAQ

### n8n vs Zapier: which is better for AI agents?

n8n gives you more control: agent nodes with tools, memory and output parsers, Code nodes, any HTTP API, and the option to self-host. Zapier is easier for simple app-to-app automations and needs no server. For custom AI agents that call your own systems, n8n is usually the stronger choice.

### Can n8n call custom APIs?

Yes. The HTTP Request node calls any REST API with API key, Bearer, Basic or OAuth2 authentication. Attached to an AI Agent as the HTTP Request Tool, it lets the model call your API when it needs data, as in example 4 above.

### Do n8n AI agents need OpenAI?

No. The AI Agent works with several chat model sub-nodes, including OpenAI, Anthropic, Mistral and Groq, and you can also connect self-hosted models. Choose based on quality, cost and where your data is allowed to go.

### Where can I find n8n workflow templates?

n8n hosts a public template library that you can import straight into the editor, and many examples cover AI agents. Treat templates as a starting point. Replace the credentials, tighten the prompts, and add the error handling described above before you use one in production.

### How do I trigger an n8n workflow from my app?

Add a Webhook node with authentication, publish the workflow, and POST JSON to its production URL from your backend. Use a queued job so a slow workflow never delays a user request. Use the Respond to Webhook node if your app needs a result back.

Need AI workflows connected to your product, CRM or Laravel backend, built with proper safeguards? [Hire me](/hire) and let's automate the busywork.
