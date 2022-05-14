import { Point } from "./objects/Point";
import { Segment } from "./objects/Segment";
import { traverseSlider, showLerpPoints, showLerpSegments, hideCurveConstructors } from "./main";
import { BezierCurve } from "./bezierCurve";
import { GeoGebraObject } from "./objects/GeoGebraObject";

export function plotSVGPath(data:{action:string, data:number[]}[]):GeoGebraObject[] {
    let output: GeoGebraObject[] = [];
    let currentLocation:{x:number, y:number} = { x: 0, y: 0 };
    let currentPoint:Point | null = null;

    let lastCurveControlInversed = null;

    for (let i = 0; i < data.length; i++) {
        let item = data[i];
        switch (item.action) {
            case "M":
                currentLocation.x = item.data[0];
                currentLocation.y = item.data[1];
                currentPoint = new Point(currentLocation.x, currentLocation.y);
                break;
            case "H":
                if(currentPoint == null)
                    throw "Invalid SVG, illegal use of H";

                currentLocation.x = item.data[0];
                output.push(new Segment(currentPoint, currentPoint=new Point(currentLocation.x, currentLocation.y)));
                break;
            case "V":
                if(currentPoint == null)
                    throw "Invalid SVG, illegal use of V";

                currentLocation.y = item.data[0];
                output.push(new Segment(currentPoint, currentPoint=new Point(currentLocation.x, currentLocation.y)));
                break;
            case "S":
                if(lastCurveControlInversed == null)
                    throw "Invalid SVG, illegal use of S";
                item.data.unshift(lastCurveControlInversed.y+currentLocation.y);
                item.data.unshift(lastCurveControlInversed.x+currentLocation.x);
            case "C":
                let points = [];
                if(currentPoint)
                    points.push(currentPoint);
                for (let j = 0; j < item.data.length; j += 2) {
                    currentLocation.x = item.data[j];
                    currentLocation.y = item.data[j+1];
                    points.push(new Point(currentLocation.x, currentLocation.y));
                }
                lastCurveControlInversed = {
                    x: (item.data[item.data.length-2]-item.data[item.data.length-4]),
                    y: (item.data[item.data.length-1]-item.data[item.data.length-3])
                }

                output.push(new BezierCurve(points, traverseSlider, showLerpPoints, showLerpSegments).setVisible(!hideCurveConstructors));
                currentPoint = points[points.length-1]
                break;

            default:
                console.error("UNKNOWN ACTION: ", item.action);
        }
    }
    return output;
}
