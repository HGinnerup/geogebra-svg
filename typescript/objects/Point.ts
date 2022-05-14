import { sendInput } from "../sendInput";
import { GeoGebraObject } from "./GeoGebraObject";

export var allPoints:Point[] = [];
export class Point extends GeoGebraObject{
    x:string;
    y:string;
    virtual:boolean;

    constructor(x: string|number, y: string|number, name?: string | null, isVirtual?:boolean) {
        isVirtual = Boolean(isVirtual);
        
        super(name || "");

        this.x = `(${x})`;
        this.y = `(${y})`;
        this.virtual = isVirtual;

        if(!this.virtual)
            this.create();
    }

    private updatePos(){
        this.x = `x(${this.name})`;
        this.y = `y(${this.name})`;
    }
    create() {     
        this.virtual = false;
        this.name = this.name || "P" + allPoints.length;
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
}
