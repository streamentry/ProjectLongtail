# Review packet: dantrolene and WFS1-related Wolfram syndrome

**Prepared:** 2026-12-12

**Owner:** Project Longtail

**State:** AI-assisted research draft; independent domain review pending

**Intended reviewers:** an independent WFS1/β-cell or calcium-signaling researcher,
a clinical trial methodologist, and a patient-foundation scientific reviewer.

**Requested decision:** correct, reject, or narrow the proposed replication
question before committing laboratory or patient-community resources.

**For reviewers · 2026-12-18.** A judgment on one point is enough. Would
resolving the [Figure 2B calculation](FIGURE_2B.md) or the exposure question
in section 5 change your research priorities? Give one reason or correction
in a [public review](https://github.com/streamentry/ProjectLongtail/issues/new?template=wolfram-review.yml)
or reply privately to the original invitation. Please omit patient data.
The [original packet](https://github.com/streamentry/ProjectLongtail/blob/b0f9025f5738c9af1e698bbad345fa503d58b63b/tracks/01-offlabel/review-packets/wolfram-dantrolene/REVIEW_PACKET.md)
predates this methods note.

## Decision in one paragraph

Do not treat the published responder signal as evidence of a treatment-responsive
patient subgroup. The available human study primarily assessed safety, had no
comparator, and did not demonstrate overall secondary efficacy. An existing
mechanistic hypothesis remains testable, but its practical value depends on an
exposure and function bridge that this audit has not established. The next useful
commitment is a bounded expert review of that bridge and of the public-record
discrepancies below. This packet requests no clinical treatment, recruitment,
new trial, or funding decision.

## 1. What is being selected, and why?

The candidate is **oral dantrolene sodium**, considered for **WFS1-related Wolfram
syndrome**. The selection is based on traceability: an FDA product record,
original mechanistic experiments, a human study with a safety objective and null
overall efficacy findings, and posted registry results. It is not the output of
a validated comparative ranking.

The hypothesis already appears in [Lu et al., 2014](https://pubmed.ncbi.nlm.nih.gov/25422446/)
and [Abreu et al., 2021](https://insight.jci.org/articles/view/145188). The latter
is the report of [NCT02829268](https://clinicaltrials.gov/study/NCT02829268).
Project Longtail claims no discovery, patentable novelty, or priority. Our
contribution is an inspectable synthesis, preservation of the null result, and
a decision question that could end this line of work if the necessary premise
fails.

The existing CMT1A ascorbic-acid audit addresses negative randomized evidence.
Repeating it would add less information than examining the different failure
mode here: moving from cell rescue to an attractive, uncontrolled human
subgroup. Other compounds were not exhaustively screened. A newer Wolfram
clinical report, [HELIOS, published 2026-05-15](https://www.jci.org/articles/view/198519),
is explicit competing context. Its existence prevents any claim that this
dantrolene dossier is the latest or only Wolfram research. It does not support a
cross-trial efficacy comparison.

## 2. Evidence and regulatory anchors

Read the original sources before accepting our annotations. The machine-readable
[source ledger](../../../../data/wolfram-dantrolene/provenance.json) contains dates,
identifiers, and selection limits; the [CSV](../../../../data/wolfram-dantrolene/evidence-summary.csv)
contains the extracted observations. Neither file is raw participant data.

| Source | What it establishes for this packet | What it cannot establish |
| --- | --- | --- |
| [FDA NDA 017443](https://www.accessdata.fda.gov/scripts/cder/daf/index.cfm?event=overview.process&ApplNo=017443) and [openFDA record](https://api.fda.gov/drug/drugsfda.json?search=application_number:%22NDA017443%22) | Oral Dantrium product provenance; original approval 1974-01-15. | Approval or favorable benefit-risk for Wolfram syndrome. |
| [Current oral label](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=57b4eec1-49e1-432c-95ae-0fe36e32d64b), updated 2026-08-25 | Labeled oral indications and the boxed hepatotoxicity warning. | An exposure range adequate for rescuing human WFS1-related cellular dysfunction. |
| Lu 2014, PMID 25422446, Figure 6 | A disease-model rationale involving calcium/calpain biology and cell-death rescue; mouse biomarker evidence is distinct from function. | Durable rescue of human β-cell function or clinical benefit. |
| Abreu 2021, PMID 34185708 | Six-month, open-label human safety observations; null overall secondary efficacy findings and an exploratory association. | A treatment effect against a counterfactual, a validated responder classifier, or absence of uncommon serious harms. |
| NCT02829268 results, last posted 2024-03-13 | Current registry status and source-specific outcome records from the same cohort. | Independent replication, resolution of every reporting discrepancy, or a long-term effect from the study-completion date. |

The FDA record and oral label determine the indication description. In particular,
the label lists chronic spasticity from upper motor neuron disorders; the
clinical paper's introductory shorthand about spasticity being off-label is not
used as regulatory evidence. Oral and intravenous dantrolene products must not
be conflated. Wolfram syndrome is absent from the reviewed oral label.

## 3. Human evidence: the interpretation that must survive review

The key numbers are centralized in CSV records H01–H08. Preserve three separate
populations: 22 screened, 21 qualified, 19 completed. The three reported
delta-C-peptide subgroup counts sum to 15, with four completers lacking the
required mixed-meal data because fasting glucose was high. Endpoint-specific
counts cannot be inferred simply from the number completing the study.

The overall stimulated C-peptide result was 0.52 ± 0.10 to 0.64 ± 0.14 ng/mL,
reported p = 0.14. The publication's exploratory baseline/change association
reported R² = 0.439 and p = 0.004. These are different questions: the first is
a within-cohort change; the second is an association within selected available
cases. Neither is a comparison of treated versus untreated outcomes.

The strongest favorable reading is that a treatment may preserve function
rather than improve it, and people with remaining β-cell capacity might have
more capacity to benefit. That is a plausible hypothesis. The strongest opposing
reading is that the subgroup observation reflects baseline prognosis, outcome-
dependent classification, correlated measurement error, chance across multiple
analyses, or selective missingness. Both readings are compatible with a single
uncontrolled cohort. A baseline measurement also appears in a change score;
this shared arithmetic needs examination before a biological interaction is
inferred. We do not claim it alone explains the reported positive correlation.

The absence of an overall significant effect is not equivalence or proof of
futility. Conversely, stability cannot be credited to the drug without an
appropriate counterfactual. A historical comparator would introduce its own
selection, calendar-time, measurement, and background-care differences. A
benefit assertion needs more than comparison with an expected natural-history
decline.

The study reports liver-enzyme elevations in two participants and self-reported
weakness in four, with no discontinuations attributed to adverse events. These
observations cannot negate the label's serious liver-injury warning. Weakness
also matters to interpreting function in a neurodegenerative disorder. This
packet does not estimate an individual patient's risk or give monitoring or
dosing instructions.

## 4. Public records that need reconciliation

The [registry extract](../../../../data/wolfram-dantrolene/registry-extract.json)
retains JSON field locations and the observed values. It is a curated subset
of the public API response, not an independent result source.

| Issue | Observed records | Requested clarification |
| --- | --- | --- |
| Cohort accounting | Registry: 8 pediatric + 13 adult started; 8 + 11 completed. Paper: 22 screened, 21 qualified, 19 completed. | Confirm the endpoint-specific analysis populations and handling of each unavailable measurement. The enrollment totals themselves are compatible. |
| C-peptide denominator | Registry lists 8 + 11 for its C-peptide outcome; paper subgroup counts sum to 15. | Identify exactly which participants and measurements underlie each aggregate, without publishing identifiable records. |
| Outcome definition | Registry title is a generic change in C-peptide; values resemble paper delta-C-peptide values. | Confirm fasting, stimulated, stimulated-minus-fasting, or another definition; similarity is not proof of mapping. |
| Dispersion | Registry labels C-peptide dispersion `Standard Deviation`; paper reports `±` values and has other summary conventions. | Identify SD, standard error, or another quantity in each table and supply the corresponding n. No inferred confidence intervals should precede this. |
| Analysis timing | The publication describes exploratory cutoffs and the observed distribution. | Supply the dated protocol/SAP versions needed to distinguish prespecified from subsequently developed analyses. This audit has not established preregistration of the responder rule. |
| Long-term outcomes | Paper first online 2021-06-29; registry results first/last posted 2024-03-13; study completed February 2023. Extracted result timeframes are all six months. | Identify any separately reported extension analysis and its participant flow. Completion dates do not demonstrate that such results are available. |

A discrepancy is a question, not an accusation that either source is wrong.
Do not repair the record by guessing a denominator or relabeling a dispersion.
Do not count the publication, conference abstract, and registry as three trials.

## 5. The falsifiable next research question

**Question:** In independently derived human WFS1-deficient β-cell models, does
dantrolene produce reproducible improvement in stimulus-coupled secretion
together with evidence of restored calcium handling, at an independently
justified clinically plausible unbound exposure, without a loss of viability or
general suppression of cellular activity?

This is a proposed test of a necessary translational premise. It is not a
claim that the experiment is novel, feasible in a particular lab, sufficient
to prove clinical benefit, or sufficient to justify a trial. Before new work,
a reviewer should determine whether suitable independent data already answer
it. The cellular focus is deliberate: rescuing a stress-associated death marker
and preserving a functional secretory response are separable outcomes.

The conceptual design has four requirements, which a qualified laboratory must
translate into an appropriate, approved protocol:

1. **Independent disease and comparator models.** Use evidence across independent
   donor/genotype backgrounds and suitable gene-corrected or otherwise justified
   controls. Distinguish biological replication from repeated wells. Check that
   the selected models represent the disease feature being claimed.
2. **Exposure plausibility.** A pharmacology reviewer must define the defensible
   unbound-exposure range from primary human evidence, accounting for protein
   binding, duration, and tissue relevance. This packet has not derived that
   range. Nominal culture concentration and an approved oral dose are not
   interchangeable.
3. **Concordant mechanism and function.** Require a functional secretion readout
   alongside an appropriate calcium/calpain readout and viability/activity
   controls. A change in one marker must not be relabeled as restoration of
   vision, neurological function, or whole-organism glucose regulation.
4. **Prospective decision criteria.** Before inspecting treatment outcomes,
   specify a practically meaningful effect threshold, validated assay precision,
   exclusion and missing-data rules, blinding where feasible, and a resource
   ceiling. A statistician should determine whether the feasible precision can
   distinguish the threshold. This packet supplies no invented sample-size or
   efficacy threshold.

**Result that argues to stop this proposed replication route:** after model and
assay validity are established, the uncertainty bound excludes the predefined
minimum functional rescue at the justified exposure, or the apparent benefit
depends on toxicity, nonspecific suppression, or an exposure that cannot be
defended. A nonsignificant p-value alone is not that stopping result.

**Result that remains inconclusive:** effects vary by line, exposure plausibility
is unresolved, or the attainable precision cannot distinguish a meaningful
change. Record the limitation and pause; do not promote an underpowered result
as success or definitive futility.

**Result that could justify more research:** independent replication meets the
predefined functional and mechanistic criteria with an adequate exposure margin.
It would justify review of the next translational question, not clinical use.
The human claim that baseline residual function predicts a treatment-specific
benefit still requires an appropriate controlled comparison and prospective
interaction analysis. This packet does not establish a sufficient trial design.

## 6. Cheapest useful action and stopping rules

First obtain an independent critique of the existing record; do not start with
new experiments. Ask a methodologist to resolve endpoint definitions and the
available-case issue, and a pharmacologist/model expert whether a credible
exposure-and-function bridge already exists. A foundation scientific reviewer
can assess whether this question would change a funding or research decision
given competing programs. Their participation has not been secured.

Proceed to a scoped research proposal only if reviewers identify a consequential
unanswered question, adequate models, and a feasible information gain. Stop or
archive this candidate-specific work if existing independent evidence already
settles the premise, exposure requirements are implausible, the proposed assay
does not measure the claimed function, or no stakeholder decision would change.
An informative rejection is a successful audit outcome.

For the first review cycle, success means a dated, attributable response from a
qualified lab/foundation reviewer that states scope, corrections, conflicts,
and a continue/pause/stop judgment. A reply, source check, or automated schema
test is not a clinical endorsement. Public attribution requires the reviewer's
permission. No such response exists at the time of this packet.

## 7. Reviewer worksheet

Choose the items within your expertise. Mark each one you address as
**supported / needs correction / unresolved**, with a source or reason.
Do not fill this worksheet on a reviewer's behalf.

- Are the FDA product, formulation, current label, and unapproved Wolfram
  indication accurately distinguished?
- Are the mechanistic findings, null overall human results, and primary safety
  objective represented without exaggeration?
- Are cohort accounting, missingness, endpoint definition, and dispersion
  reconciled well enough for any proposed reanalysis?
- Does independent prior evidence already answer the exposure-and-function
  question? If so, which result changes our decision?
- Is the proposed functional readout a valid, decision-relevant test of the
  premise? Which observation would make you stop this research direction?
- Would resolving this question change a lab's or foundation's decision, given
  other current Wolfram programs?
- What conflicts, access restrictions, or consent requirements apply to the
  review, data, or proposed models?

The original clinical article discloses treatment-related patents and a company
role for a corresponding author. Its funding includes NIH and foundations.
Those disclosures are not evidence that the result is wrong; they support
seeking an independent critical reviewer in addition to investigator
clarification. Project Longtail has no lab or foundation endorsement to declare.

## 8. Reproducibility and rights

From the repository root:

```bash
python3 tracks/01-offlabel/offlabel.py rank data/wolfram-dantrolene/evidence.json --approved-only --output /tmp/longtail-wolfram-review
```

The documented approval assertion retains one candidate, but the two evidence
records stay pending and produce `not_scored`. The human direction is `neutral`
because an uncontrolled null comparison is not evidence of equivalence. The
opposing evidence remains in the annotations. The cell record's `supports`
direction applies only to a mechanistic premise. Changing evidence to `reviewed`
requires a legitimate review and attribution, not merely successful code checks.

Original text and annotations: CC BY 4.0. The linked source publications retain
their rights; Abreu et al. explicitly publish their article under CC BY 4.0.
Only public aggregate data are used here. No participant data, dosing advice,
wet-lab execution protocol, or outbound review request is included.
