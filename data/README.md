# Versioned data

All data in this directory are copied into the built site's `data/` directory.
Never place credentials, personal information, unpublished security findings,
or patient-level data here.

- `cmt1a/`: selected published trial annotations; pending independent review.
- `wolfram-dantrolene/`: repurposing candidate audit, aggregate trial-registry extraction, and source provenance; pending independent review.
- `offlabel/`: explicitly labeled synthetic fixtures for the evidence workflow.
- Other track fixtures document their origin and permitted use in their own README.

The software build does not contact scientific APIs. Live retrieval is an
explicit CLI operation and should write to ignored `reports/` until the output
has been reviewed for publication. Open access does not imply permission to
relicense third-party data; preserve the source's terms.
