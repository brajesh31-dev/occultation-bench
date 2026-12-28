# Transparent classroom transit fitting

## Coordinate and unit definitions

The independent variable is time t in hours relative to the arbitrary synthetic center at zero. Let D be duration in hours, d be positive depth in ppm and c be a center offset in hours. We represent the departure from a normalized baseline of one in parts per million, so a departure of zero is the baseline itself. A negative departure denotes reduced flux.

Define a trapezoid shape k(t) = clamp((D/2 - |t-c|) / (0.2D), 0, 1). The predicted flux departure is f(t) = -d k(t). Each ingress and egress consumes 20 percent of the total duration, while the central 60 percent is flat. This fraction is an instructional assumption, not an archive field. The model is deliberately not a Mandel-Agol transit model, circle-overlap radiative transfer or stellar atmosphere calculation. The schematic star and planet are not scaled to the actual bodies and do not determine the numerical curve.

For a selected target, generate N = 61, 121 or 241 evenly spaced samples from -1.5D to +1.5D, endpoints included. The interval is 3D/(N−1) hours and is displayed in minutes. The central synthetic model has the catalog central depth and duration and c=0. Add independent simulated Gaussian noise with standard deviation σ selected between 20 and 600 ppm. The seed is a deterministic hash of the fixed target ID, and a 32-bit linear congruential generator generates pairs of uniform numbers converted with the Box-Muller transformation. No random system state or user identity is used. Changing sampling count changes the time assignment of the same seeded sequence, and changing σ scales the generated noise. This is not a simulation of Kepler's acquisition process.

## Fitting

Given generated samples y_i and their known synthetic time positions, for fixed c and D, minimize sum((y_i + d k_i)^2) with respect to d. The derivative yields the unconstrained estimate d = -sum(y_i k_i)/sum(k_i²). Clamp to nonnegative depth, then to three times the target's catalog depth. The grid fit evaluates centers c = D_catalog*i/40 for integer i from -10 through 10 and durations D = D_catalog*j/20 for integer j from 10 through 30. There are 21 × 21 = 441 combinations. Each candidate computes its own analytic depth, predicts all samples, and is ranked by root-mean-square residual. Ties retain the first encountered candidate, making the fit deterministic.

The first model opened at the bench is deliberately offset, narrower and shallower than the central synthetic shape. This makes the manual controls instructive. The grid search includes the exact synthetic center and duration before the depth solution, but noise can move the least-squares optimum away from its generating parameters. The displayed controls use finite precision; the charts recompute error from the actual shown control values, which may slightly round the optimum. Grid boundaries are clearly indicated.

## Error and uncertainty

Residual r_i = y_i - f(t_i). RMSE = sqrt(sum(r_i²)/N), in ppm. The normalized squared error χ²/N is sum(r_i²)/(N σ²). It is not a p-value or a degree-of-freedom-corrected reduced chi-squared statistic. χ²/N near one can be consistent with the synthetic noise scale under the toy assumptions, but the fit evaluates the same points it optimizes and has no independent validation or real observation.

The conditional standard deviation for an unconstrained fitted depth with known c, D, zero baseline and independent homoscedastic noise is σ / sqrt(sum(k_i²)). The application displays this as a teaching quantity given the current shape, not as the uncertainty of an arbitrary manual parameter estimate or all simultaneously fit parameters. Bounds, correlations, center/duration selection and model misspecification are not included. If the depth sits at a boundary, the display indicates a bounded case. Grid boundary warnings are shown separately. Source catalog uncertainties retain their original meaning and must not be swapped for these calculated quantities.

## What the model cannot do

It cannot classify a threshold-crossing event, discover or confirm a planet, distinguish false-positive eclipsing binaries, infer stellar or planetary radius, predict actual transit dates, estimate habitability, reproduce archive fitted depths from measured raw flux, derive a scientific posterior or make a valid AI/ML result. It is a controlled exercise in how a model, noisy samples and residuals relate. To move beyond the exercise, use verified raw dataset documentation, quality flags, time systems, appropriate physical models, uncertainty propagation and independent validation. No such claim or dataset is present here.
