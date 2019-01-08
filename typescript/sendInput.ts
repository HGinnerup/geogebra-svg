import { transpileOutput } from "./main";

var ggbApplet = ggbApplet || null;
export function sendInput(str) {
    if (typeof (ggbApplet) === "undefined" || ggbApplet === null) {
        if (transpileOutput) {
            console.log(`ggbApplet.evalCommand("${str}");`);
        }
        else console.log(str);
    }
    else ggbApplet.evalCommand(str);
}
