import { sendInput } from "../sendInput";
import { GeoGebraObject } from "./GeoGebraObject";

export var allSliders:Slider[] = [];
export class Slider extends GeoGebraObject{
    min:number;
    max:number;
    increment:number;
    
    constructor(min:number, max:number, increment:number, name?:string) {
        if(typeof(name) === "undefined")
            name = "Slider" + allSliders.length

        super(name);

        this.min = min;
        this.max = max;
        this.increment = increment;
        allSliders.push(this);
        sendInput(this.name + " = Slider(" + this.min + ", " + this.max + ", " + this.increment + ")");
    }
}
