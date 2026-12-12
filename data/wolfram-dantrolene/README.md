# Dantrolene / WFS1-related Wolfram syndrome: evidence audit

**State: research draft; independent domain review pending.** This is an audit of
an existing repurposing hypothesis, with a proposed replication/futility question.
It does not recommend treatment, establish efficacy, or claim a new discovery.

## Files and scope

| File | Meaning |
| --- | --- |
| `evidence.json` | Input to the existing Offlabel CLI: one candidate, two unique studies, both pending review. |
| `evidence-summary.csv` | Thirteen original annotations of selected mechanistic findings, human outcomes, and registry fields. Rows are observations, not thirteen independent studies. |
| `registry-extract.json` | Selected public registry fields, with endpoint-specific denominators and dispersion labels preserved. No patient-level data. |
| `provenance.json` | Source URLs, retrieval dates, selection/exclusion rationale, regulatory provenance, and unresolved questions. |

The [review packet](../../tracks/01-offlabel/review-packets/wolfram-dantrolene/REVIEW_PACKET.md)
defines the falsifiable question and the information required before any new
research commitment. The [review request](../../tracks/01-offlabel/review-packets/wolfram-dantrolene/REVIEW_REQUEST_DRAFT.md)
was submitted to The Snow Foundation on 2026-12-12; its form acknowledged the
submission. See the [outreach log](../../tracks/01-offlabel/review-packets/wolfram-dantrolene/OUTREACH_LOG.md).
No substantive lab or foundation review or acceptance has been recorded.

## Reproduce the evidence queue

From the repository root:

```bash
python3 tracks/01-offlabel/offlabel.py rank data/wolfram-dantrolene/evidence.json --approved-only --output /tmp/longtail-wolfram-review
```

Expected: one candidate retained by the documented FDA-product assertion,
`reviewed_studies: 0`, `pending_studies: 2`, `scoring_status: not_scored`, and
`review_score: 0`. The zero is an unreviewed state, not an efficacy estimate.
`regulatory_verification: curator_assertion_only` remains explicit. The CLI
checks schema and provenance fields; it does not validate a medical conclusion.

The approval assertion is about **oral Dantrium, NDA 017443**, with original FDA
approval on 1974-01-15 and a current oral label checked on 2026-12-12. Wolfram
syndrome is not a labeled indication. The oral label has a boxed warning for
hepatotoxicity. Approval, current labeling, and suitability for a new disease are
different questions. The approval extractor is identified as AI-assisted; this
is not an independent clinical review.

## Interpretation rules

The 2014 study has one evidence record classified `cell`, focused on its
patient-derived neural-progenitor finding. Its mouse biomarker observation is
retained in the CSV but does not create a second scoring record. The pathway
identifier is an explicitly asserted hypothesis, not a measured human target.

The 2021 human study is `neutral`: it did not demonstrate overall efficacy, but
an uncontrolled, nonsignificant before/after comparison cannot establish that a
treatment has no causal effect. Its null results, missing data, exploratory
subgroup, and adverse observations remain visible in the annotations. A false
`pending_human_contradiction` flag means no record has the literal direction
`contradicts`; it does not mean there are no serious opposing considerations.

The trial publication, conference abstract, and registry are the **same study**,
`NCT02829268`. The registry is a reconciliation source, not another replication.
Participant flow is 22 screened, 21 qualified/started, and 19 completed. Only 15
participants are represented by the publication's three delta-C-peptide
subgroups; the remaining four completers lacked the required measurements. This
must not become a claim that every endpoint had an analysis sample of 19 or 15.

In the CSV, empty cells mean not applicable or not extracted, never zero. The
publication's `±` values are transcribed without adjudicating their dispersion
type. The registry labels its C-peptide dispersion `Standard Deviation` and
lists denominators of 8 and 11. The exact mapping between that endpoint and the
publication summaries needs clarification. No confidence intervals, standardized
effects, or synthetic participant-level measurements have been derived.

The registry's last update and first posted results are dated 2024-03-13, after
the publication's first online date of 2021-06-29. All five extracted registry
outcome timeframes are six months. Study completion in February 2023 does not
turn these observations into a long-term outcome report.

## Licensing and limits

Original selections, annotations, and review materials are CC BY 4.0; cite
Project Longtail and the underlying original sources. Source publications and
labels retain their own rights. No abstracts, full-text articles, or unpublished
patient records are redistributed. See [LICENSE-CONTENT.md](../../LICENSE-CONTENT.md).

Searches were targeted, not exhaustive. The audit makes no comparative ranking
against other Wolfram research, no claim that dantrolene is novel or the only
candidate, and no statement that a lab experiment would by itself justify a
clinical trial. No dosing or treatment instructions are provided.
