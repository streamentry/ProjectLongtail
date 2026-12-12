# Offlabel: provenance before hypotheses

A standard-library Python toolkit for retrieving bounded public metadata snapshots and assembling a transparent queue for evidence review. Python 3.10 or later; no pip dependencies.

The included demonstration uses **fictional compounds, fictional studies, and reserved example.org source URLs**. It verifies software behavior. It is not a rare-disease dossier, an FDA approval record, or a treatment recommendation. Real evidence can be entered using the same schema, but collection and ranking do not establish efficacy or safety.

## Run the reproducible demonstration

From the repository root:

```sh
python3 tracks/01-offlabel/offlabel.py rank data/offlabel/evidence.example.json --output /tmp/longtail-evidence
python3 -m unittest discover -s tests/python -v
```

Outputs:

| File | Purpose |
| --- | --- |
| `ranked.json` | Full evidence records, per-study score contributions, approval assertions, input SHA-256, exclusions, and limitations |
| `ranked.csv` | Spreadsheet-friendly review queue with explicit study IDs; candidate IDs/names and study-ID lists are protected against formula injection |
| `pathway-graph.json` | Candidate, target/endpoint, and disease nodes with cited edges explicitly labeled as curator assertions |
| `report.md` | Human-readable review queue, method, provenance, and limitations |

The fixture produces Beta = 1 and Alpha = −3. Alpha includes a fictional negative human study, while Beta's pending human record contributes zero. These numbers are expected software results only.

`--approved-only` requires a documented US approval assertion for each included candidate. The fixture consequently returns an empty candidate list and two explicit exclusions. An FDA source URL is necessary provenance, not proof that a claim is true. **Approval for a different indication does not imply approval for the disease under study.**

## Retrieve source metadata

```sh
python3 tracks/01-offlabel/offlabel.py pubmed \
  --query 'Charcot-Marie-Tooth Disease[MeSH Terms] AND ascorbic acid' \
  --email YOUR_DEVELOPER_EMAIL \
  --limit 50 \
  --output /tmp/longtail-pubmed

python3 tracks/01-offlabel/offlabel.py targets \
  --disease-id MONDO_0005301 \
  --limit 50 \
  --output /tmp/longtail-targets
```

Replace `YOUR_DEVELOPER_EMAIL` with your contact address; it is sent only to NCBI, not written to the report. Set `NCBI_API_KEY` in your environment if you have a key. The code never logs or writes the key. NCBI recommends registering the application's tool/contact parameters before distributed use; see its [usage guidelines](https://www.ncbi.nlm.nih.gov/books/NBK25497/).

The PubMed importer performs one ESearch and, if needed, one batched ESummary request. It waits 400 ms between them, caps a run at 200 records, and reports the upstream count and truncation. Multiple concurrent processes share NCBI's IP quota; this per-process wait is not a global rate limiter. Search metadata is not a systematic review. Query design, full-text examination, retraction checks, cohort overlap, and endpoint extraction remain explicit review work. Imported records always have `review_status: pending`.

