---
title: "Evidence before ranking"
description: "A research method, not medical advice. The Offlabel workflow: retrieve bibliographic metadata, preserve provenance, record opposing findings, and build an inspectable research queue."
published: "2026-12-12"
updated: "2026-12-26"
authors:
  - name: Project Longtail
summary:
  - "Offlabel organizes evidence into a transparent research work queue that can be reproduced without a model API."
  - "Study direction, review state, identifiers, approval evidence, and limitations travel with every candidate."
  - "The numeric output prioritizes investigation and cannot establish clinical efficacy, safety, or regulatory approval."
status: methodology
tags: [provenance, research methods, open data]
condition: Cross-condition research methods
evidenceLevel: "Software methodology; not a clinical evidence assessment"
citations:
  - id: source
    title: Project Longtail Offlabel source and methodology
    url: https://github.com/streamentry/ProjectLongtail/tree/main/tracks/01-offlabel
    accessed: "2026-12-12"
datasets:
  - name: Synthetic evidence fixture
    description: "Explicitly fictional records for testing deterministic behavior; not treatment candidates."
    url: /data/offlabel/evidence.example.json
    sha256: ae51e701887f73b363089e0fd25d95d632aa35b389c020aa3fd42007f2f13a88
    format: JSON
    license: CC-BY-4.0
limitations:
  - "Hand-chosen evidence weights are uncalibrated and have not been validated against research outcomes."
  - "Source availability and indexing can bias what the workflow retrieves."
  - "Automated checks validate structure and consistency, not the truth of a scientific interpretation."
---

## A work queue with an audit trail

The useful output is not an impressive score. It is a packet another person can inspect: the question, the sources, the interpretation, what remains uncertain, and a command that rebuilds the packet.

The first release has three distinct operations. A PubMed client retrieves bibliographic metadata. An Open Targets client retrieves disease-target associations. A local ranking command consumes explicitly annotated evidence. Retrieval does not automatically transform an abstract or an association into a treatment claim.

## Review boundaries

| Stage | Automated check | Still requires judgment |
| --- | --- | --- |
| Intake | Required fields, valid dates, identifiers, source URLs | Whether the source actually answers the question |
| Deduplication | Repeated study identifiers and URLs within a candidate | Different papers reporting the same underlying study |
| Evidence | Allowed study model, direction, and review state | Risk of bias, external validity, and causal interpretation |
| Approval | Explicit provenance for an asserted approval | Correct product, formulation, indication, and current status |
| Export | Deterministic ordering and linked source records | Whether a next experiment is useful or ethical |

## Reproduce the synthetic example

```sh
python3 tracks/01-offlabel/offlabel.py rank data/offlabel/evidence.example.json --output reports/offlabel
python3 -m unittest discover -s tests/python -v
```

The example is a software fixture with fictional candidates. Its scores should never be quoted as scientific results. Change an evidence direction, remove a review, or duplicate a study and observe the result. The method should make such decisions visible and reject malformed inputs.

## Publication rule

An unpublished or unreviewed interpretation must stay labeled. A local test run cannot turn a dossier into an externally reviewed result. When an expert reviews an entry, record the reviewer, date, scope, and review artifact; when they disagree, preserve the disagreement.

## Methodology and limitations

The weighting system is deliberately small and inspectable. It does not estimate effect sizes, perform a meta-analysis, measure publication bias, infer dose, or model toxicity. A disease-target association does not establish that modulating that target benefits a patient. See the source README for current API contracts, retrieval limits, and the exact weighting table.
