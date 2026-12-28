# Source record and reproducibility

## Exact extraction

Data accessed on 2026-12-28 UTC from three NASA Exoplanet Archive system overview pages. The extract contains published fitted parameters, not the individual photometry used to estimate them.

| Target | KOI identifier | Official system overview |
|---|---|---|
| Kepler-10 b | K00072.01 | [Kepler-10](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler%2010) |
| Kepler-10 c | K00072.02 | [Kepler-10](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler%2010) |
| Kepler-22 b | K00087.01 | [Kepler-22](https://exoplanetarchive.ipac.caltech.edu/overview/kepler%2022b) |
| Kepler-186 b | K00571.03 | [Kepler-186](https://exoplanetarchive.ipac.caltech.edu/overview/K00571.01) |
| Kepler-186 c | K00571.01 | [Kepler-186](https://exoplanetarchive.ipac.caltech.edu/overview/K00571.01) |
| Kepler-186 d | K00571.02 | [Kepler-186](https://exoplanetarchive.ipac.caltech.edu/overview/K00571.01) |
| Kepler-186 e | K00571.04 | [Kepler-186](https://exoplanetarchive.ipac.caltech.edu/overview/K00571.01) |
| Kepler-186 f | K00571.05 | [Kepler-186](https://exoplanetarchive.ipac.caltech.edu/overview/K00571.01) |

Open the system's Kepler Object of Interest section. Use the column whose Parameters Provenance and Disposition Provenance are `q1_q17_dr25_koi`, normally the second column. Do not use the first supplemental column: it does not expose all depth/duration values, even if periods match. Nor should a different published planetary solution be substituted silently.

Extract the rows labelled Orbital Period [days], Transit Duration [hrs], and Transit Depth [ppm]. Preserve both the central value and the symmetric ± uncertainty in each cell. The `site/data/targets.json` records these six numbers per target, with exact selected identifiers and source links. Scientific notation is stored as numerically equivalent decimal data; we do not add significant figures or convert units. The browser table prints the stored numeric precision. See the archive's [KOI column definitions](https://exoplanetarchive.ipac.caltech.edu/docs/API_kepcandidate_columns.html).

An independent reread of the three official pages used the source response's exact second-column numeric pairs from the three labelled rows. All 48 values (six per eight targets) matched the JSON. The target identities and KOI IDs were verified separately. This is a small reproducible curated extract, not a comprehensive survey or a current catalog service. Upstream pages can change; a future reader must preserve the named historical release and base values rather than assuming the latest default solution is equivalent.

## Classification distinction

The Archive Disposition identifies each of these targets as confirmed. The older individual pipeline's Disposition Using Kepler Data is a separate field and can differ. For Kepler-10 b, the selected DR25 historical pipeline column reports FALSE POSITIVE and comments about saturation; the system overview still identifies it as a confirmed planet. We retain the parameters as the selected historical fit values and do not use pipeline disposition as a model training label. This app does not resolve classification, validate the historical fit afresh, infer a latest recommended solution or claim ground-truth flux.

## Units and limitations

Orbital period describes elapsed days for an orbit, not an epoch. Transit duration is an elapsed interval in hours. Depth is the fitted flux decrement in parts per million (one ppm equals one millionth of a normalized flux unit). Source uncertainties belong to the catalog quantities. They are not synthetic point noise, confidence bounds for our model, or a promise of accuracy. The project does not use time epochs, absolute date/time, telescope sampling, stellar coordinates or ephemeris prediction. Catalog periods appear only in discovery and comparison UI.

The simulation generates synthetic points from the central depth and duration alone. Each target uses an arbitrary deterministic seed derived from its fixed ID. No measured photometry, actual timestamps, pixel data, calibrated light curves or astrophysical noise measurements are distributed. See [model mathematics](MODEL.md).

## Access and attribution

The [NASA Exoplanet Archive overview](https://exoplanetarchive.ipac.caltech.edu/docs/intro.html) and [FAQ](https://exoplanetarchive.ipac.caltech.edu/docs/faq.html) describe public datasets and their reuse for research with acknowledgment. Its [acknowledgment guidance](https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html) asks researchers to cite the archive overview publication, Christiansen et al. (2025), and specific source literature where used. This application references the archived KOI release column rather than importing a particular literature paper's parameter solution.

This project has made use of the NASA Exoplanet Archive, operated by the California Institute of Technology under contract with NASA under the Exoplanet Exploration Program. Numeric facts from that public catalog are attributed; original software copyright does not claim the catalog data. No third-party images, logos, audiovisual content or participant work are copied. The challenge is an independent inspiration only, not an affiliation or entry.
