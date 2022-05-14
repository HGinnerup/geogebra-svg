import { transpileOutput } from "./main";

export function sendInput(str:string) {
    // @ts-ignore
    if (typeof (ggbApplet) === "undefined" || ggbApplet === null) {
        if (transpileOutput) {
            console.log(`ggbApplet.evalCommand("${str}");`);
        }
        else console.log(str);
    }
    // @ts-ignore
    else ggbApplet.evalCommand(str);
}
