# Architecture

The static runtime consists of semantic HTML, responsive CSS, one original vector emblem, a single public catalog JSON file, pure model functions and a browser controller. No external packages are required to use the application. Serve site/ over an HTTP origin to support native ECMAScript modules and same-origin JSON loading.

The model validates exactly eight known target identifiers, finite positive quantities, nonzero uncertainties, unit-sensitive bounds and allowed source links. The browser never generates a catalog row from search text. It uses native search/select/range controls and textContent. An empty search hides the experiment with a reset action, whereas a failed or malformed catalog triggers retry before the controls become available. The paired comparison section remains independent from filtering.

On selecting a target, the controller resets sampling and model defaults; the simulator accepts the target, sample count and noise σ. It generates an in-memory list of time and flux values. Sampling and noise controls regenerate that list; candidate controls change predictions only. Model score and uncertainty use the same values represented by the chart and residuals. The time cursor updates a schematic position, numeric model flux and nearest actual synthetic sample. The fit action calls a bounded deterministic loop over the model grid, sets representable range-control values, and rerenders error against those exact displayed values. The source comparison reads only fixed catalog entries and cannot be affected by the synthetic fit.

The controller appends SVG circles, polylines, axes and labels through createElementNS with finite numeric geometry and fixed colors. Chart data are accessible through the nearest-sample text and metric readouts; a full nonvisual synthetic sample table is not yet provided. The schematic is illustrative and not a geometric simulator: no actual stellar or planetary dimensions are read from the catalog.

## Extension boundaries

Additional data must be a verified public dataset with product, units, sampling interval, scientific provenance and explicit reuse terms. If actual flux is added, it needs a separately validated ingestion/model path. Preserve the conspicuous synthetic label and never mix a synthetic point with a measured series. A different source solution must not quietly replace the chosen DR25 KOI column. Keep classical fit metrics separate from any future ML experiment, and distinguish preparation, validation and independent testing.

Only site/ is deployed. No user data, local filesystem writes, backend, secrets, registry publication, analytics, third-party runtime or audio are involved. The QA package is isolated to CI/testing, and both browser and model suites gate Pages and manually dispatched exact-SHA release workflows.
