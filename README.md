# Genova — Genetic Analysis & AI-Assisted Interpretation

**Genova** is a bioinformatics project developed for a university hackathon. It combines genetic variant analysis, established biological databases, and locally running artificial intelligence to make genetic information easier to explore and understand.

Genova connects computational variant annotation with clinical evidence and AI-assisted explanations in one interactive application.

**Project repository:** [https://github.com/leselina/GenovaFINAL](https://github.com/leselina/GenovaFINAL)

---

## Hackathon Submission

The project is publicly accessible on GitHub. The complete source code and instructions for installing and running the application are provided in this repository.

### 1. Creativity of Solution — 10 points

Genova combines three complementary technologies:

- **Ensembl VEP:** Predicts the potential functional consequences of genetic variants.
- **NCBI ClinVar:** Provides access to submitted clinical interpretations of genetic variants.
- **Local AI:** Uses Ollama and Llama 3.2 to turn technical genetic annotations and evidence into understandable scientific explanations.

Instead of presenting genetic variant information as isolated technical results, Genova connects annotation, clinical evidence, and interactive interpretation in one workflow.

### 2. Quality of User Interaction — 10 points

Genova provides an integrated interface for exploring genetic information.

Users can upload VCF files, inspect annotated variants, review available ClinVar evidence, and interact with Genova AI through a conversational interface.

The AI assistant supports follow-up questions using the genetic analysis data as context, allowing users to explore biological mechanisms and scientific terminology interactively.

Genome Explorer additionally provides searchable explanations, gene information, and a variant glossary.

### 3. Problem Fit & Practical Impact — 10 points

Understanding genetic variants often requires navigating multiple databases, technical annotations, and scientific resources.

Genova addresses this complexity by bringing these resources together and providing accessible explanations of the underlying evidence.

The project aims to support students and other users in understanding genetic data, interpreting computational predictions, and exploring the relationship between genetic variation and biological function.

---

## Features

### 1. Genetic Analysis

Available at `/`.

The Genetic Analysis workspace allows users to:

- Upload VCF files.
- Parse genetic variant information.
- Annotate variants using the Ensembl Variant Effect Predictor (VEP).
- Retrieve available clinical evidence from NCBI ClinVar.
- Explore variant consequences and supporting information.
- Generate AI-assisted interpretations of genetic variants.

### 2. Genova AI

Genova includes an interactive AI assistant that uses the results of genetic analysis as conversational context.

It supports:

- Explanations of genetic variants and associated genes.
- Interpretation of VEP annotations and predicted consequences.
- Explanations of ClinVar classifications.
- Biological mechanisms and scientific terminology.
- Follow-up questions about the analyzed genetic data.

**AI implementation:**

| Component | Technology |
|---|---|
| Local AI runtime | Ollama |
| Language model | Llama 3.2 (3B) |
| Backend integration | Python |
| Communication | Ollama API |

The AI model runs locally through Ollama. Genova's interpretation and chat functionality use the available VEP and ClinVar data as context.

### 3. Genome Explorer

Available at `/explorer`.

Genome Explorer provides an interactive environment for exploring genetic information.

Features include:

- Searchable genetic terminology.
- Variant glossary with biological explanations.
- Human gene lookup.
- Definitions, examples, and scientific context.
- Links to external scientific and institutional sources.

The variant glossary includes concepts such as missense variants, insertions and deletions, frameshifts, inversions, and alleles.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Backend | Python, FastAPI |
| Variant parsing | Python |
| Variant annotation | Ensembl VEP |
| Clinical evidence | NCBI ClinVar |
| AI runtime | Ollama |
| AI model | Llama 3.2 (3B) |
| Version control | Git, GitHub |

## Architecture

Genova consists of three main components:

1. **Frontend:** Next.js provides the user interface, genetic analysis workspace, Genome Explorer, and AI chat.
2. **Backend:** FastAPI handles VCF processing, variant annotation, ClinVar lookups, and communication with the AI model.
3. **AI service:** Ollama runs Llama 3.2 locally and provides AI-generated explanations and conversational responses.

External scientific resources are accessed through the backend.

---

# Installation & Setup

Genova can be run locally on macOS and Windows.

## Prerequisites

Install the following software:

| Software | Purpose | Download |
|---|---|---|
| Git | Clone the repository | [git-scm.com](https://git-scm.com/downloads) |
| Node.js (LTS, 22 or newer) | Run the frontend | [nodejs.org](https://nodejs.org/) |
| Python 3.12 | Run the backend | [python.org](https://www.python.org/downloads/) |
| Ollama | Run the local AI model | [ollama.com](https://ollama.com/download) |

An internet connection is required to install dependencies and retrieve information from external services.

## Installation on macOS

### Step 1 — Clone the repository

Open Terminal:

```bash
git clone https://github.com/leselina/GenovaFINAL.git
cd GenovaFINAL
```

### Step 2 — Set up the Python environment

Create a virtual environment:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install the backend dependencies:

```bash
python -m pip install --upgrade pip
python -m pip install -r backend/requirements.txt certifi
```

### Step 3 — Install frontend dependencies

From the project root:

```bash
cd frontend
npm install
cd ..
```

### Step 4 — Install the AI model

Install and open Ollama:

[https://ollama.com/download](https://ollama.com/download)

Download the Llama model:

```bash
ollama pull llama3.2:3b
```

Check that the model is installed:

```bash
ollama list
```

Ollama normally runs as a background service after installation. If it is not running, start it:

```bash
ollama serve
```

---

## Installation on Windows

### Step 1 — Clone the repository

Open PowerShell:

```powershell
git clone https://github.com/leselina/GenovaFINAL.git
cd GenovaFINAL
```

### Step 2 — Set up the Python environment

Create a virtual environment:

```powershell
py -3.12 -m venv .venv
```

Install the backend dependencies:

```powershell
.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt certifi
```

### Step 3 — Install frontend dependencies

```powershell
cd frontend
npm.cmd install
cd ..
```

### Step 4 — Install the AI model

Install Ollama:

[https://ollama.com/download](https://ollama.com/download)

Open PowerShell and download the model:

```powershell
ollama pull llama3.2:3b
```

Verify the installation:

```powershell
ollama list
```

---

# Running Genova

Genova requires three services:

1. Ollama — local AI model.
2. FastAPI — backend.
3. Next.js — frontend.

Start each service in a separate terminal window.

## Terminal 1 — Ollama

Ollama usually starts automatically.

If it is not already running:

```bash
ollama serve
```

Leave this terminal open.

If Ollama reports that port `11434` is already in use, its server may already be running. You do not need to start a second instance.

## Terminal 2 — FastAPI Backend

Run from the project root.

**macOS:**

```bash
source .venv/bin/activate
python -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

**Windows PowerShell:**

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

The backend is available at:

http://127.0.0.1:8000

## Terminal 3 — Next.js Frontend

Open a third terminal.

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

The frontend is available at:

http://localhost:3000

### Open Genova

Once all services are running, open your browser:

- **Genetic Analysis:** http://localhost:3000/
- **Genome Explorer:** http://localhost:3000/explorer

Keep all required services running while using the application.

To stop a service, press `Ctrl + C` in its terminal.

---

## Backend API

FastAPI provides interactive API documentation:

- **API documentation:** http://127.0.0.1:8000/docs
- **Health check:** http://127.0.0.1:8000/health

The Next.js frontend communicates with the FastAPI backend through its API routes.

---

## Configuration

The default configuration uses local services.

| Setting | Purpose | Default |
|---|---|---|
| `BACKEND_URL` | FastAPI address used by the Next.js server | `http://127.0.0.1:8000` |
| Ollama URL | Local AI service | `http://localhost:11434` |
| AI model | Local language model | `llama3.2:3b` |

The Ollama URL and model are configured in:

`backend/app/analysis/ai_interpreter.py`

The project can run locally without an OpenAI API key.

Do not commit passwords, API keys, or other sensitive configuration to GitHub.

---

## Testing

### Backend tests

Run from the project root with the Python virtual environment activated:

```bash
python -m pytest
```

If pytest is not installed:

```bash
python -m pip install pytest
```

### Frontend checks

Run from the `frontend` directory:

```bash
npm run typecheck
npm run build
```

These commands check TypeScript types and create a production build.

---

## Troubleshooting

### Python cannot import certifi

Activate the virtual environment and install certifi:

```bash
python -m pip install certifi
```

Verify the installation:

```bash
python -c "import certifi; print(certifi.where())"
```

### Python or developer tools are missing on macOS

Install Apple's Command Line Tools:

```bash
xcode-select --install
```

If Python 3.12 is not installed, download it from:

https://www.python.org/downloads/

### Ollama is unavailable

Check whether the model is installed:

```bash
ollama list
```

If necessary, download it again:

```bash
ollama pull llama3.2:3b
```

Check whether the Ollama service is running:

```bash
ollama serve
```

### Frontend cannot connect to the backend

Check that FastAPI is running:

http://127.0.0.1:8000/health

Make sure `BACKEND_URL` points to the correct backend address.

### Port is already in use

If port `3000`, `8000`, or `11434` is occupied, check whether another instance of the corresponding service is already running before starting another one.

### React hydration errors

Some browser extensions modify HTML before React loads. Extensions such as Grammarly can cause hydration warnings.

Temporarily disable browser extensions and reload the application to determine whether an extension is responsible.

---

## Scientific Limitations & Responsible Use

Genova combines external database information, computational predictions, and AI-generated explanations.

It is important to distinguish between these sources of information:

- **VEP annotations** describe predicted consequences of genetic variants. They do not independently establish pathogenicity.
- **ClinVar classifications** reflect submitted clinical interpretations. Classifications can differ between submissions and may change as evidence develops.
- **AI-generated explanations** can contain inaccuracies and should always be evaluated against the underlying scientific evidence.
- **Clinical significance** in a database does not establish an individual's medical status or genetic diagnosis.

Genova is an educational bioinformatics project. It is not a diagnostic medical system and does not replace professional medical advice or genetic counselling.

**Data and privacy:** Variant annotation and database lookups may send variant information to external services such as Ensembl and NCBI. Do not upload identifiable or sensitive personal genomic data without first considering the relevant privacy implications and service policies.

---

## References & Resources

- [Ensembl Variant Effect Predictor (VEP)](https://www.ensembl.org/info/docs/tools/vep/index.html)
- [NCBI ClinVar](https://www.ncbi.nlm.nih.gov/clinvar/)
- [NCBI Datasets](https://www.ncbi.nlm.nih.gov/datasets/)
- [Ollama](https://ollama.com/)
- [Llama 3.2](https://ollama.com/library/llama3.2)
- [NHGRI Talking Glossary](https://www.genome.gov/genetics-glossary)

---

## Project Structure

```text
GenovaFINAL/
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
├── README.md
└── .gitignore
```

**Genova — Making genetic information easier to explore, understand, and interpret.**
