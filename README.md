# geogebra-svg

Draws the outline of an SVG path in [GeoGebra](https://www.geogebra.org/) as real, editable GeoGebra objects.

GeoGebra cannot import SVG drawings.
This tool turns an SVG path into a GeoGebra script that rebuilds it from points, segments and Bézier curves.
The curves are built the way they are taught, by repeated linear interpolation between their control points (de Casteljau's algorithm).
Each curve stays live in GeoGebra: drag a control point and the curve follows.

It is for teachers and students who want a shape or logo inside a GeoGebra construction, and for anyone who wants to show how a Bézier curve is built.

## How it works

1. `svgPathToObj` splits the SVG path data into commands and their numbers.
2. `plotSVGPath` walks the commands and creates GeoGebra objects:
   - `M` places a point.
   - `H` and `V` draw a segment to the next point.
   - `C` and `S` draw a cubic Bézier curve, with `S` mirroring the previous control point.
3. `BezierCurve` builds each curve from its control points:
   - Every pair of neighbouring points is joined by a point that moves between them as a slider `trav` goes from 0 to 1.
   - The same is done to those new points, level by level, until one point is left.
   - That last point is a single GeoGebra expression of the control points and `trav`, and `Locus(point, trav)` draws the curve it traces.
4. `sendInput` sends each command to GeoGebra through its JavaScript API, `ggbApplet.evalCommand`.
   Run outside GeoGebra, it prints the same commands as a script instead.

The settings at the top of `typescript/main.ts` can also show the in-between points and the segments between them, to make the construction visible.

## Requirements

- [Node.js](https://nodejs.org/) and the TypeScript compiler (`npx` fetches it).
- GeoGebra, in a place where you can run GeoGebra JavaScript, for example a button's JavaScript script.

## Usage

1. Put your SVG path data in the `plotSVGPath(svgPathToObj("…"))` call in `typescript/main.ts`.
   The path data is the `d` attribute of a `<path>` element.
2. Compile and run it:

   ```sh
   npx -p typescript tsc --target es2017 --module commonjs --strict --outDir build typescript/main.ts
   node build/main.js > geogebra-script.js
   ```

3. Run the lines of `geogebra-script.js` as GeoGebra JavaScript.
   Each line is a `ggbApplet.evalCommand("…")` call, for example:

   ```js
   ggbApplet.evalCommand("trav = Slider(0, 1, 0.01)");
   ggbApplet.evalCommand("P0 = ((-195.8), (-17.933))");
   ggbApplet.evalCommand("Bezier0 = Locus(P4, trav)");
   ```

## Limits

- Only the absolute commands `M`, `H`, `V`, `C` and `S` are drawn.
  Lowercase (relative) commands, `L`, `Q`, `T`, `A` and `Z` are reported as unknown and skipped.
- Minus signs in the path data are dropped, so paths with negative coordinates come out wrong.
- With `invert` on (the default), every coordinate is negated.
  That turns the drawing upright, since SVG's y axis points down, but also mirrors it left to right.
- The input is set in the source code; there is no command-line argument or file input.
- It has no tests.

## About

A personal project by Henrik Ginnerup, written in TypeScript.
It shows Bézier curves implemented from first principles, and a small compiler from one format (SVG path data) into another (GeoGebra commands).
