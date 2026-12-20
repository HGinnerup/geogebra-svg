// Settings
export const showLerpPoints = false;
export const showLerpSegments = false;
export const hideCurveConstructors = true;

// Negate y, since SVG's y axis points down and GeoGebra's points up
export const flipY = true;
export const transpileOutput=true;
//export const debug = true;

export const debug = {
    log: console.log
}

// Create Slider for visualizing bezier curves
import { Slider } from "./objects/Slider";
export var traverseSlider = new Slider(0, 1, 0.01, "trav").setVisible(!hideCurveConstructors);

import { plotSVGPath } from "./plotSVGPath";
import { svgPathToObj } from "./svgPathToObj";
import { BezierCurve } from "./bezierCurve";
import { Point } from "./objects/Point";

// The SVG path data comes from the first command-line argument; without one, a sample path is drawn
declare var process: { argv: string[] } | undefined;
const samplePath = "M195.8,17.933C219.10000000000002,17.933,238,116.233,238,237.63299999999998H272C272,106.93299999999999,237.7,1.1329999999999814,195.7,1.1329999999999814C171.7,1.1329999999999814,150.5,32.832999999999984,136.5,82.63299999999998C122.5,32.832999999999984,101.3,1.1329999999999814,77.5,1.1329999999999814C35.5,1.1329999999999814,1.2999999999999972,106.83299999999998,1.2999999999999972,237.533H35.3C35.3,116.13299999999998,54,17.932999999999993,77.3,17.932999999999993S119.5,108.73299999999999,119.5,220.733H153.3C153.3,108.733,172.3,17.932999999999993,195.60000000000002,17.932999999999993";
const svgPath = typeof process !== "undefined" && process.argv.length > 2 ? process.argv[2] : samplePath;
plotSVGPath(svgPathToObj(svgPath));

// var count = 10;
// var points = [];
// for(var i=0; i<10; i++) {
//     points.push(new Point(200/(count-1)*i*2-200, (200**2-(200/(count-1)*i*2-200)**2)**0.5));
// }
// new BezierCurve(points, traverseSlider, true, true);

// var start = new Point(-150, 0);
// var firstEnd = new Point( 150, 0);
// new BezierCurve([start, new Point(-150, 150), new Point(0, 200), new Point( 150, 150), firstEnd], traverseSlider, true, true);
// new BezierCurve([firstEnd, new Point( 150,-150), new Point(0,-200), new Point(-150,-150), start], traverseSlider, true, true);
