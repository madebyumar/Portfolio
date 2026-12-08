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
A chatbot that just forwards messages to an LLM takes ten lines of Python. A chatbot that remembers the conversation, answers from *your* documents, streams its replies and runs behind an API takes a little more. This tutorial builds all of that step by step: an OpenAI Python chatbot with memory, streaming, a small RAG chatbot in Python, an LLM chatbot FastAPI endpoint and a Streamlit UI.

The examples use the OpenAI Python SDK's Chat Completions interface, because the same code also runs against local models through Ollama and many other providers with an OpenAI-compatible API. I show the newer Responses API version too.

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

### The same bot with the Responses API

OpenAI's [Responses API](https://platform.openai.com/docs/api-reference/responses) is the newer interface and can keep the conversation on OpenAI's side, so you only send the new message plus the previous response ID:

```python
previous_id = None

while True:
    user = input("You: ").strip()
    if user.lower() in {"quit", "exit"}:
        break

    response = client.responses.create(
        model=MODEL,
        instructions="You are a friendly, concise assistant.",
        input=user,
        previous_response_id=previous_id,
    )
    previous_id = response.id
    print("Bot:", response.output_text)
```

Server-side state is convenient, but sending your own `history` list keeps you portable between providers and lets you store conversations in your own database. The rest of this tutorial uses the portable version.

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

### Chunking strategy

How you split documents affects answer quality more than which model you use:

- **Fixed-size chunks with overlap** (for example a few hundred words, overlapping by a sentence or two): simple and a good baseline.
- **Structure-aware chunks**: split on headings, FAQ entries or product sections, so each chunk is about one thing. Usually the best choice for docs and help centres.
- **Small chunks, larger context**: retrieve on small chunks for precision, then send the surrounding section to the model.

Keep the source title and URL with each chunk, so the bot can cite where an answer came from.

### Vector database options

- **NumPy in memory**: fine for a prototype or a few thousand chunks.
- **pgvector**: embeddings live next to your app data in PostgreSQL, with normal SQL filtering by user or tenant.
- **Chroma or FAISS**: easy local options for experiments and single-server apps.
- **Managed vector databases** (Pinecone, Qdrant Cloud, Weaviate Cloud): useful at large scale or when you don't want to run the infrastructure.

### Evaluate before you trust it

Write 20 to 50 real questions with the document that should answer each one. Check two things separately: did retrieval return the right chunk in its top results, and did the model answer correctly using only that chunk? Fix retrieval problems with better chunking or metadata filters; fix answer problems with clearer instructions. Re-run the same set after every change.

For a fuller pipeline with LangChain, document loaders (PDFs, web pages) and a persistent vector store, follow the [RAG chatbot in Python with LangChain and OpenAI](/blog/rag-chatbot-python-langchain-openai) tutorial.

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

Run it with `uvicorn main:app --port 8000`. Your website, a Laravel or Node backend, or a mobile app can now call `POST /chat`.

### FastAPI LLM streaming

To stream tokens to the browser, return a `StreamingResponse` from a generator:

```python
from fastapi.responses import StreamingResponse

@app.post("/chat/stream")
def chat_stream(req: ChatRequest):
    def tokens():
        stream = client.chat.completions.create(
            model=MODEL,
            messages=[
                {"role": "system", "content": "You are a friendly, concise assistant."},
                {"role": "user", "content": req.message},
            ],
            stream=True,
        )
        for chunk in stream:
            delta = chunk.choices[0].delta.content if chunk.choices else None
            if delta:
                yield delta

    return StreamingResponse(tokens(), media_type="text/plain")
```

For per-user memory behind the API, store each conversation's history under a session or conversation ID, in Redis or your database rather than a Python dict, so it survives restarts and works with several workers. For production hosting (workers, Docker, HTTPS, auth), follow [deploying a Flask ML API to production](/blog/deploy-flask-ml-api-production) — the same steps apply to FastAPI. If your main app is Laravel, you can also call the LLM directly from PHP: see [Laravel OpenAI integration](/blog/openai-api-laravel-integration).

