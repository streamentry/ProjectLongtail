---
title: "CMT1A: when a promising mechanism meets negative trials"
description: "Research evidence, not medical advice: a traceable audit of two ascorbic-acid trials in CMT1A, preserving negative evidence and the limits of an automated research queue."
published: "2026-12-12"
updated: "2026-12-26"
authors:
  - name: Project Longtail
    url: https://github.com/streamentry/ProjectLongtail
summary:
  - "Two selected randomized trials did not demonstrate a benefit of ascorbic acid on their primary neuropathy outcomes in adults with CMT1A."
  - "This audit links each extracted result to its PubMed identifier and keeps contradictory evidence visible in a reproducible work queue."
  - "It is a methods demonstration with AI-assisted extraction, not a systematic review, a validated treatment ranking, or medical advice."
status: research-draft
tags: [CMT1A, PMP22, negative evidence, reproducibility]
condition: Charcot-Marie-Tooth disease type 1A
identifiers: ["PMP22", "PMID:19818690", "PMID:21393063"]
evidenceLevel: "Selected randomized trials; extraction awaiting independent expert review"
citations:
  - id: micallef-2009
    title: "Micallef et al. (2009), randomized ascorbic-acid trial in CMT1A, PMID 19818690"
    url: https://pubmed.ncbi.nlm.nih.gov/19818690/
    accessed: "2026-12-12"
  - id: pareyson-2011
    title: "Pareyson et al. (2011), CMT-TRIAAL and CMT-TRAUK, PMID 21393063"
    url: https://pubmed.ncbi.nlm.nih.gov/21393063/
    accessed: "2026-12-12"
datasets:
  - name: CMT1A selected-trial evidence
    description: "Original annotations of two published trials, with source identifiers and review status."
    url: /data/cmt1a/evidence.json
    sha256: 6840f11edf743a586bb20b323e8baf216412cb15f094fb6ab9997b474c050560
    format: JSON
    license: CC-BY-4.0
  - name: CMT1A trial results
    description: "Compact CSV of trial duration, analyzed participants, primary outcomes, and reported p-values."
    url: /data/cmt1a/trials.csv
    sha256: fff3ee059531d8446cc487825fdade80c26f58a2399e5c2c62ad7f532a26a99c
    format: CSV
    license: CC-BY-4.0
limitations:
  - "Only two selected adult trials are included. This is not an exhaustive search or a current clinical guideline."
  - "Extraction was assisted by AI and has not been independently checked by a clinical specialist."
  - "A nonsignificant result does not establish exact equivalence or exclude every possible effect."
  - "No FDA approval status, clinical suitability, or dose recommendation is inferred."
---

## The research question

Can a research pipeline preserve evidence against an attractive hypothesis? This is a small, inspectable test of that capability. The proposition being audited is whether ascorbic acid improves neuropathy outcomes in adults with CMT1A under the conditions studied. It is not a survey of all CMT1A treatments.

## What the selected trials report

| Study | Follow-up | Analyzed groups | Primary result |
| --- | --- | --- | --- |
| Micallef et al., 2009 | 12 months | 62 placebo; 56 and 61 in the two intervention groups | CMT neuropathy score changes did not differ significantly across groups; reported p = 0.14. |
| Pareyson et al., 2011 | 24 months | 138 intervention; 133 placebo | Between-group difference in CMT neuropathy score change: 0.0 points, 95% CI −0.6 to 0.7; reported p = 0.93. |

Sources: [Micallef 2009](https://pubmed.ncbi.nlm.nih.gov/19818690/) and [Pareyson 2011](https://pubmed.ncbi.nlm.nih.gov/21393063/). The latter randomized 277 participants; six withdrew before receiving treatment, leaving 271 eligible for its reported analysis.

## How the evidence is represented

Each study has its own immutable identifier, source URL, access date, model, direction, and review state. The direction `contradicts` means the result did not support the tested benefit hypothesis; it does **not** mean the compound was proved harmful. The entries remain `pending` because software checks and source verification do not substitute for an independent domain review.

Pending evidence is visible but does not contribute to the pipeline's numeric priority. That is intentional: a score of zero for unreviewed evidence means **not scored**, not no evidence. Once an authorized reviewer verifies the extraction and changes its state, the recorded negative direction remains part of the calculation. The original studies and uncertainty must stay attached to any exported ranking.

## Reproduce the audit

From a checkout of the repository:

```sh
python3 tracks/01-offlabel/offlabel.py rank data/cmt1a/evidence.json --output reports/cmt1a
```

Inspect the JSON, CSV, pathway graph, and Markdown outputs together. The graph records a proposed research relationship; it is not proof of a biological mechanism. The CSV includes the source identifiers so a reader can reconstruct the selection.

## What would change this entry?

An independent reviewer could correct an extraction, identify an omitted result, or narrow the question to a different population or endpoint. Those changes should produce a dated revision with a reason. New evidence must be evaluated on its own design and limitations rather than added merely because it supports the preferred story.

## Methodology and limitations

This release deliberately uses a bounded, selected-study audit. It has no preregistered search, pooled estimate, individual patient data, or independent clinical review. It makes no statement about the full treatment landscape in 2026. Trial findings are historical results; the publication date of this audit does not make the underlying trials new.

The practical output is a traceable negative-evidence case and a reproducible software check. It should not be used to start, stop, or change treatment.