The Open Targets importer uses **release 26.12**, pinned to `https://api.2612.platform.opentargets.org/graphql`. It uses the current `Page` type and returns the requested first page, capped at 500 associations. It records the query, variables, release, count, retrieval timestamp, and response hash. This is target discovery, not an inference of drug efficacy or FDA approval. [Open Targets changed its API in December 2026](https://community.opentargets.org/t/platform-graphql-api-changes/2143); the old `/api/v4/graphql` examples are intentionally not used.

Both importers use HTTPS, a 20-second timeout per request, at most three attempts, bounded response sizes, structural validation, and explicit errors. GraphQL responses containing any errors are rejected, including partial-data responses. No remote text is executed or interpreted as an instruction. An import failure returns exit code 2 before report writing; successful imports return 0. Output directories are user-selected, and named generated files are replaced when rerun.

Raw-response SHA-256 fields refer to the bytes received before JSON parsing. Saved source snapshots are JSON-normalized for readability, so their byte hashes may differ. Their metadata retains the source response hash. Evidence-ranking input SHA-256, in contrast, hashes the exact local input file and can be independently reproduced.

## Curated evidence schema

Start from [`data/offlabel/evidence.example.json`](../../data/offlabel/evidence.example.json). Required root fields:

| Field | Type / contract |
| --- | --- |
| `schema_version` | Integer `1` |
| `title` | Non-empty title |
| `disease` | `{ "id": "ontology identifier", "name": "condition name" }` |
| `updated_at` | Valid date in `YYYY-MM-DD` form |
| `is_fixture` | Explicit boolean; true for synthetic data |
| `candidates` | 1–1000 records |

Each candidate has `id`, `name`, `approval`, and `evidence`. Approval is `{ "status": "unverified" }`, `{ "status": "not_approved" }`, or a full assertion:

```json
{
  "status": "approved",
  "source_url": "https://www.accessdata.fda.gov/EXACT_SOURCE_RECORD",
  "checked_on": "2026-12-12",
  "reviewer": "Named curator",
  "approved_indication": "The exact indication in the source"
}
```

The displayed URL is a schema placeholder; it is not an actual approval citation. Synthetic fixtures cannot assert approval. The current approval field is scoped to US FDA documentation; other jurisdictions need an explicit schema extension rather than relabeling them as US approvals.

Each evidence record has these required fields:

| Field | Meaning |
| --- | --- |
| `study_id` | Stable PMID, DOI, trial identifier, or synthetic `DEMO:` ID |
| `source_url` | HTTPS primary source, without embedded credentials |
| `title` | Source title |
| `accessed_at` | Source access date, `YYYY-MM-DD` |
| `model` | `human_interventional`, `human_observational`, `animal`, `cell`, `in_silico`, or `review` |
| `direction` | `supports`, `contradicts`, or `neutral` relative to the explicitly described claim |
| `review_status` | `reviewed` or `pending` |
| `reviewer` | Non-empty attribution for reviewed records; may be empty for pending records |
| `mechanism` | Precise claim or endpoint being evaluated; avoid inferring a causal mechanism from an association |
| `target_id` | Stable target, pathway, or endpoint identifier |
| `limitations` | Record-specific limitations and uncertainty |

Unknown fields, invalid enums/dates, duplicate candidate IDs, duplicate study IDs, duplicate source URLs within a candidate, non-finite JSON numbers, and duplicate JSON keys are rejected. Common PMID/DOI case and URL aliases are normalized, as are URL hostnames, fragments, and common tracking parameters. The parser does not verify the truth of a paper or curator assertion. Two differently named papers can describe the same cohort; the curator must consolidate that dependence. AI-assisted reviews should name that role accurately and must not imply independent expert review.

## Scoring and release boundary

Each unique **reviewed** study contributes `model_weight × direction`: human interventional 5, human observational 3, animal 2, cell 1, in silico 0.5, review 0. Supporting direction is +1, contradictory −1, and neutral 0. Pending records contribute nothing. Ties use candidate ID, giving deterministic output. `scoring_status: not_scored` distinguishes an entirely unreviewed candidate from a scored zero. `human_contradiction` covers reviewed human records only; `pending_human_contradiction` separately exposes unreviewed negative annotations. Both remain visible in every report format.

These weights are an **unvalidated workflow choice**, not GRADE, a causal model, a clinical ranking, or a meta-analysis. A high score can reflect publication volume, dependence, or biased classification. A negative score does not prove universal ineffectiveness. Inspect effect estimates, confidence intervals, sample size, bias, follow-up, endpoints, safety, exposure, and biological plausibility before considering any next experiment. Do not use score thresholds as a medical release gate.

Before publishing a genuine candidate dossier, require source-level review, accurate regulatory status, an explicitly falsifiable experiment, scientific uncertainty, and a qualified domain review of what the claim does and does not support. The tool deliberately does not manufacture that review or label any candidate validated.

## Sources and rights

- [NCBI E-utilities reference and usage policy](https://www.ncbi.nlm.nih.gov/books/NBK25501/)
- [NCBI disclaimer and copyright terms](https://www.ncbi.nlm.nih.gov/About/disclaimer.html): abstracts and article content may have separate rights. The importer retrieves citation metadata, not abstracts/full text.
- [Open Targets current GraphQL documentation](https://platform-docs.opentargets.org/data-access/graphql-api)
- [Open Targets 26.12 migration announcement](https://community.opentargets.org/t/platform-graphql-api-changes/2143)

Project code follows the repository code license. Project-authored fixture data follows the research/data license. Imported third-party material retains its original rights and attribution; the project license cannot relicense source publications.