## 7. A quick Streamlit chatbot UI

For internal tools and demos, a Streamlit chatbot LLM front end takes about 20 lines (`pip install streamlit`, then `streamlit run app.py`):

```python
import os
import streamlit as st
from openai import OpenAI

client = OpenAI()
MODEL = os.environ["CHAT_MODEL"]

st.title("Support assistant")

if "messages" not in st.session_state:
    st.session_state.messages = []

for m in st.session_state.messages:
    st.chat_message(m["role"]).write(m["content"])

if prompt := st.chat_input("Ask a question"):
    st.session_state.messages.append({"role": "user", "content": prompt})
    st.chat_message("user").write(prompt)

    stream = client.chat.completions.create(model=MODEL, messages=st.session_state.messages, stream=True)
    reply = st.chat_message("assistant").write_stream(stream)
    st.session_state.messages.append({"role": "assistant", "content": reply})
```

For a customer-facing website widget, use the FastAPI endpoint with your own frontend instead. You can see a production version of that idea in the [AI website chatbot project](/project/ai-website-chatbot).

## 8. Run it locally with Ollama (no OpenAI)

Because the code uses the Chat Completions format, you can point it at a local model served by [Ollama](https://ollama.com), which exposes an OpenAI-compatible endpoint:

```python
client = OpenAI(base_url="http://localhost:11434/v1", api_key="ollama")  # key is required but ignored
MODEL = "llama3.2"  # any model you've pulled with `ollama pull`
```

Local models keep data on your machine and cost nothing per token, but they need decent RAM or a GPU and are usually less capable than the best hosted models. The full setup is in the [Ollama Python chatbot guide](/blog/local-llm-chatbot-ollama-python).

## 9. Guardrails before launch

- **Rate-limit** per user or IP — every message costs money.
- **Cap input length** and `max_tokens` on replies.
- **Keep secrets out of prompts**, and only retrieve documents the current user is allowed to see.
- **Tell the model what not to do** in the system prompt (no medical/legal advice, stay on topic) and test it with adversarial prompts.
- **Log conversations** (with consent) to find unanswered questions and improve your documents.
- **Offer a human handoff** (email, WhatsApp, ticket) when the bot isn't confident.

## FAQ

### How do I build a chatbot with an LLM in Python?

Install the provider SDK (for example `openai`), keep a list of messages, send the whole list to the model on every turn and append each reply. Add history trimming, streaming and retrieval from your documents, then expose it through a FastAPI endpoint, as in the steps above.

### How do I add conversation memory?

Store the messages of each conversation and send them with every request; the model itself remembers nothing. Trim or summarize old turns to stay inside the context window, and keep histories in Redis or a database keyed by conversation ID when you run it as an API.

### What is RAG?

Retrieval-augmented generation: before answering, the app searches your own documents for the most relevant passages and adds them to the prompt. The model then answers from that context instead of only from its training data, which reduces made-up answers about your business.

### Can I build a chatbot without OpenAI?

Yes. Run an open model locally with Ollama, or use another hosted provider. Many expose an OpenAI-compatible API, so the code in this tutorial works after changing `base_url` and the model name.

### Do I need LangChain to build a chatbot?

No. For a single chatbot, the provider SDK plus a few functions (as above) is easier to understand and debug. Frameworks help when you orchestrate many tools, agents or data sources. If you want the model to call your own functions, see the [OpenAI function calling guide](/blog/openai-function-calling-tool-use-guide).

### How much does an LLM chatbot cost to run?

You pay per token for input and output. Trimming history, retrieving only a few relevant chunks and capping reply length keep costs low; small models are often good enough for support bots. Build and running costs are broken down in [how much AI chatbot development costs](/blog/how-much-does-ai-chatbot-development-cost).

Want a chatbot trained on your business content? [Let's build it](/hire).
