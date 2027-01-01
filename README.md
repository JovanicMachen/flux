# Flux

An interactive nearest-neighbor visualizer built with JavaScript, SVG and Canvas. Move a point in three dimensions and see which of three fixed points is closest.

![Flux showing three coordinate waves, adjustable inputs and the closest point](desktop.png)

## Try it

Download the repository and open [index.html](index.html) in a browser. The demo runs offline without a server or dependencies.

Each slider changes one coordinate and the width of its wave. Scroll to compare the reference points, inspect the distance calculation and see how the ranking changes. To try an exact match, set the input to 0.80, 0.25 and 0.75. Point B should win with a distance of zero.

## How it works

Flux represents coordinates in integer hundredths and ranks candidates by the sum of squared differences. This preserves exact ties, which are resolved alphabetically. It takes the square root and divides by 100 for display.

The rendering code uses the same input and distance values as the tables. The waves illustrate the coordinates. An embedded SVG keeps the opening artwork visible when Canvas is unavailable.

## Build and test

Run these commands with Node.js from the repository root.

| Command | Purpose |
| --- | --- |
| node build.cjs | Assemble the standalone HTML from the template, model, interface and artwork |
| node verify.cjs | Check all 1,030,301 slider combinations against Math.hypot |
| node test.cjs | Check desktop and mobile layouts, navigation and exact matches |
| node art.test.cjs | Check the artwork with reduced motion, JavaScript disabled and Canvas unavailable |

The browser tests require Google Chrome and Playwright. Install the latter with `npm install --no-save playwright`.
