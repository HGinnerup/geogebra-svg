import { invert } from "./main";

export function svgPathToObj(svgPath:string) {
    let output:{action:string, data:number[]}[] = [];
    let segments = svgPath.split(/([a-zA-Z][^a-zA-Z]+)/);
    for (let i = 1; i < segments.length; i += 2) {
        let newEntry:{action:string, data:number[]} = {
            action: segments[i][0],
            data: []
        };
        let data = segments[i].substring(1).split(/([0-9.]+)/g);
        for (let j = 1; j < data.length; j += 2) {
            if (invert)
                newEntry.data.push(-Number(data[j]));
            else
                newEntry.data.push(Number(data[j]));
        }
        output.push(newEntry);
    }
    return output;
}
