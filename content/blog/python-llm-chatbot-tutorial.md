---
slug: python-llm-chatbot-tutorial
title: "Build an LLM Chatbot in Python: From Script to API"
category: Python · AI
date: May 8, 2026
excerpt: Build a working LLM chatbot in Python step by step — conversation memory, streaming replies, answering from your own documents with embeddings (RAG), and serving it as a FastAPI endpoint.
tags: Python, AI, LLM, Chatbot, OpenAI, RAG, FastAPI
meta_title: "Build an LLM Chatbot in Python (with RAG & FastAPI)"
meta_description: Build an LLM chatbot in Python: chat memory, streaming, answering from your own documents with embeddings (RAG) and a FastAPI endpoint.
cover_img: /images/blog/python-llm-chatbot-tutorial.svg
---
A chatbot that just forwards messages to an LLM takes ten lines of Python. A chatbot that remembers the conversation, answers from *your* documents, streams its replies and runs behind an API takes a little more. This tutorial builds all of that step by step.

The examples use the OpenAI Python SDK, but the same structure works with other providers.

## 1. Setup

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install openai fastapi uvicorn numpy
export OPENAI_API_KEY="sk-..."     # Windows PowerShell: $env:OPENAI_API_KEY="sk-..."
export CHAT_MODEL="your-model-name"
```

Pick the current chat model from your provider's docs and put it in `CHAT_MODEL`, so upgrading is a config change.

## 2. The smallest possible chatbot

```python
import os
from openai import OpenAI

client = OpenAI()  # reads OPENAI_API_KEY
MODEL = os.environ["CHAT_MODEL"]

history = [{"role": "system", "content": "You are a friendly, concise assistant."}]

while True:
    user = input("You: ").strip()
    if user.lower() in {"quit", "exit"}:
        break

    history.append({"role": "user", "content": user})
    reply = client.chat.completions.create(model=MODEL, messages=history)
    answer = reply.choices[0].message.content

    history.append({"role": "assistant", "content": answer})
    print("Bot:", answer)
```

The model has no memory of its own. **"Memory" is just the `history` list you send every time.**

## 3. Keep the history under control

Long conversations get expensive and eventually exceed the model's context window. Keep the system prompt plus the most recent turns:

```python
MAX_TURNS = 10

def trimmed(history):
    system, rest = history[0], history[1:]
    return [system] + rest[-MAX_TURNS * 2:]
```

For long-running assistants, periodically summarize older turns into a single message instead of dropping them.

## 4. Stream replies

Streaming prints tokens as they arrive, so users see a response immediately:

```python
stream = client.chat.completions.create(model=MODEL, messages=trimmed(history), stream=True)

parts = []
for chunk in stream:
    delta = chunk.choices[0].delta.content if chunk.choices else None
    if delta:
        print(delta, end="", flush=True)
        parts.append(delta)
print()
history.append({"role": "assistant", "content": "".join(parts)})
```

## 5. Answer from your own documents (RAG)

A general model doesn't know your pricing, policies or product docs. **Retrieval-augmented generation (RAG)** fixes that: find the most relevant passages and include them in the prompt.

```python
import numpy as np

EMBED_MODEL = "text-embedding-3-small"

def embed(texts):
    res = client.embeddings.create(model=EMBED_MODEL, input=texts)
    return np.array([d.embedding for d in res.data])

# 1. Split your documents into chunks (a few paragraphs each) and embed them once.
chunks = [
    "Refunds are available within 14 days of purchase...",
    "Our support hours are 9am–6pm PKT, Monday to Friday...",
    "The Pro plan includes 5 team members and priority support...",
]
chunk_vectors = embed(chunks)

def retrieve(question, k=3):
    q = embed([question])[0]
    scores = chunk_vectors @ q / (np.linalg.norm(chunk_vectors, axis=1) * np.linalg.norm(q))
    return [chunks[i] for i in np.argsort(scores)[::-1][:k]]

def answer(question):
    context = "\n\n".join(retrieve(question))
    messages = [
        {"role": "system", "content": (
            "Answer using only the context below. If the answer isn't in the context, "
            "say you don't know and suggest contacting support.\n\nContext:\n" + context
        )},
        {"role": "user", "content": question},
    ]
    return client.chat.completions.create(model=MODEL, messages=messages).choices[0].message.content
```

For more than a few thousand chunks, store vectors in a vector database or in PostgreSQL with pgvector (see [MySQL vs PostgreSQL](/blog/mysql-vs-postgresql-web-apps)) instead of a NumPy array.

## 6. Serve it as an API with FastAPI

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)

@app.post("/chat")
def chat(req: ChatRequest):
    try:
        return {"reply": answer(req.message)}
    except Exception:
        raise HTTPException(status_code=502, detail="The assistant is unavailable right now.")
```

Run it with `uvicorn main:app --port 8000`. Your website, a Laravel or Node backend, or a mobile app can now call `POST /chat`. For production hosting (workers, Docker, HTTPS, auth), follow [deploying a Flask ML API to production](/blog/deploy-flask-ml-api-production) — the same steps apply to FastAPI. If your main app is Laravel, you can also call the LLM directly from PHP: see [Laravel OpenAI integration](/blog/openai-api-laravel-integration).

## 7. Guardrails before launch

- **Rate-limit** per user or IP — every message costs money.
- **Cap input length** and `max_tokens` on replies.
- **Keep secrets out of prompts**, and only retrieve documents the current user is allowed to see.
- **Tell the model what not to do** in the system prompt (no medical/legal advice, stay on topic) and test it with adversarial prompts.
- **Log conversations** (with consent) to find unanswered questions and improve your documents.
- **Offer a human handoff** (email, WhatsApp, ticket) when the bot isn't confident.

## Frequently asked questions

### Do I need LangChain to build a chatbot?

No. For a single chatbot, the provider SDK plus a few functions (as above) is easier to understand and debug. Frameworks help when you orchestrate many tools, agents or data sources.

### How do I make the chatbot answer from my website or PDFs?

Extract the text, split it into chunks, embed the chunks, and retrieve the most similar ones for each question (RAG), as shown in step 5.

### How much does an LLM chatbot cost to run?

You pay per token for input and output. Trimming history, retrieving only a few relevant chunks and capping reply length keep costs low; small models are often good enough for support bots.

Want a chatbot trained on your business content? [Let's build it](/hire).
