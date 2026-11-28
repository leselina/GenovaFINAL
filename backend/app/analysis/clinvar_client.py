
import json
import ssl
import certifi

from urllib.parse import urlencode
from urllib.request import Request, urlopen


BASE_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/"


def search_clinvar_variant(
    chromosome: str,
    position: int,
    reference: str,
    alternate: str,
    assembly: str,
    variant_id: str = ""
) -> dict:

    # 1. Build ClinVar search query
    if variant_id.startswith("rs"):
        variant_query = variant_id
    else:
        variant_query = (
            f"{chromosome}:{position}:{reference}:{alternate}({assembly})"
        )

    # 2. Configure SSL
    ssl_context = ssl.create_default_context(
        cafile=certifi.where()
    )

    # 3. Search ClinVar
    search_params = urlencode({
        "db": "clinvar",
        "term": variant_query,
        "retmode": "json",
        "retmax": 10
    })

    search_url = BASE_URL + "esearch.fcgi?" + search_params
    search_request = Request(search_url)

    with urlopen(
        search_request,
        timeout=30,
        context=ssl_context
    ) as response:
        search_data = json.loads(
            response.read().decode("utf-8")
        )

    ids = search_data["esearchresult"]["idlist"]

    if not ids:
        return {
            "status": "no_record",
            "query": variant_query,
            "records": []
        }

    # 4. Retrieve ClinVar summaries
    summary_params = urlencode({
        "db": "clinvar",
        "id": ",".join(ids),
        "retmode": "json"
    })

    summary_url = BASE_URL + "esummary.fcgi?" + summary_params
    summary_request = Request(summary_url)

    with urlopen(
        summary_request,
        timeout=30,
        context=ssl_context
    ) as response:
        summary_data = json.loads(
            response.read().decode("utf-8")
        )

    # 5. Extract relevant information
    records = []

    for uid in summary_data["result"]["uids"]:
        record = summary_data["result"][uid]

        # New ClinVar classification fields
        germline = record.get("germline_classification") or {}
        clinical_impact = record.get("clinical_impact_classification") or {}
        oncogenicity = record.get("oncogenicity_classification") or {}

        # Fallback for older ClinVar records
        old_significance = record.get("clinical_significance") or {}

        clinical_significance = (
            germline.get("description")
            or old_significance.get("description")
            or "Not available"
        )

        review_status = (
            germline.get("review_status")
            or old_significance.get("review_status")
            or "Not available"
        )

        records.append({
            "uid": uid,
            "accession": record.get("accession"),
            "title": record.get("title"),

            "clinical_significance": clinical_significance,
            "review_status": review_status,

            "germline_classification": germline.get(
                "description"
            ),
            "clinical_impact": clinical_impact.get(
                "description"
            ),
            "oncogenicity": oncogenicity.get(
                "description"
            ),

            "last_evaluated": germline.get(
                "last_evaluated"
            ),

            "trait_set": (
                germline.get("trait_set")
                or record.get("trait_set", [])
            )
        })

    # 6. Return results
    return {
        "status": "found",
        "query": variant_query,
        "records": records
    }
