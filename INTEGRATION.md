# Genova — Technical Integration Guide

This document describes the current architecture of Genova, the interaction between its frontend, backend, bioinformatics services, and AI assistant, and the conventions for extending the application.

Genova is a university hackathon project for genetic variant analysis and AI-assisted interpretation. It combines VCF processing, Ensembl Variant Effect Predictor (VEP), NCBI ClinVar, and a locally running language model.

---

## 1. System Architecture

Genova consists of three main components:

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | Next.js, React, TypeScript | User interface, file upload, analysis results, Genome Explorer, AI chat |
| Backend | Python, FastAPI | VCF processing, variant annotation, ClinVar retrieval, AI integration |
| AI service | Ollama, Llama 3.2 (3B) | Variant explanations and conversational interaction |

The frontend communicates with the FastAPI backend through Next.js API routes. The backend communicates with external scientific resources and the locally running Ollama service.

### Data flow

The genetic analysis workflow follows this general sequence:

1. The user selects and uploads a VCF file through the Genetic Analysis workspace.
2. The backend processes the variant information.
3. Ensembl VEP provides variant annotations and predicted consequences.
4. ClinVar is queried for available clinical classification evidence.
5. The backend returns structured analysis results.
6. The frontend displays the variants, annotations, and available evidence.
7. The AI interpreter can generate an explanation using the VEP and ClinVar data.
8. Genova AI allows users to ask follow-up questions using the analysis data as context.

Genome Explorer operates alongside this workflow and provides searchable genetic terminology, gene information, and a variant glossary.

---

## 2. Backend Architecture

The backend is implemented in Python using FastAPI.

The main application entry point is:

`backend/app/main.py`

The genetic analysis implementation is located in:

`backend/app/analysis/`

### Main analysis modules

| Module | Responsibility |
|---|---|
| `vcf_parser.py` | Parses VCF input and extracts genetic variant information |
| `vcf_routes.py` | Handles API integration for genetic analysis and VCF processing |
| `vep_client.py` | Communicates with Ensembl VEP for variant annotation |
| `clinvar_client.py` | Retrieves available clinical evidence from NCBI ClinVar |
| `ai_interpreter.py` | Generates AI-assisted interpretations and conversational responses |

Keep the implementation of individual analysis tasks separate from the FastAPI routing and frontend presentation.

### VCF processing

VCF files contain information about genetic variants, including chromosome, genomic position, reference allele, and alternate allele.

The parser extracts the variant information needed by subsequent analysis steps.

The processing pipeline uses this information to request annotation and clinical evidence.

When extending VCF processing:

- Preserve the original variant identifiers and coordinates.
- Validate required fields before making external requests.
- Handle missing or invalid variant information explicitly.
- Keep the reference genome assembly clear wherever it affects interpretation.
- Avoid treating incomplete annotation as evidence that a variant has no biological significance.

### Ensembl VEP integration

The VEP client communicates with the Ensembl Variant Effect Predictor.

VEP provides computational annotations, including predicted consequences and information about affected genes and transcripts.

These annotations help explain how a variant could affect a gene or its encoded product.

Important distinction: VEP predictions are computational annotations. They do not independently establish whether a variant is pathogenic.

### ClinVar integration

The ClinVar client retrieves available clinical interpretation information from NCBI ClinVar.

Where available, the results provide clinical significance classifications and database identifiers.

Clinical interpretations should retain their source information and identifiers whenever available.

Important distinction: ClinVar classifications reflect submitted interpretations and may differ between submissions or change over time.

VEP annotations and ClinVar classifications represent different types of evidence and should not be treated as interchangeable.

---

## 3. AI Integration

Genova uses Ollama to run a language model locally.

| Component | Implementation |
|---|---|
| Runtime | Ollama |
| Model | `llama3.2:3b` |
| Default local address | `http://localhost:11434` |
| Communication | HTTP API |
| Backend implementation | `backend/app/analysis/ai_inter
