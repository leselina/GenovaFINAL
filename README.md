# Genova — Genetic Analysis & AI-Assisted Interpretation

Genova is a university hackathon project that combines bioinformatics tools and local AI to help users explore genetic variants and understand their potential biological and clinical significance.

The application provides a genetic analysis workflow, variant annotation, ClinVar evidence, AI-assisted interpretation, and a Genome Explorer with genetics explanations and a variant glossary.

Genova is designed as an educational and research-support tool. It does not provide medical diagnoses or replace professional genetic counselling.

## Features

### 1. Genetic Analysis

Available at `/`.

- Upload and process VCF files.
- Parse genetic variant information.
- Annotate variants using the Ensembl Variant Effect Predictor (VEP).
- Retrieve available clinical classification evidence from ClinVar.
- Display variant information and supporting evidence.
- Generate AI-assisted explanations of the analyzed variants.

### 2. Genova AI

Genova includes an interactive AI assistant that uses the genetic analysis results as context.

It can:
- Explain genetic variants and associated genes.
- Interpret VEP annotations and their predicted consequences.
- Explain ClinVar classifications.
- Clarify biological mechanisms and scientific terminology.
- Answer follow-up questions about the analyzed variant.

**AI technology:** Genova uses Ollama to run a language model locally.

- Runtime: [Ollama](https://ollama.com/)
- Model: `llama3.2:3b`

The AI assistant uses the available VEP and ClinVar information as context. It should distinguish database evidence, computational predictions, and general biological background.

### 3. Genome Explorer

Available at `/explorer`.

Genome Explorer provides:
- Genetics explanations and terminology.
- A searchable variant glossary.
- Human gene lookup.
- Biological definitions and examples.
- Links to scientific and institutional sources.

The glossary includes terms such as missense variants, insertions and deletions, frameshifts, inversions, and alleles.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Python, FastAPI |
| Variant annotation | Ensembl VEP |
| Clinical evidence | NCBI ClinVar |
| Local AI runtime | Ollama |
| AI model | Llama 3.2 (3B) |
| Version control | Git and GitHub |

## Prerequisites

Install the following software before setting up Genova:

- [Git](https://git-scm.com/downloads)
- [Node.js LTS](https://nodejs.org/)
- Python 3.12
- [Ollama](https://ollama.com/download)

You will also need an internet connection to install dependencies and retrieve external variant annotations and database information.

## Installation — macOS

### 1. Clone the repository

Open Terminal:

```bash
git clone https://github.com/leselina/GenovaFINAL.git
cd GenovaFINAL
```

The repository is private, so you need permission to access it.

### 2. Set up Python

Create a virtual environment in the project root:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install the backend dependencies:

```bash
python -m pip install -r backend/requirements.txt certifi
```

`certifi` provides trusted CA certificates for secure HTTPS connections.

### 3. Set up the frontend

```bash
cd frontend
npm install
cd ..
```

### 4. Set up the AI model

Install and open Ollama.

Download the model:

```bash
ollama pull llama3.2:3b
```

Verify that it is installed:

```bash
ollama list
```

Ollama usually runs its local server automatically after installation. If it is not already running, start it with:

```bash
ollama serve
```

## Installation — Windows

### 1. Clone the repository

Open PowerShell:

```powershell
git clone https://github.com/leselina/GenovaFINAL.git
cd GenovaFINAL
```

### 2. Set up Python

Create a virtual environment:

```powershell
py -3.12 -m venv .venv
```

Install the backend dependencies:

```powershell
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt certifi
```

### 3. Set up the frontend

```powershell
cd frontend
npm.cmd install
cd ..
```

### 4. Set up the AI model

Install and open Ollama from [ollama.com](https://ollama.com/).

Open PowerShell:

```powershell
ollama pull llama3.2:3b
```

Verify the model:

```powershell
ollama list
```

## Starting Genova

Genova uses three services:

1. Ollama — local AI model runtime.
2. FastAPI — Python backend.
3. Next.js — frontend.

Start each service in a separate terminal.

### Terminal 1 — Ollama

Usually Ollama runs automatically.

If it is not running:

```bash
ollama serve
```

### Terminal 2 — Backend

Run this command from the project root.

**macOS:**

```bash
source .venv/bin/activate
python -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

**Windows PowerShell:**

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

The backend runs at:

`http://127.0.0.1:8000`

### Terminal 3 — Frontend

Open a new terminal.

**macOS:**

```bash
cd frontend
npm run dev
```

**Windows PowerShell:**

```powershell
cd frontend
npm.cmd run dev
```

The frontend runs at:

`http://localhost:3000`

Open Genova in your browser:

- Genetic Analysis: http://localhost:3000/
- Genome Explorer: http://localhost:3000/explorer

Keep the services running while using the application. Press `Ctrl+C` in the relevant terminal to stop a service.

## Backend API

FastAPI provides interactive API documentation:

- API documentation: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

The Next.js frontend communicates with the FastAPI backend through its API routes.

## Configuration

The backend uses the following local services and configuration:

| Setting | Purpose |
|---|---|
| `BACKEND_URL` | FastAPI address used by the Next.js server. Default: `http://127.0.0.1:8000`. |
| Ollama URL | Local AI server. Default: `http://localhost:11434`. |
| Model | Local language model. Default: `llama3.2:3b`. |
| `NCBI_API_KEY` | Optional key for supported NCBI requests. |

The AI interpreter currently uses the Ollama URL and model defined in `backend/app/analysis/ai_interpreter.py`.

Never commit passwords, API keys, or other secrets to GitHub.

## Project Structure

```text
Genova/
│
├── backend/
│   └── app/
│       ├── analysis/
│       │   ├── vcf_parser.py
│       │   ├── vcf_routes.py
│       │   ├── vep_client.py
│       │   ├── clinvar_client.py
│       │   └── ai_interpreter.py
│       │
│       ├── explorer/
│       │   ├── catalog.py
│       │   ├── glossary.py
│       │   ├── models.py
│       │   ├── service.py
│       │   └── variant_terms.py
│       │
│       └── main.py
│
├── frontend/
│   ├── app/
│   │   └── api/
│   │       └── explore/
│   │           ├── chat/
│   │           └── interpret/
│   │
│   ├── components/
│   │   ├── GenovaChat.tsx
│   │   ├── analysis-workspace.tsx
│   │   ├── analysis-file-input.tsx
│   │   ├── genome-explorer.tsx
│   │   └── variant-glossary.tsx
│   │
│   └── lib/
│       └── backend.ts
│
├── tests/
├── INTEGRATION.md
└── README.md
```

## Troubleshooting

### Python cannot import certifi

Make sure the virtual environment is activated and install the package:

```bash
python -m pip install certifi
```

### Ollama is unavailable

Check that Ollama is running:

```bash
ollama list
```

If the local server is not running, start it:

```bash
ollama serve
```

Make sure the model is installed:

```bash
ollama pull llama3.2:3b
```

### Frontend cannot connect to the backend

Check that FastAPI is running and that the health endpoint responds:

http://127.0.0.1:8000/health

Also check that the frontend uses the correct `BACKEND_URL`.

### Port already in use

If port 3000 or 8000 is occupied, stop the other development server or configure a different port and update the corresponding backend URL.

### React hydration errors

Browser extensions can modify HTML before React loads. Extensions such as Grammarly may cause hydration warnings. Temporarily disable the extension and reload the page to check whether it is responsible.

## Scientific Limitations

Genova combines external databases, computational predictions, and AI-generated explanations.

- VEP annotations describe predicted consequences and do not independently establish pathogenicity.
- ClinVar classifications reflect submitted clinical interpretations and may differ between submissions.
- AI-generated explanations can contain inaccuracies and should be checked against the original evidence.
- A database classification does not establish an individual's genetic or medical status.

Genova is an educational bioinformatics project, not a diagnostic medical system.

## References

- [Ensembl Variant Effect Predictor](https://www.ensembl.org/info/docs/tools/vep/index.html)
- [NCBI ClinVar](https://www.ncbi.nlm.nih.gov/clinvar/)
- [Ollama](https://ollama.com/)
- [Llama 3.2](https://ollama.com/library/llama3.2)
- [NHGRI Talking Glossary](https://www.genome.gov/genetics-glossary)
- [NCBI Datasets](https://www.ncbi.nlm.nih.gov/datasets/)
