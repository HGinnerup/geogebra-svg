import { test } from "node:test";
import * as assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as path from "node:path";

// The tests run from build/test/, next to the built tool.
const mainScript = path.join(__dirname, "..", "main.js");
const fixtures = path.join(__dirname, "..", "..", "typescript", "test", "fixtures");

// Runs the tool as a user would, with the path data as its argument.
function run(...args: string[]) {
    let result = spawnSync(process.execPath, [mainScript, ...args], { encoding: "utf8" });
    return { lines: result.stdout.trim().split("\n"), stderr: result.stderr, status: result.status };
}

// The GeoGebra commands, without the ggbApplet.evalCommand("…"); wrapper.
function commands(lines: string[]) {
    return lines.map(line => line.replace(/^ggbApplet\.evalCommand\("(.*)"\);$/, "$1"));
}

test("every output line is a GeoGebra JavaScript call", () => {
    for (let line of run("M0 0 L1 1 Q2 2 3 3 Z").lines)
        assert.match(line, /^ggbApplet\.evalCommand\(".*"\);$/);
});

test("lines and Z become points and segments, with negative numbers and only y flipped", () => {
    assert.deepEqual(commands(run("M-10-20L30,40Z").lines), [
        "trav = Slider(0, 1, 0.01)",
        "P0 = ((-10), (20))",
        "P1 = ((30), (-40))",
        "seg0 = Segment(P0, P1);",
        "seg1 = Segment(P1, P0);",
    ]);
});

test("Z right after a curve that ends at the start adds no segment", () => {
    let output = commands(run("M0 0 C0 10 10 10 10 0 S0 -10 0 0 Z").lines);
    assert.equal(output.filter(c => c.includes("Segment(")).length, 0);
    assert.equal(output.filter(c => c.includes("Locus(")).length, 2);
});

test("a quadratic curve is built from three control points and drawn as a locus", () => {
    let output = commands(run("M0,0Q10,20 20,0").lines);
    assert.deepEqual(output.slice(0, 4), ["trav = Slider(0, 1, 0.01)", "P0 = ((0), (0))", "P1 = ((10), (-20))", "P2 = ((20), (0))"]);
    assert.match(output[4], /^P3 = \(.*x\(P2\).*x\(P1\).*x\(P0\).*trav/);
    assert.equal(output[5], "Bezier0 = Locus(P3, trav)");
});

test("relative and absolute forms of the same path give the same output", () => {
    assert.deepEqual(run("m1 1 c1 2 3 4 5 6 s4 4 6 6 q1 1 2 2 t2 2 h3 v-3 l-1 -1 z").lines,
                     run("M1 1 C2 3 4 5 6 7 S10 11 12 13 Q13 14 14 15 T16 17 H19 V14 L18 13 Z").lines);
});

test("an arc leaves a gap and a warning, and the path goes on from its end", () => {
    let result = run("M0 0 A5 5 0 0 1 10 0 L10 10");
    assert.match(result.stderr, /arc "A" is not supported/);
    assert.deepEqual(commands(result.lines), [
        "trav = Slider(0, 1, 0.01)",
        "P0 = ((0), (0))",
        "P1 = ((10), (0))",
        "P2 = ((10), (-10))",
        "seg0 = Segment(P1, P2);",
    ]);
});

test("malformed path data stops the tool with a clear message", () => {
    let result = run("M0 0 C1 1");
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /C takes 6 numbers per segment, got 2/);
});

// The sample path, drawn by the code before this change (with only the sample's broken curve fixed),
// is in fixtures/sample-before.txt. That code negated x as well as y, which mirrored the drawing;
// with x negated back, every command must be the same.
test("the sample path draws the same shape as before, no longer mirrored", () => {
    let before = readFileSync(path.join(fixtures, "sample-before.txt"), "utf8").trim().split("\n")
        .map(line => line.replace(/^(.*"P\d+ = \(\()(-?)([\d.]+)(\), .*)$/,
            (_all, head, sign, x, tail) => head + (sign ? "" : "-") + x + tail));
    assert.deepEqual(run().lines, before);
});

test("the sample written with relative commands draws the same as the absolute sample", () => {
    let relativeSample = "m195.8 17.933c23.3 0 42.2 98.3 42.2 219.7h34c0-130.7-34.3-236.5-76.3-236.5-24 0-45.2 31.7-59.2 81.5-14-49.8-35.2-81.5-59-81.5-42 0-76.2 105.7-76.2 236.4h34c0-121.4 18.7-219.6 42-219.6s42.2 90.8 42.2 202.8h33.8c0-112 19-202.8 42.3-202.8";
    assert.deepEqual(run(relativeSample).lines, run().lines);
});
