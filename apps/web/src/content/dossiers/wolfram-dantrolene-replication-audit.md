---
title: "Dantrolene in Wolfram syndrome: a replication and futility question"
description: "An FDA-traceable audit of an existing Wolfram repurposing hypothesis, preserving null human results, reporting gaps, and a falsifiable next question."
published: "2026-12-12"
updated: "2026-12-12"
authors:
  - name: Project Longtail
    url: https://github.com/streamentry/ProjectLongtail
summary:
  - "Oral dantrolene has FDA approval for other indications, while its selected open-label Wolfram study did not demonstrate overall clinical efficacy."
  - "This audit preserves the mechanistic rationale, null human results, liver-risk warning, and unresolved differences between the publication and registry."
  - "The proposed next step is independent review of a bounded exposure-and-function replication question, with all scientific evidence still pending domain review."
status: research-draft
tags: [Wolfram syndrome, WFS1, dantrolene, negative evidence, replication]
condition: WFS1-related Wolfram syndrome
identifiers: ["WFS1", "NDA:017443", "PMID:25422446", "PMID:34185708", "NCT02829268"]
evidenceLevel: "Mechanistic experiments and one uncontrolled safety study; no established causal efficacy"
citations:
  - id: fda-approval
    title: "FDA oral Dantrium application, NDA 017443"
    url: https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=017443
    accessed: "2026-12-12"
  - id: oral-label
    title: "DailyMed oral Dantrium label, updated August 25, 2026"
    url: https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=57b4eec1-49e1-432c-95ae-0fe36e32d64b
    accessed: "2026-12-12"
  - id: lu-2014
    title: "Lu et al. (2014), calcium-dependent protease study, PMID 25422446"
    url: https://pubmed.ncbi.nlm.nih.gov/25422446/
    accessed: "2026-12-12"
  - id: abreu-2021
    title: "Abreu et al. (2021), phase Ib/IIa dantrolene study, PMID 34185708"
    url: https://insight.jci.org/articles/view/145188
    accessed: "2026-12-12"
  - id: nct02829268
    title: "ClinicalTrials.gov NCT02829268, registry and posted results"
    url: https://clinicaltrials.gov/study/NCT02829268
    accessed: "2026-12-12"
  - id: helios-2026
    title: "Urano et al. (2026), HELIOS sodium phenylbutyrate and taurursodiol study"
    url: https://www.jci.org/articles/view/198519
    accessed: "2026-12-12"
datasets:
  - name: Wolfram dantrolene evidence queue
    description: "Two unique study annotations, documented FDA product provenance, and pending review states."
    url: /data/wolfram-dantrolene/evidence.json
    sha256: e64dc43f3141c7416479c238d244f3501e982d48521156cee892c3a6c9b67ec6
    format: JSON
    license: CC-BY-4.0
  - name: Selected findings and reporting gaps
    description: "Original CSV annotations of mechanistic findings, human results, participant flow, and interpretation limits."
    url: /data/wolfram-dantrolene/evidence-summary.csv
    sha256: b61042863ea5c52e39a7779c79e8c60b635e033c09be4443dc5f0bb4a21c36e3
    format: CSV
    license: CC-BY-4.0
  - name: Trial registry reconciliation extract
    description: "Source-specific registry denominators, dispersion labels, and six-month outcome records."
    url: /data/wolfram-dantrolene/registry-extract.json
    sha256: 7ed9b40958e8244df548dd04795760427ca13a8af410a8bc7cd1affd09800529
    format: JSON
    license: CC-BY-4.0
  - name: Source and selection ledger
    description: "Primary source URLs, dates, candidate-selection rationale, exclusions, and unresolved questions."
    url: /data/wolfram-dantrolene/provenance.json
    sha256: feeccc5e75700caf1dc9e27a8e7d4c7d179fd36cb4ca01b617109289a50ae816
    format: JSON
    license: CC-BY-4.0
limitations:
  - "This targeted audit is not a systematic review, comparative treatment ranking, or clinical recommendation."
  - "A single open-label cohort cannot establish causal efficacy or validate a treatment-responsive subgroup."
  - "Endpoint-specific denominators and dispersion labels need reconciliation before quantitative reanalysis."
  - "AI-assisted extraction and software validation do not substitute for independent domain review."
  - "No lab acceptance, foundation review, clinical benefit, or novel drug-disease discovery is claimed."
---

## The decision

