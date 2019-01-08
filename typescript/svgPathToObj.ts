import { invert } from "./main";

export function svgPathToObj(svgPath) {
    var output:{action:string, data:number[]}[] = [];
    var segments = svgPath.split(/([a-zA-Z][^a-zA-Z]+)/);
    for (var i = 1; i < segments.length; i += 2) {
        var newEntry = {
            action: segments[i][0],
            data: []
        };
        var data = segments[i].substring(1).split(/([0-9.]+)/g);
        for (var j = 1; j < data.length; j += 2) {
            if (invert)
                newEntry.data.push(-Number(data[j]));
            else
                newEntry.data.push(Number(data[j]));
        }
        output.push(newEntry);
    }
    return output;
}
