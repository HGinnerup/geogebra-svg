import { sendInput } from "../sendInput";
import { Point } from "./Point";
import { GeoGebraObject } from "./GeoGebraObject";

export var allSegments:Segment[] = [];
export class Segment extends GeoGebraObject{
    point1: Point;
    point2: Point;
    constructor(point1:Point, point2:Point, name?:string) {
        super(name || `seg${allSegments.length}`);
        this.point1 = point1;
        this.point2 = point2;

        allSegments.push(this);
        sendInput(`${this.name} = Segment(${point1.getName()}, ${point2.getName()});`);
    }
}