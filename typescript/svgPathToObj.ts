// A drawing command in absolute SVG coordinates:
// M x y, L x y, C c1x c1y c2x c2y x y, Q cx cy x y, Z startX startY.
export type PathCommand = { action: "M" | "L" | "C" | "Q" | "Z", data: number[] };

// How many numbers each SVG path command takes.
const parameterCount: { [command: string]: number } = {
    M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0
};

// A command letter, or a number such as -1, .5, 2.e3 or 1e-5.
const tokenPattern = /([A-Za-z])|([-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;

// Splits SVG path data (the d attribute of a <path>) into absolute drawing commands.
// Relative commands become absolute, H and V become L, S and T get their reflected control point,
// and a command with repeated parameters becomes one command per set.
export function svgPathToObj(svgPath: string): PathCommand[] {
    let output: PathCommand[] = [];

    let current = { x: 0, y: 0 };
    let subpathStart = { x: 0, y: 0 };
    let lastCubicControl: { x: number, y: number } | null = null;
    let lastQuadraticControl: { x: number, y: number } | null = null;

    for (let group of tokenize(svgPath)) {
        let command = group.command.toUpperCase();
        let relative = group.command !== command;
        let count = parameterCount[command];

        if (count === undefined) {
            console.error(`Unknown SVG path command "${group.command}", skipped`);
            continue;
        }
        if (count === 0) {
            if (group.numbers.length > 0)
                throw `Invalid SVG, numbers after ${group.command}`;
            output.push({ action: "Z", data: [subpathStart.x, subpathStart.y] });
            current = { ...subpathStart };
            lastCubicControl = lastQuadraticControl = null;
            continue;
        }
        if (group.numbers.length === 0 || group.numbers.length % count !== 0)
            throw `Invalid SVG, ${group.command} takes ${count} numbers per segment, got ${group.numbers.length}`;

        for (let set = 0; set < group.numbers.length; set += count) {
            let n = group.numbers.slice(set, set + count);
            let origin = relative ? { ...current } : { x: 0, y: 0 };
            let at = (i: number) => ({ x: origin.x + n[i], y: origin.y + n[i + 1] });
            let nextCubicControl: { x: number, y: number } | null = null;
            let nextQuadraticControl: { x: number, y: number } | null = null;

            // Numbers after the first pair of an M are line segments.
            let effective = command === "M" && set > 0 ? "L" : command;

            switch (effective) {
                case "M":
                    current = at(0);
                    subpathStart = { ...current };
                    output.push({ action: "M", data: [current.x, current.y] });
                    break;
                case "L":
                    current = at(0);
                    output.push({ action: "L", data: [current.x, current.y] });
                    break;
                case "H":
                    current = { x: origin.x + n[0], y: current.y };
                    output.push({ action: "L", data: [current.x, current.y] });
                    break;
                case "V":
                    current = { x: current.x, y: origin.y + n[0] };
                    output.push({ action: "L", data: [current.x, current.y] });
                    break;
                case "C":
                case "S": {
                    let control1 = effective === "C" ? at(0) : reflect(lastCubicControl, current);
                    let control2 = at(effective === "C" ? 2 : 0);
                    let end = at(effective === "C" ? 4 : 2);
                    output.push({ action: "C", data: [control1.x, control1.y, control2.x, control2.y, end.x, end.y] });
                    nextCubicControl = control2;
                    current = end;
                    break;
                }
                case "Q":
                case "T": {
                    let control: { x: number, y: number } = effective === "Q" ? at(0) : reflect(lastQuadraticControl, current);
                    let end = at(effective === "Q" ? 2 : 0);
                    output.push({ action: "Q", data: [control.x, control.y, end.x, end.y] });
                    nextQuadraticControl = control;
                    current = end;
                    break;
                }
                case "A":
                    // Arcs are not drawn: the path continues from the arc's end point.
                    console.error(`SVG arc "${group.command}" is not supported, left as a gap`);
                    current = at(5);
                    output.push({ action: "M", data: [current.x, current.y] });
                    break;
            }

            lastCubicControl = nextCubicControl;
            lastQuadraticControl = nextQuadraticControl;
        }
    }
    return output;
}

// The control point mirrored through the current point, or the current point when the previous segment was of another kind.
function reflect(control: { x: number, y: number } | null, around: { x: number, y: number }) {
    if (control === null)
        return { ...around };
    return { x: 2 * around.x - control.x, y: 2 * around.y - control.y };
}

function tokenize(svgPath: string): { command: string, numbers: number[] }[] {
    let groups: { command: string, numbers: number[] }[] = [];
    let match: RegExpExecArray | null;
    tokenPattern.lastIndex = 0;

    while ((match = tokenPattern.exec(svgPath)) !== null) {
        if (match[1] !== undefined)
            groups.push({ command: match[1], numbers: [] });
        else if (groups.length === 0)
            throw "Invalid SVG, path data must start with a command";
        else
            groups[groups.length - 1].numbers.push(Number(match[2]));
    }
    return groups;
}
