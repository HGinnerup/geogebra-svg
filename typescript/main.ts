// Settings
export const showLerpPoints = false;
export const showLerpSegments = false;
export const hideCurveConstructors = true;

export const invert = true;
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

//plotSVGPath(pathToObj("m195.8 17.933c23.3 0 42.2 98.3 42.2 219.7h34c0-130.7-34.3-236.5-76.3-236.5-24 0-45.2 31.7-59.2 81.5-14-49.8-35.2-81.5-59-81.5-42 0-76.2 105.7-76.2 236.4h34c0-121.4 18.7-219.6 42-219.6s42.2 90.8 42.2 202.8h33.8c0-112 19-202.8 42.3-202.8"))
plotSVGPath(svgPathToObj("M195.8,17.933C219.10000000000002,17.933,238,116.233,238,237.63299999999998H272C272,106.93299999999999,237.7,1.1329999999999814,195.7,1.1329999999999814C171.7,1.1329999999999814,150.5,32.832999999999984,136.5,82.63299999999998C122.5,32.832999999999984,101.3,1.1329999999999814,77.5,1.1329999999999814C35.5,1.1329999999999814,1.2999999999999972,106.83299999999998,1.2999999999999972,237.533H35.3C35.3,116.13299999999998,54,17.932999999999993,77.3,17.932999999999993C-119,72,119.5,108.73299999999999,119.5,220.733H153.3C153.3,108.733,172.3,17.932999999999993,195.60000000000002,17.932999999999993"));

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

// let svgPath = "M195.8,17.933C219.10000000000002,17.933,238,116.233,238,237.63299999999998H272C272,106.93299999999999,237.7,1.1329999999999814,195.7,1.1329999999999814C171.7,1.1329999999999814,150.5,32.832999999999984,136.5,82.63299999999998C122.5,32.832999999999984,101.3,1.1329999999999814,77.5,1.1329999999999814C35.5,1.1329999999999814,1.2999999999999972,106.83299999999998,1.2999999999999972,237.533H35.3C35.3,116.13299999999998,54,17.932999999999993,77.3,17.932999999999993S119.5,108.73299999999999,119.5,220.733H153.3C153.3,108.733,172.3,17.932999999999993,195.60000000000002,17.932999999999993";
// plotSVGPath(svgPathToObj(svgPath))
