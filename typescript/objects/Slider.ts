import { sendInput } from "../sendInput";
import { GeoGebraObject } from "./GeoGebraObject";

export var allSliders = [];
export class Slider extends GeoGebraObject{
    min:number;
    max:number;
    increment:number;
    name:string;
    constructor(min:number, max:number, increment:number, name?:string) {
        super();
        this.min = min;
        this.max = max;
        this.increment = increment;
        this.name = name || "Slider" + allSliders.length;
        allSliders.push(this);
        sendInput(this.name + " = Slider(" + this.min + ", " + this.max + ", " + this.increment + ")");
    }
}
