# Kepler Transit Lab

[Open live demo](https://mgupta646.github.io/kepler-transit-lab/) · [Build and tests](https://github.com/mgupta646/kepler-transit-lab/actions) · [Core logic](src/engine.ts)

**A triage experiment for astronomers with limited follow up capacity.** Train a small neural network in the browser, move the threshold, then inspect which false positives still pass.

## Result

A reference CPU run on the December 22, 2026 archive extract used 5,831 training objects and 1,497 held out objects. A score cutoff of 0.70 selected 275 signals, including 259 of the 525 confirmed planets. Precision was 94.2% and recall was 49.3%. Reviewing every object gives 35.1% precision. A team trying to minimize missed planets should lower the cutoff.

## Working with your data

Hover or select a point to inspect the catalog ID, orbital period, transit depth and score. Axes use logarithmic spacing. Dim points fall below the review threshold. Gold marks known false positives and cyan marks confirmed objects. Download the filtered queue for follow up.

## Method

Python queries the [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) cumulative Kepler Objects of Interest table via TAP. The extraction drops missing features and undetermined candidates. Host IDs determine five stable buckets. One is reserved for evaluation. The model gets no identifiers or disposition flags.

TensorFlow.js applies log transforms, fits normalization on training rows and trains a 16 unit ReLU network for 12 epochs with Adam. Inputs are period, duration, depth, impact parameter, stellar temperature, stellar radius and signal to noise. The queue export retains catalog IDs.

Archive labels reflect past follow up and selection biases. Scores are uncalibrated. The live query may change. Exploring thresholds on the holdout makes it unsuitable for a final unbiased estimate. For a new deployment, reserve another time period and measure precision at a fixed observing budget.

This research has made use of the NASA Exoplanet Archive, operated by the California Institute of Technology under contract with NASA under the Exoplanet Exploration Program. Running locally also requires Python 3, curl and archive connectivity.

## Run locally

Use Node.js 24. The application uses TypeScript, React and Vite. No API key is required.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` for a static bundle. GitHub Actions checks tests and builds before publishing the main branch to Pages.

## More projects by Mehul Gupta

[Relay](https://github.com/mgupta646/relay-support-graph) · [Echo Discovery](https://github.com/mgupta646/echo-discovery) · [Lift Lab](https://github.com/mgupta646/lift-experiment-lab) · [Release Bench](https://github.com/mgupta646/model-release-bench)
