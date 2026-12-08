---
slug: rag-chatbot-python-langchain-openai
title: "Build a RAG Chatbot in Python with LangChain and OpenAI"
category: AI · RAG
date: December 7, 2026
excerpt: Build a RAG chatbot in Python that answers from your own PDFs — chunking, OpenAI embeddings, a Chroma vector database, a LangChain retrieval chain, evaluation and a FastAPI endpoint.
tags: Python, RAG, LangChain, OpenAI, Vector Database
meta_title: "RAG Chatbot in Python with LangChain and OpenAI"
meta_description: "Build a RAG chatbot in Python: chunk PDFs, create OpenAI embeddings, store them in a vector database, answer with LangChain, test retrieval and serve it."
cover_img: /images/blog/rag-chatbot-python-langchain-openai.svg
---
A RAG chatbot in Python answers questions from your own documents instead of the model's general knowledge. You split the documents into chunks, turn each chunk into an embedding, store the embeddings in a vector database, and at question time retrieve the closest chunks and pass them to the LLM as context. LangChain handles the loaders, splitters and vector store glue; OpenAI provides the embeddings and the chat model.

This retrieval augmented generation tutorial builds a "chat with PDF" bot in Python 3.12+: ingestion, retrieval, a grounded answer with sources, follow-up questions, a simple evaluation script and a FastAPI endpoint. If you want the version without any framework first, start with [building an LLM chatbot in Python](/blog/python-llm-chatbot-tutorial).

## What RAG is (and why a chatbot needs it)

A general model does not know your refund policy, your product manual or last month's price change. You have two ways to fix that: put the knowledge into the prompt at question time (RAG), or retrain the model on it (fine-tuning).

RAG wins for most business chatbots because:

- **Content changes are instant.** Update a PDF, re-index it, and the bot knows. No training run.
- **Answers can cite sources.** You know which chunks were retrieved, so you can show "from Refund Policy, page 2".
- **Access control is possible.** You can filter retrieval by user, team or plan, so people only get answers from documents they are allowed to see.

The pipeline has two halves:

1. **Indexing (offline):** load documents → split into chunks → embed each chunk → store vectors.
2. **Answering (per question):** embed the question → find the most similar chunks → send question plus chunks to the LLM → return the answer and sources.

## Setup

```bash
python -m venv .venv
source .venv/bin/activate            # Windows: .venv\Scripts\activate
pip install langchain langchain-openai langchain-community langchain-text-splitters \
            langchain-chroma pypdf fastapi uvicorn
export OPENAI_API_KEY="sk-..."       # PowerShell: $env:OPENAI_API_KEY="sk-..."
export CHAT_MODEL="your-model-name"  # pick a current model from OpenAI's docs
```

Put the PDFs you want the bot to know about in a `docs/` folder.

## Chunking and embeddings

