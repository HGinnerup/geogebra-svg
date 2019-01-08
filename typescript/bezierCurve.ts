import { Slider } from "./objects/Slider";
import { sendInput } from "./sendInput";
import { lerp } from "./lerp";
import { Point } from "./objects/Point";
import { GeoGebraObject } from "./objects/GeoGebraObject";

export var allCurves = [];
export class BezierCurve extends GeoGebraObject {
    curvePoint:Point;
    slider:Slider;

    constructor(points:Point[], slider?:Slider, showLerpPoints?:boolean, showLerpSegments?:boolean) {
        if (points.length === 1) {
            super();
            if (typeof (slider) === "undefined") slider = new Slider(0, 1, 0.01);
            this.slider = slider;
            this.name = `Bezier${allCurves.length}`;
            if(showLerpPoints) this.curvePoint = points[0];
            else this.curvePoint = new Point(points[0].x, points[0].y);
            allCurves.push(this);

            sendInput(`${this.name} = Locus(${this.curvePoint.name}, ${this.slider.name})`);
            return;
        }
        var childPoints = [];
        for (var i = 0; i < points.length - 1; i++) {
            var boundPoint = lerp(points[i], points[i+1], slider, showLerpSegments===true);
            if(showLerpPoints) boundPoint.create().showLabel(false);
            childPoints.push(boundPoint);
        }
        this.constructor(childPoints, slider, showLerpPoints, showLerpSegments);
    }
}


