import { Slider } from "./objects/Slider";
import { sendInput } from "./sendInput";
import { lerp } from "./lerp";
import { Point } from "./objects/Point";
import { GeoGebraObject } from "./objects/GeoGebraObject";

export var allCurves:BezierCurve[] = [];
export class BezierCurve extends GeoGebraObject {
    curvePoint:Point;
    slider:Slider;

    private points:Point[];
    private showLerpPoints:boolean;
    private showLerpSegments:boolean;

    constructor(points:Point[], slider?:Slider, showLerpPoints?:boolean, showLerpSegments?:boolean) {
        super(`Bezier${allCurves.length}`);
        this.points = points;

        if (typeof (slider) !== "undefined")
            this.slider = slider;
        else
            this.slider = new Slider(0, 1, 0.01);

        this.showLerpPoints = Boolean(showLerpPoints);
        this.showLerpSegments = Boolean(showLerpSegments);

        let lerpPoint = this.makePoints(this.points);

        if(showLerpPoints)
            this.curvePoint = lerpPoint;
        else
            this.curvePoint = new Point(lerpPoint.x, lerpPoint.y);


        allCurves.push(this);
        sendInput(`${this.name} = Locus(${this.curvePoint.name}, ${this.slider.name})`);
    }

    private makePoints(points:Point[]) : Point {
        let pointsAtLevel = points;
        let lastPoint = null;

        while(pointsAtLevel.length >= 2) {
            let pointsAtNextLevel = [];

            for(let pair of this.asPairs(pointsAtLevel)) {
                let boundPoint = lerp(pair.a, pair.b, this.slider, this.showLerpSegments);
    
                if(this.showLerpPoints)
                    boundPoint.create().showLabel(false);
                pointsAtNextLevel.push(boundPoint);

                lastPoint = boundPoint;
            }

            pointsAtLevel = pointsAtNextLevel;
        }

        return lastPoint || points[0];
    }

    private asPairs<T>(arr:T[]) : {a:T, b:T}[] {
        let pairs : {a:T, b:T}[] = [];

        for(let i=0; i<arr.length-1; i++) {
            pairs.push({
                a: arr[i],
                b: arr[i+1]
            })
        }

        return pairs;
    }
}