Does the existing dantrolene hypothesis in WFS1-related Wolfram syndrome merit
further research? The
[review packet](https://github.com/streamentry/ProjectLongtail/blob/main/tracks/01-offlabel/review-packets/wolfram-dantrolene/REVIEW_PACKET.md)
defines a translational question for independent critique, not clinical use.

Dantrolene was selected for traceable regulatory, mechanistic, and human
evidence, without claiming superiority. This extends the
[CMT1A negative-trial audit](../cmt1a-ascorbic-acid-evidence-audit/)
by examining potential overinterpretation of a plausible mechanism and an
exploratory subgroup despite null overall human findings.

## Approval and liver risk

The [FDA record for oral Dantrium, NDA 017443](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=017443)
records original approval on January 15, 1974. Its
[current oral label](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=57b4eec1-49e1-432c-95ae-0fe36e32d64b),
updated August 25, 2026, includes chronic spasticity from upper motor neuron
disorders and specified malignant-hyperthermia prevention uses. Wolfram
syndrome is not a labeled indication. These statements concern oral capsules;
intravenous dantrolene is a different formulation and regulatory record.

The oral label carries a boxed warning for hepatotoxicity, including serious
and fatal liver injury, and lists active hepatic disease as a contraindication.
Approval does not establish suitability for another disease. No dosing or
treatment instructions are provided.

## Mechanism and human study

[Lu et al. (2014)](https://pubmed.ncbi.nlm.nih.gov/25422446/) linked WFS1-related
calcium dysregulation to calpain activity. Dantrolene reduced stress-associated
cell-death signals in patient-derived neural progenitors. A mouse-brain
calpain-related result supplied additional mechanistic evidence. These findings
do not show preserved vision, neurological function, or diabetes control in
people.

[Abreu et al. (2021)](https://insight.jci.org/articles/view/145188) reported an
open-label, six-month study with safety and tolerability as the primary
objective. It screened 22 people; 21 qualified and 19 completed. Overall
β-cell function, visual acuity, and neurological function did not demonstrate
improvement. The selected numerical observations are:

| Reported outcome | Baseline → six months | Reported p-value |
| --- | --- | --- |
| Fasting C-peptide | 0.27 → 0.27 ng/mL | 0.95 |
| Stimulated C-peptide | 0.52 → 0.64 ng/mL | 0.14 |
| Stimulated-minus-fasting C-peptide | 0.25 → 0.37 ng/mL | 0.18 |

These are within-cohort results, not treatment effects against a control group.
The CSV retains published dispersion values. Nonsignificance does not establish
equivalence or exclude every possible effect.

## The responder uncertainty

The paper reported an exploratory association between baseline β-cell
responsiveness and its change, with R² = 0.439 and p = 0.004. Its subgroup
counts sum to 15; four completers lacked the required mixed-meal measurements
because fasting glucose was high. The study also reported two participants
with elevated liver enzymes and four with self-reported weakness, without
adverse-event discontinuations.

More residual function could mean more capacity to benefit. Competing
explanations include baseline prognosis, missingness, measurement variation,
outcome-dependent classification, and chance. Shared arithmetic between a
baseline value and a change score also warrants scrutiny.

Without an untreated group, the association cannot establish a dantrolene-specific
effect. Calling participants “responders” supplies no counterfactual; neither
does stability in a generally progressive disease.

## Registry reconciliation

[NCT02829268](https://clinicaltrials.gov/study/NCT02829268) is now marked completed,
with actual enrollment of 21. Its flow records show 8 pediatric and 13 adult
participants starting, with 8 and 11 completing. Those counts are compatible
with the publication; they do not describe a second study.

The publication appeared online on June 29, 2021. Registry results were first
posted on March 13, 2024, also the last posted update observed in this audit.
Although overall study completion is February 2023, all five extracted outcome
timeframes are six months. A completion date and optional-extension description
are insufficient evidence of published long-term benefit.

The registry C-peptide outcome lists group denominators of 8 and 11 and labels
dispersion as standard deviation. Its generic endpoint title and relationship
to the publication's 15-person subgroup analysis need clarification. We retain
source-specific fields without guessing a common denominator, relabeling
dispersion, deriving confidence intervals, or calling either source wrong.
Investigators and an independent methodologist should resolve this mapping.

## A falsifiable next question

The proposed question is whether dantrolene can reproducibly improve
stimulus-coupled secretion and calcium handling in independent human
WFS1-deficient β-cell models at a defensible human unbound exposure, without
loss of viability or nonspecific suppression of activity. This is a test of a
necessary translational premise. A positive result would not establish clinical
benefit or, by itself, justify a trial.

First, an independent reviewer should check whether existing data answer it.
Pharmacology review must establish exposure plausibility; laboratory and
statistical review must establish model validity, biological replication,
meaningful functional thresholds, and feasible precision prospectively. These
remain unresolved. The full packet provides conceptual criteria, not an
execution protocol.

A result would argue against further investment if a valid, sufficiently
precise assay excluded the predefined minimum functional rescue at plausible
exposure, or if apparent rescue depended on toxicity or an implausible exposure.
An imprecise null result would remain inconclusive.

## Status and reproducibility

This is an audit of a hypothesis published years earlier. Newer research also
exists, including the [2026 HELIOS report](https://www.jci.org/articles/view/198519)
on sodium phenylbutyrate and taurursodiol. We have not adjudicated that program's
benefit-risk or ranked it against dantrolene. A foundation reviewer should assess
whether this replication question would change a decision among current research
options.

All scientific evidence entries remain `pending`. The human study is coded
`neutral` because an uncontrolled null comparison cannot establish causal
contradiction; its limiting results remain explicit. The cell study's `supports`
label refers only to a mechanistic premise. The FDA-product field is a
documented curator assertion with an AI-assisted extractor identified.

Reproduction commands are in the review packet.

The expected output retains one candidate and reports two pending studies,
zero reviewed studies, and `scoring_status: not_scored`. A numeric zero therefore
means unreviewed, not no evidence. Software validation and source checks do not
constitute an independent clinical review. The Snow Foundation's contact form
acknowledged the authorized review request on 2026-12-12; see the
[submission record](https://github.com/streamentry/ProjectLongtail/blob/main/tracks/01-offlabel/review-packets/wolfram-dantrolene/OUTREACH_LOG.md).
Substantive review remains pending, and no lab or foundation acceptance is
claimed. Original annotations are CC BY 4.0, with source rights retained.
