# geogebra-svg

Draws the outline of an SVG path in [GeoGebra](https://www.geogebra.org/) as real, editable GeoGebra objects.

GeoGebra cannot import SVG drawings.
This tool turns an SVG path into a GeoGebra script that rebuilds it from points, segments and Bézier curves.
The curves are built the way they are taught, by repeated linear interpolation between their control points (de Casteljau's algorithm).
Each curve stays live in GeoGebra: drag a control point and the curve follows.

It is for teachers and students who want a shape or logo inside a GeoGebra construction, and for anyone who wants to show how a Bézier curve is built.

## How it works

1. `svgPathToObj` reads the SVG path data into absolute drawing commands.
   Relative commands become absolute, `H` and `V` become lines, and `S` and `T` get their mirrored control point.
2. `plotSVGPath` walks the commands and creates GeoGebra objects:
   - `M` places a point.
   - `L` draws a segment to the next point, and `Z` a segment back to the start of the shape.
   - `C` draws a cubic Bézier curve, and `Q` a quadratic one.
   - The y axis is flipped, since SVG's points down and GeoGebra's points up.
3. `BezierCurve` builds each curve from its control points:
   - Every pair of neighbouring points is joined by a point that moves between them as a slider `trav` goes from 0 to 1.
   - The same is done to those new points, level by level, until one point is left.
   - That last point is a single GeoGebra expression of the control points and `trav`, and `Locus(point, trav)` draws the curve it traces.
4. `sendInput` sends each command to GeoGebra through its JavaScript API, `ggbApplet.evalCommand`.
   Run outside GeoGebra, it prints the same commands as a script instead.

The settings at the top of `typescript/main.ts` can also show the in-between points and the segments between them, to make the construction visible.

## Requirements

- [Node.js](https://nodejs.org/) with npm (tested with Node.js 26).
- GeoGebra, in a place where you can run GeoGebra JavaScript, for example a button's JavaScript script.

## Usage

1. Install the TypeScript compiler and build the tool:

   ```sh
   npm install
   npm run build
   ```

2. Run it with your SVG path data, the `d` attribute of a `<path>` element, as its argument:

   ```sh
   node build/main.js "M10 80 C40 10 65 10 95 80 S150 150 180 80" > geogebra-script.js
   ```

   Without an argument it draws a sample path.

3. Run the lines of `geogebra-script.js` as GeoGebra JavaScript.
   Each line is a `ggbApplet.evalCommand("…")` call, for example:

   ```js
   ggbApplet.evalCommand("trav = Slider(0, 1, 0.01)");
   ggbApplet.evalCommand("P0 = ((10), (-80))");
   ggbApplet.evalCommand("Bezier0 = Locus(P4, trav)");
   ```

## Tests

```sh
npm test
```

The tests cover every path command in its absolute and relative form, how numbers are read, and arcs and unknown commands.
They also run the tool itself, and check that the sample path draws the same shape as the code before path data could be passed in.

## Limits

- Arcs (`A`) are not drawn: the drawing leaves a gap where an arc would be, and says so.
- It reads one path's data, not a whole SVG file.

## About

A personal project by Henrik Ginnerup, written in TypeScript.
It shows Bézier curves implemented from first principles, and a small compiler from one format (SVG path data) into another (GeoGebra commands).
