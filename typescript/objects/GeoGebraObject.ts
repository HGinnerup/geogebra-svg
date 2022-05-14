import { sendInput } from "../sendInput";

export class GeoGebraObject {
    name:string;
    visible:boolean;
    getName() { return this.name; }
    constructor(name:string) {
        this.name = name;
        this.visible = true;
    }


    setColor(red:number, green:number, blue:number) {
        sendInput(`SetColor(${this.name}, ${red}, ${green}, ${blue})`);
        return this;
    }
    showLabel(bool:boolean) {
        sendInput(`ShowLabel(${this.name}, ${bool})`);
        return this;
    }
    setVisible(show:boolean) {
        if(show === this.visible) return this;
        this.visible = show;
        //sendInput(`SetVisibleInView(${this.getName()}, 1, ${show})`)
        return this;
    }
    show() {
        return this.setVisible(true);
    }
    hide() {
        return this.setVisible(false);
    }
}