Chunking decides what the retriever can find. Chunks that are too small lose context ("it is 14 days" — what is?); chunks that are too large drag unrelated text into the prompt and cost more tokens. A good default for prose is around 1,000 characters with 200 characters of overlap, which is also what the [LangChain semantic search tutorial](https://docs.langchain.com/oss/python/langchain/knowledge-base) uses.

```python
# ingest.py
from pathlib import Path

from langchain_chroma import Chroma
from langchain_community.document_loaders import PyPDFLoader
from langchain_openai import OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

DOCS_DIR = Path("docs")
DB_DIR = "chroma_db"

def load_pdfs():
    pages = []
    for pdf in sorted(DOCS_DIR.glob("*.pdf")):
        for page in PyPDFLoader(str(pdf)).load():  # one Document per page
            page.metadata["source"] = pdf.name
            pages.append(page)
    return pages

def main():
    pages = load_pdfs()
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000, chunk_overlap=200, add_start_index=True
    )
    chunks = splitter.split_documents(pages)

    embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
    store = Chroma(
        collection_name="docs",
        embedding_function=embeddings,
        persist_directory=DB_DIR,
    )
    store.reset_collection()  # rebuild from scratch on every ingest
    store.add_documents(chunks)
    print(f"Indexed {len(chunks)} chunks from {len(pages)} pages")

if __name__ == "__main__":
    main()
```

Run `python ingest.py` once, and again whenever the documents change. `RecursiveCharacterTextSplitter` tries to split on paragraphs first, then lines, then sentences, so chunks usually end at natural boundaries. Each chunk keeps its `source` and `page` metadata, which is what lets the bot cite where an answer came from.

### Which embedding model?

The embeddings chatbot quality depends on the embedding model as much as the chat model. OpenAI's `text-embedding-3-small` is a sensible, low-cost default; `text-embedding-3-large` can retrieve better on hard domains at a higher cost (see [OpenAI's embeddings guide](https://developers.openai.com/api/docs/guides/embeddings)). Whatever you choose, use the **same** model for indexing and for queries, and re-index everything if you switch.

## Vector store choice: which vector database for a chatbot?

The vector store holds the embeddings and finds the nearest ones to a query. LangChain gives every store the same interface (`add_documents`, `similarity_search`, `as_retriever`), so you can start small and swap later.

| Store | Good for | Notes |
|---|---|---|
| `InMemoryVectorStore` | Prototypes, tests | Lost on restart |
| Chroma | Single server, up to a moderate number of chunks | Persists to a local folder, no extra service |
| PostgreSQL + pgvector (`langchain_postgres`) | You already run Postgres | Vectors live next to your app data; one backup |
| Managed (Pinecone, Qdrant Cloud, etc.) | Large corpora, multiple services | Another bill and another vendor |

For most small and mid-sized business bots I start with Chroma and move to pgvector when the app already uses PostgreSQL. The trade-offs between the two databases are covered in [MySQL vs PostgreSQL for web apps](/blog/mysql-vs-postgresql-web-apps).

## The retrieval chain

Retrieval plus a strict prompt is the core of the bot. The prompt tells the model to answer only from the context and to admit when the answer is not there; that single instruction removes most hallucinations in document Q&A.

```python
# rag.py
import os

from langchain_chroma import Chroma
from langchain_core.messages import AIMessage, HumanMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
store = Chroma(collection_name="docs", embedding_function=embeddings, persist_directory="chroma_db")
retriever = store.as_retriever(search_type="similarity", search_kwargs={"k": 4})
llm = ChatOpenAI(model=os.environ["CHAT_MODEL"], temperature=0)

# 1. Rewrite follow-ups ("and for the Pro plan?") into standalone questions.
condense = ChatPromptTemplate.from_messages([
    ("system", "Rewrite the user's last message as a standalone question. "
               "Use the chat history for context. Return only the question."),
    MessagesPlaceholder("history"),
    ("human", "{question}"),
]) | llm | StrOutputParser()

# 2. Answer strictly from retrieved context.
answer_prompt = ChatPromptTemplate.from_messages([
    ("system",
     "You answer questions about our company using only the context below. "
     "If the answer is not in the context, say you don't know and suggest contacting support. "
     "Keep answers short.\n\nContext:\n{context}"),
    MessagesPlaceholder("history"),
    ("human", "{question}"),
])
answer_chain = answer_prompt | llm | StrOutputParser()

def format_docs(docs):
    return "\n\n".join(
        f"[{d.metadata.get('source')} p.{d.metadata.get('page', 0) + 1}]\n{d.page_content}"
        for d in docs
    )

def ask(question: str, history: list | None = None) -> dict:
    history = history or []
    query = condense.invoke({"history": history, "question": question}) if history else question
    docs = retriever.invoke(query)
    answer = answer_chain.invoke(
        {"context": format_docs(docs), "history": history, "question": question}
    )
    sources = sorted({f"{d.metadata.get('source')} p.{d.metadata.get('page', 0) + 1}" for d in docs})
    return {"answer": answer, "sources": sources}

if __name__ == "__main__":
    history = []
    while (q := input("You: ").strip()) not in {"", "quit", "exit"}:
        result = ask(q, history)
        print("Bot:", result["answer"], "\nSources:", ", ".join(result["sources"]))
        history += [HumanMessage(q), AIMessage(result["answer"])]
        history = history[-10:]  # keep the last 5 turns
```

Three details matter here:

- **The condense step** fixes follow-up questions. "What about the Pro plan?" retrieves nothing useful on its own; rewritten as "What is the refund policy for the Pro plan?" it does.
- **`temperature=0`** keeps answers close to the retrieved text.
- **Page numbers** are stored zero-based by `PyPDFLoader`, hence the `+ 1` when displaying them.

LangChain v1 also offers agent-style RAG, where the model decides when to call a retrieval tool. It is useful when only some questions need documents; for a pure "chat with PDF" bot, the fixed two-step chain above is cheaper and easier to debug.

## Evaluating answers

Most RAG bugs are retrieval bugs: the right chunk never reached the model. Test retrieval separately from generation, with a small hand-written set of questions and the document each answer should come from.

```python
# evaluate.py
from rag import ask, retriever

GOLDEN = [
    ("How long do I have to request a refund?", "refund-policy.pdf"),
    ("What are your support hours?", "support.pdf"),
    ("How many team members does the Pro plan include?", "pricing.pdf"),
]

hits = 0
for question, expected_source in GOLDEN:
    sources = [d.metadata["source"] for d in retriever.invoke(question)]
    ok = expected_source in sources
    hits += ok
    print(("PASS" if ok else "FAIL"), question, "->", sources)

print(f"Retrieval hit rate: {hits}/{len(GOLDEN)}")

# Spot-check full answers by eye, including one the docs cannot answer:
for q in ["What is the refund window?", "Do you sell gift cards?"]:
    print(q, "->", ask(q)["answer"])
```

Grow the golden set to 30–50 real questions from users or support tickets. When a question fails, look at the chunks: usually the fix is a different chunk size, cleaner source text (PDF tables extract badly), adding metadata filters, or increasing `k`. Only once retrieval passes is it worth tuning the prompt. Always include questions the documents **cannot** answer and confirm the bot says so instead of guessing.

## Deploying the RAG chatbot as an API

Wrap `ask()` in FastAPI and your website, mobile app or Laravel backend can call it:

```python
# main.py
from fastapi import FastAPI, HTTPException
from langchain_core.messages import AIMessage, HumanMessage
from pydantic import BaseModel, Field

from rag import ask

app = FastAPI()

class Turn(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(max_length=4000)

class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    history: list[Turn] = Field(default_factory=list, max_length=10)

@app.post("/chat")
def chat(req: ChatRequest):
    history = [
        HumanMessage(t.content) if t.role == "user" else AIMessage(t.content)
        for t in req.history
    ]
    try:
        return ask(req.question, history)
    except Exception:
        raise HTTPException(status_code=502, detail="The assistant is unavailable right now.")
```

Run it with `uvicorn main:app --port 8000`. For production, run it under a process manager behind HTTPS with authentication and rate limiting; the steps in [deploying a Flask ML API to production](/blog/deploy-flask-ml-api-production) apply to FastAPI as well. Keep `chroma_db/` on a persistent volume, run `ingest.py` as a separate job, and never expose the vector store directly to the internet. A complete version of this setup, with a website widget in front, is the idea behind the [AI website chatbot](/project/ai-website-chatbot) project.

## FAQ

### What is RAG?

Retrieval-augmented generation (RAG) is a pattern where you retrieve relevant passages from your own data and include them in the LLM's prompt, so the model answers from those passages. It lets a general model answer questions about private or recent information without retraining it.

### RAG vs fine-tuning: which should I use?

Use RAG when the model needs to *know* facts that change: policies, docs, product data. Use fine-tuning when you need to change *how* the model responds, such as a fixed format, tone or a narrow classification task. Many production systems use RAG alone; some combine both.

### Which vector database should I use for a RAG chatbot?

Start with Chroma for a single-server bot, or pgvector if you already run PostgreSQL. Move to a managed vector database when you have a very large corpus, need multi-region availability or several services sharing one index. With LangChain, switching later mostly means changing the store class.

### Do I need LangChain to build RAG in Python?

No. You can do the same with the OpenAI SDK and NumPy, as in my [plain Python chatbot tutorial](/blog/python-llm-chatbot-tutorial). LangChain saves time on PDF loaders, text splitters and vector store integrations, and makes it easy to swap components.

### Can I run the same RAG chatbot without sending data to OpenAI?

Yes. Replace `ChatOpenAI` and `OpenAIEmbeddings` with local models served by Ollama. The rest of the pipeline stays the same. See [running a local LLM chatbot with Ollama](/blog/local-llm-chatbot-ollama-python) for the setup and trade-offs.

Want a RAG chatbot trained on your documents and wired into your website or app? [Hire me](/hire) and I'll help you scope it.
