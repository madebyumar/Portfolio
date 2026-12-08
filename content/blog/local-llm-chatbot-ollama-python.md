---
slug: local-llm-chatbot-ollama-python
title: "Run a Local LLM Chatbot with Ollama and Python"
category: AI · LLM
date: December 7, 2026
excerpt: Build an Ollama Python chatbot that runs entirely on your own machine — install Ollama, pull Llama, stream replies, keep chat memory, and decide when local beats OpenAI.
tags: Python, Ollama, Local LLM, Llama, Chatbot
meta_title: "Ollama Python Chatbot: Run a Local LLM Privately"
meta_description: "Build an Ollama Python chatbot: install Ollama, run Llama locally, stream replies, keep chat memory and compare a private local LLM with OpenAI."
cover_img: /images/blog/local-llm-chatbot-ollama-python.svg
---
An Ollama Python chatbot runs a large language model on your own computer or server, so prompts never leave your machine and there is no per-token bill. You install Ollama, pull a model such as Llama 3.2, install the `ollama` Python package, and call `chat()` with a list of messages, the same shape you would send to OpenAI.

This guide builds a local LLM chatbot step by step in Python 3.12+: installation, the Python client, streaming, conversation memory, tuning, an OpenAI-compatible mode, and an honest comparison of local vs hosted models. It mirrors the structure of my [Python LLM chatbot tutorial](/blog/python-llm-chatbot-tutorial), so you can switch between the two with very little code change.

## Why run an LLM locally?

Hosted APIs are the easiest way to get a capable model. A local model is worth it when one of these matters more than raw quality:

- **Privacy and compliance.** Internal documents, health or legal text, customer data: nothing is sent to a third party.
- **Predictable cost.** You pay for hardware and electricity, not per token. Heavy batch jobs (classifying thousands of tickets, tagging documents) get cheaper.
- **Offline and air-gapped use.** Works on a laptop on a plane or on a server with no internet access.
- **Experimentation.** Try many open-weight models without API keys or billing setup.

The trade-off is that small local models are less capable than frontier hosted models, and speed depends entirely on your hardware. More on that at the end.

## Install Ollama

Ollama is a free tool that downloads open-weight models and serves them through a local HTTP API on port 11434.

