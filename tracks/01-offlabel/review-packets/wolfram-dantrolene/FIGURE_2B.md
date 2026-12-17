# Which regression produced the Wolfram study's Figure 2B?

**Methods note · 2026-12-18 · AI-assisted · awaiting domain review**

**Decision for a reviewer.** Should the exploratory association carry any
weight in prioritizing the [dantrolene hypothesis](REVIEW_PACKET.md)? We
would keep it descriptive until the analysis population and model are clear.
A correction or a reason to stop pursuing the question would be useful.
[Give a public review](https://github.com/streamentry/ProjectLongtail/issues/new?template=wolfram-review.yml)
or reply privately to the person who sent you the packet.

## What the article reports

[Abreu et al., 2021](https://insight.jci.org/articles/view/145188)
([PMID 34185708](https://pubmed.ncbi.nlm.nih.gov/34185708/),
[NCT02829268](https://clinicaltrials.gov/study/NCT02829268)) use Δ to mean
stimulated minus fasting C-peptide at a visit. ΔΔ is the six-month Δ minus
the baseline Δ. These two results answer different questions.

| Question | Published result | Where to check |
| --- | --- | --- |
| Did Δ change overall over six months? | 0.25 to 0.37 ng/mL, p = 0.18 | Results, markers of β-cell function, Table 3 |
| Was baseline Δ associated with ΔΔ? | Positive association, R² = 0.439, p = 0.004 | Results, subgroup analyses, [Figure 2B](https://insight.jci.org/articles/view/145188/figure/2) |

The three ΔΔ groups in the text contain 5, 4 and 6 people. This suggests
**15** available pairs for a sensitivity check. It does **not** establish
the regression sample. The methods name ordinary least squares (OLS) in
statsmodels. We could not determine every model setting from the description.
The [source ledger, rows H04 and H06](../../../../data/wolfram-dantrolene/evidence-summary.csv)
retains the published values. Sources checked 2026-12-18.

## What follows under explicit assumptions

Assume one independent pair per person, an intercept and one predictor,
ordinary centered R², conventional OLS standard errors and a two-sided
Student t test of a zero slope. For this model, residual degrees of freedom
are `df = n − 2`, and `t² = df × R² / (1 − R²)`. With n = 15, t ≈ 3.1895
and **p ≈ 0.007110**. Allowing nearest-thousandth rounding of R² from
0.4385 to 0.4395 gives two-sided p between 0.007066 and 0.007154.
Rounding alone under those assumptions cannot account for 0.004.

| Change one assumption at a time | Implied p | Rounded to three decimals |
| --- | ---: | ---: |
| Reference calculation above | 0.007110 | 0.007 |
| Test a positive slope in one tail | 0.003555 | 0.004 |
| Interpret 0.439 as adjusted R² and use both tails | 0.004245 | 0.004 |

For the last row, ordinary R² would be `1 − (1 − 0.439) × 13/14`.
These alternatives illustrate why the printed numbers alone cannot identify
the analysis. Neither alternative is established by the article. Choosing
a tail after seeing the result would be inappropriate. Other sample sizes,
model specifications or covariance estimates can also change the calculation.

All three calculations give p below 0.05. None resolves missing measurements,
the shared baseline in Δ and ΔΔ, or the absence of an untreated comparison.
No patient data were reconstructed. The study's overall efficacy findings and
the dossier's pending status remain unchanged.

## Reproduce from the printed summaries

Run this block in Python 3.11+ with the standard library. It evaluates the
two-sided t tail by substituting `t = √df × tan(θ)` in the
[Student t density](https://stat.ethz.ch/R-manual/R-devel/library/stats/html/TDist.html).
The common normalization cancels in the ratio of integrals. For df = 13,
integrate cos(θ)¹² from the observed angle to π/2 and divide by its integral
from zero to π/2. The recurrence below uses integration by parts.

```python
from math import asin, cos, pi, sin, sqrt

def upper_integral(angle):
    area = pi / 2 - angle
    for k in range(2, 13, 2):
        area = ((k - 1) * area - sin(angle) * cos(angle)**(k - 1)) / k
    return area

def two_sided(r2):
    return upper_integral(asin(sqrt(r2))) / upper_integral(0)

r2 = 0.439
print("two-sided", two_sided(r2))
print("rounding bounds", two_sided(0.4395), two_sided(0.4385))
print("positive one-sided", two_sided(r2) / 2)
print("if adjusted", two_sided(1 - (1 - r2) * 13 / 14))
```

An independent calculation in R is `2 * pt(-sqrt(13 * 0.439 / (1 - 0.439)), 13)`.
See the [statsmodels definitions of R² and adjusted R²](https://www.statsmodels.org/stable/generated/statsmodels.regression.linear_model.OLSResults.html)
and [SciPy's slope test documentation](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.linregress.html).

## What would resolve this

A public methods reference or aggregate model summary could establish the
number of observations, intercept and terms, residual degrees of freedom,
R² definition, covariance estimator, tested coefficient and sidedness. Please
omit participant records. An investigator can clarify those settings. A lab
or foundation reviewer can separately judge whether the clarification would
change the case for further research.

Original analysis CC BY 4.0. Code MIT.
