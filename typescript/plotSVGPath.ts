import { Point } from "./objects/Point";
import { Segment } from "./objects/Segment";
import { traverseSlider, showLerpPoints, showLerpSegments, hideCurveConstructors, flipY } from "./main";
import { BezierCurve } from "./bezierCurve";
import { GeoGebraObject } from "./objects/GeoGebraObject";
import { PathCommand } from "./svgPathToObj";

export function plotSVGPath(data: PathCommand[]): GeoGebraObject[] {
    let output: GeoGebraObject[] = [];
    let currentPoint: Point | null = null;
    let subpathStart: Point | null = null;
    // Where the current point and the subpath's start are, in SVG coordinates.
    let currentAt = { x: 0, y: 0 };
    let subpathStartAt = { x: 0, y: 0 };

    // SVG's y axis points down and GeoGebra's points up.
    let point = (x: number, y: number) => new Point(x, flipY ? -y : y);

    for (let item of data) {
        if (item.action === "M") {
            currentPoint = subpathStart = point(item.data[0], item.data[1]);
            currentAt = subpathStartAt = { x: item.data[0], y: item.data[1] };
            continue;
        }
        if (currentPoint === null || subpathStart === null)
            throw `Invalid SVG, ${item.action} before the first M`;

        switch (item.action) {
            case "L":
                output.push(new Segment(currentPoint, currentPoint = point(item.data[0], item.data[1])));
                currentAt = { x: item.data[0], y: item.data[1] };
                break;
            case "C":
            case "Q": {
                let points: Point[] = [currentPoint];
                for (let j = 0; j < item.data.length; j += 2)
                    points.push(point(item.data[j], item.data[j + 1]));

                output.push(new BezierCurve(points, traverseSlider, showLerpPoints, showLerpSegments).setVisible(!hideCurveConstructors));
                currentPoint = points[points.length - 1];
                currentAt = { x: item.data[item.data.length - 2], y: item.data[item.data.length - 1] };
                break;
            }
            case "Z": {
                // Close back to the subpath's first point, or to a new point if an arc left a gap.
                let startAt = { x: item.data[0], y: item.data[1] };
                let target: Point = startAt.x === subpathStartAt.x && startAt.y === subpathStartAt.y ? subpathStart : point(startAt.x, startAt.y);
                if (currentAt.x !== startAt.x || currentAt.y !== startAt.y)
                    output.push(new Segment(currentPoint, target));
                currentPoint = subpathStart = target;
                currentAt = subpathStartAt = startAt;
                break;
            }
        }
    }
    return output;
}