- **macOS and Windows:** download the installer from [ollama.com/download](https://ollama.com/download) and run it.
- **Linux:**

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

Then pull a model and try it in the terminal:

```bash
ollama pull llama3.2        # the 3B model, about 2 GB
ollama run llama3.2 "Explain recursion in one sentence."
ollama list                 # models on disk
ollama ps                   # models loaded in memory right now
```

According to the [Llama 3.2 page in the Ollama library](https://ollama.com/library/llama3.2), the default 3B model is a 2.0 GB download and the 1B variant (`llama3.2:1b`) is 1.3 GB; both list a 128K-token context window. Start with one of these to run Llama locally on almost any recent laptop, then try larger models from the library once everything works.

## The Ollama Python client

Create a virtual environment and install the official client:

```bash
python -m venv .venv
source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install ollama
```

The smallest possible call:

```python
from ollama import chat

response = chat(
    model="llama3.2",
    messages=[{"role": "user", "content": "Give me three names for a coffee shop."}],
)
print(response.message.content)
```

If Ollama runs on another machine, create a client with its address:

```python
from ollama import Client

client = Client(host="http://192.168.1.50:11434")
response = client.chat(model="llama3.2", messages=[{"role": "user", "content": "Hi"}])
```

There is also an `AsyncClient` with the same methods for FastAPI or other async apps.

## Chat loop and memory

Like every LLM API, the model is stateless: "memory" is the message list you send each time. This is a complete local chatbot with a system prompt, streaming output and trimmed history:

```python
# chatbot.py
import os

from ollama import ResponseError, chat

MODEL = os.environ.get("OLLAMA_MODEL", "llama3.2")
MAX_TURNS = 8  # user+assistant pairs to keep

SYSTEM = {
    "role": "system",
    "content": "You are a concise, friendly assistant. If you don't know, say so.",
}

def trimmed(history: list[dict]) -> list[dict]:
    return [SYSTEM] + history[-MAX_TURNS * 2:]

def main() -> None:
    history: list[dict] = []
    print(f"Chatting with {MODEL}. Type 'exit' to quit.")

    while True:
        user = input("\nYou: ").strip()
        if user.lower() in {"exit", "quit"}:
            break
        if not user:
            continue

        history.append({"role": "user", "content": user})

        try:
            stream = chat(
                model=MODEL,
                messages=trimmed(history),
                stream=True,
                options={"temperature": 0.7, "num_ctx": 8192},
                keep_alive="30m",
            )
            print("Bot: ", end="", flush=True)
            parts = []
            for chunk in stream:
                piece = chunk.message.content
                print(piece, end="", flush=True)
                parts.append(piece)
            print()
        except ResponseError as err:
            print(f"\n[Ollama error] {err.error}")
            history.pop()  # drop the unanswered question
            continue

        history.append({"role": "assistant", "content": "".join(parts)})

if __name__ == "__main__":
    main()
```

Run `python chatbot.py`. What the options do:

- **`stream=True`** returns chunks as they are generated, so the first words appear immediately even on slower hardware.
- **`num_ctx`** is the context window in tokens. [Ollama's FAQ](https://docs.ollama.com/faq) gives the default as 4096; long conversations or pasted documents need more, at the cost of extra memory. You can also set it server-wide with `OLLAMA_CONTEXT_LENGTH`.
- **`keep_alive`** keeps the model in memory between messages. The default is five minutes, after which the next message pays the load time again.
- **`temperature`** lower for factual answers, higher for creative ones.

If you get `model not found`, run `ollama pull <model>` first. If you get a connection error, start the server with `ollama serve` or open the desktop app.

### Use the OpenAI SDK against Ollama

Ollama also exposes an OpenAI-compatible endpoint at `/v1`. That means code written for OpenAI can run against a local model by changing two settings:

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1/", api_key="ollama")  # key is ignored

reply = client.chat.completions.create(
    model="llama3.2",
    messages=[{"role": "user", "content": "Say hello in Urdu and English."}],
)
print(reply.choices[0].message.content)
```

The [OpenAI compatibility docs](https://docs.ollama.com/openai) list Chat Completions (with streaming and tools), embeddings and a stateless version of the Responses API. I like this for projects that use a hosted model in production but a local one in development and tests: one environment variable switches between them.

### Serving the chatbot to other people

To call the local model from a web app, wrap the loop above in a FastAPI endpoint, as in the [Python chatbot tutorial](/blog/python-llm-chatbot-tutorial). By default Ollama only listens on `127.0.0.1`. Setting `OLLAMA_HOST=0.0.0.0:11434` exposes it on the network, but the Ollama API has no authentication of its own, so put it behind a reverse proxy with auth or keep it on a private network. Deployment basics like process managers and HTTPS are the same as in [deploying a Python API to production](/blog/deploy-flask-ml-api-production).

You can also give the local bot your own documents: the [RAG chatbot with LangChain](/blog/rag-chatbot-python-langchain-openai) works with local chat and embedding models in place of the OpenAI ones.

## Local vs OpenAI: the trade-offs

| | Local (Ollama) | Hosted (OpenAI API) |
|---|---|---|
| **Data** | Stays on your hardware | Sent to the provider under their data policy |
| **Cost** | Hardware + electricity, no per-token fee | Pay per token, no hardware |
| **Quality** | Good for chat, summaries, classification with small models; weaker on hard reasoning | Frontier models, best on complex tasks |
| **Speed** | Depends on GPU/CPU and model size | Fast and consistent, network latency added |
| **Scaling** | You add machines | Scales on demand |
| **Ops** | You update models, monitor memory, secure the API | Provider handles it |

In practice I decide per task, not per project. A private assistant over internal documents, a high-volume classification job or an offline demo suits a local model. A customer-facing chatbot that must handle anything users type, or a task that needs strong reasoning and tool use, usually suits a hosted model. Because the code shapes are almost identical, starting local and switching later (or the reverse) is cheap.

## FAQ

### Can I run an LLM without a GPU?

Yes. Ollama runs models on the CPU when no supported GPU is available; it is just slower. Small models such as Llama 3.2 1B or 3B are usable on a modern laptop CPU with enough RAM, while larger models really need a GPU or Apple Silicon unified memory to feel responsive. Streaming helps a lot, because users see the first words quickly even when the full reply takes a while.

### Is a local LLM private?

When you run a model locally, prompts and responses are processed on your machine; the Ollama FAQ states that it does not see your prompts or data in that case. Ollama also offers optional cloud models, which do send prompts to its servers, and you can disable those with `OLLAMA_NO_CLOUD=1`. Privacy also depends on your own setup: logs, who can reach port 11434, and where you store chat history.

### Which model should I start with?

Start small: `llama3.2` (3B) for general chat on modest hardware, then compare a few larger models from the Ollama library on your own real prompts. Measure answer quality and speed on your machine rather than relying on leaderboards, because results vary a lot with hardware and task.

### How much RAM do I need?

As a rough guide, you need at least the model's download size in free memory, plus extra for the context window. The Llama 3.2 3B model is a 2.0 GB download, so a machine with 8 GB of RAM should handle it. Raising `num_ctx` increases memory use, so increase it only when you need longer conversations.

### Can I switch the same chatbot between Ollama and OpenAI?

Yes. Use Ollama's OpenAI-compatible `/v1` endpoint and keep the base URL, API key and model name in environment variables. The same Python code then talks to a local model in development and to OpenAI in production, or the other way round.

Need a private, self-hosted AI assistant for your team or product? [Hire me](/hire) and we can find the right mix of local and hosted models.
