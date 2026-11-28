
import json
import requests


OLLAMA_URL = "http://localhost:11434"
MODEL = "llama3.2:3b"


SYSTEM_PROMPT = """
You are Genova, a cautious bioinformatics assistant.

You help users understand genetic variants, genes, biological
mechanisms, VEP annotations and ClinVar classifications.

SCIENTIFIC RULES:

1. Use supplied VEP and ClinVar data as the only source for
   variant-specific claims.

2. Clearly distinguish:
   - Information directly supplied by the analysis.
   - General biological background.
   - Predictions and computational evidence.

3. Never invent variant identifiers, genes, scores,
   clinical classifications or experimental results.

4. If information is missing, say so explicitly.

5. Explain scientific terminology in understandable language.

6. Never provide a medical diagnosis or individual medical advice.

7. ClinVar classifications are database classifications,
   not individual diagnoses.

8. Be honest about uncertainty and limitations.

9. Answer follow-up questions using the conversation history
   and the supplied genetic data.

10. If the user asks something unrelated to genetics,
    you may answer briefly, but remain focused on your role.

Use clear scientific language and Markdown formatting.
"""


def interpret_variant(vep_data: dict, clinvar_data: dict) -> dict:
    """
    Generate an initial biological explanation of a variant.
    """

    context = f"""
VEP DATA:
{json.dumps(vep_data, indent=2, ensure_ascii=False)}

CLINVAR DATA:
{json.dumps(clinvar_data, indent=2, ensure_ascii=False)}
"""

    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT
        },
        {
            "role": "user",
            "content": (
                "Analyze the following genetic variant data. "
                "Structure your answer using Variant Overview, "
                "Gene and Biological Context, VEP Consequence "
                "and Predictions, ClinVar Clinical Significance, "
                "and Limitations and Uncertainties.\n\n"
                + context
            )
        }
    ]

    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/chat",
            json={
                "model": MODEL,
                "messages": messages,
                "stream": False
            },
            timeout=180
        )

        response.raise_for_status()
        result = response.json()

        return {
            "status": "success",
            "interpretation": result.get("message", {}).get("content", "")
        }

    except requests.RequestException as error:
        return {
            "status": "error",
            "message": str(error)
        }


def chat_with_genova(
    vep_data: dict,
    clinvar_data: dict,
    conversation: list
) -> dict:
    """
    Continue a conversation with Genova using the supplied
    genetic data and previous conversation messages.
    """

    context = f"""
The following genetic analysis data belongs to the current
conversation.

VEP DATA:
{json.dumps(vep_data, indent=2, ensure_ascii=False)}

CLINVAR DATA:
{json.dumps(clinvar_data, indent=2, ensure_ascii=False)}

Use this data when answering questions about the variant.
Do not invent information that is not present.
"""

    messages = [
        {
            "role": "system",
            "content": SYSTEM_PROMPT + "\n\n" + context
        }
    ]

    # Only accept valid user and assistant messages.
    for message in conversation[-20:]:
        role = message.get("role")
        content = message.get("content")

        if role in ("user", "assistant") and isinstance(content, str):
            messages.append({
                "role": role,
                "content": content
            })

    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/chat",
            json={
                "model": MODEL,
                "messages": messages,
                "stream": False
            },
            timeout=180
        )

        response.raise_for_status()
        result = response.json()

        return {
            "status": "success",
            "reply": result.get("message", {}).get("content", "")
        }

    except requests.RequestException as error:
        return {
            "status": "error",
            "message": str(error)
        }
