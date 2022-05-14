import { Point } from "./objects/Point";
import { Slider } from "./objects/Slider";
import { Segment } from "./objects/Segment";

export function lerp(point1: Point, point2: Point, slider: Slider, createSegment:boolean):Point {
    if(createSegment)
        new Segment(point1, point2).setColor(.7,.7,.7).showLabel(false);

    return new Point(
        `(${point2.x}-${point1.x})*${slider.name}+${point1.x}`,
        `(${point2.y}-${point1.y})*${slider.name}+${point1.y}`,
        null,
        true
    )
}
