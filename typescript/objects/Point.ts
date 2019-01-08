import { sendInput } from "../sendInput";
import { GeoGebraObject } from "./GeoGebraObject";

export var allPoints = [];
export class Point extends GeoGebraObject{
    name:string;
    x:string;
    y:string;
    virtual:boolean;

    private updatePos(){
        this.x = `x(${this.name})`;
        this.y = `y(${this.name})`;
    }
    create() {     
        this.virtual = false;
        this.name = "P" + allPoints.length;
        sendInput(this.name + " = (" + this.x + ", " + this.y + ")");
        this.updatePos();
        allPoints.push(this);

        return this;
    }
    ensureReal() {
        if(this.virtual) this.create();
        return this;
    }
    getName() {
        return this.ensureReal().name;
    }

    constructor(x?: string|number, y?: string|number, name?: string, isVirtual?:boolean) {
        super();

        if(typeof(x)!=="undefined" && x!==null) this.x = `(${x})`;
        if(typeof(x)==="number" && x>=0) this.x = String(x);
        if(typeof(y)!=="undefined" && y!==null) this.y = `(${y})`;
        if(typeof(y)==="number" && y>=0) this.y = String(y);

        this.virtual = isVirtual === true;
        if(!this.virtual) this.create();
    }
}
