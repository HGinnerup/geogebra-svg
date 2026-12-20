import { test } from "node:test";
import * as assert from "node:assert/strict";
import { svgPathToObj } from "../svgPathToObj";

// Parses the path and returns its commands as "ACTION n n n" strings, which read well in a failed assertion.
function parse(path: string): string[] {
    return svgPathToObj(path).map(command => [command.action, ...command.data].join(" "));
}

// Runs fn and returns what it wrote to console.error.
function errorsOf(fn: () => void): string[] {
    let errors: string[] = [];
    let original = console.error;
    console.error = (...args: unknown[]) => { errors.push(args.join(" ")); };
    try { fn(); } finally { console.error = original; }
    return errors;
}

test("M moves, absolute and relative", () => {
    assert.deepEqual(parse("M10 20"), ["M 10 20"]);
    assert.deepEqual(parse("m10 20"), ["M 10 20"]);
    assert.deepEqual(parse("M1 1 m2 3"), ["M 1 1", "M 3 4"]);
});

test("M with more pairs draws lines, absolute and relative", () => {
    assert.deepEqual(parse("M0 0 1 1 2 3"), ["M 0 0", "L 1 1", "L 2 3"]);
    assert.deepEqual(parse("m1 1 2 2 1 0"), ["M 1 1", "L 3 3", "L 4 3"]);
});

test("L draws a line, absolute and relative, with repeated pairs", () => {
    assert.deepEqual(parse("M1 2 L3 4"), ["M 1 2", "L 3 4"]);
    assert.deepEqual(parse("M1 2 l3 4"), ["M 1 2", "L 4 6"]);
    assert.deepEqual(parse("M0 0 l1 1 1 1"), ["M 0 0", "L 1 1", "L 2 2"]);
});

test("H and V become lines, absolute and relative", () => {
    assert.deepEqual(parse("M1 2 H5"), ["M 1 2", "L 5 2"]);
    assert.deepEqual(parse("M1 2 h5"), ["M 1 2", "L 6 2"]);
    assert.deepEqual(parse("M1 2 V7"), ["M 1 2", "L 1 7"]);
    assert.deepEqual(parse("M1 2 v7"), ["M 1 2", "L 1 9"]);
    assert.deepEqual(parse("M0 0 h1 2 v3"), ["M 0 0", "L 1 0", "L 3 0", "L 3 3"]);
});

test("C draws a cubic curve, absolute and relative, one per set of six numbers", () => {
    assert.deepEqual(parse("M0 0 C1 2 3 4 5 6"), ["M 0 0", "C 1 2 3 4 5 6"]);
    assert.deepEqual(parse("M1 1 c1 2 3 4 5 6"), ["M 1 1", "C 2 3 4 5 6 7"]);
    assert.deepEqual(parse("M0 0 c1 1 2 2 3 3 1 1 2 2 3 3"), ["M 0 0", "C 1 1 2 2 3 3", "C 4 4 5 5 6 6"]);
});

test("S mirrors the previous cubic control point, absolute and relative", () => {
    assert.deepEqual(parse("M0 0 C1 2 3 4 5 6 S9 10 11 12"), ["M 0 0", "C 1 2 3 4 5 6", "C 7 8 9 10 11 12"]);
    assert.deepEqual(parse("M0 0 C1 2 3 4 5 6 s4 4 6 6"), ["M 0 0", "C 1 2 3 4 5 6", "C 7 8 9 10 11 12"]);
});

test("S after a segment that is not a cubic curve starts at the current point", () => {
    assert.deepEqual(parse("M1 1 S2 2 3 3"), ["M 1 1", "C 1 1 2 2 3 3"]);
    assert.deepEqual(parse("M0 0 Q1 1 2 2 S3 3 4 4"), ["M 0 0", "Q 1 1 2 2", "C 2 2 3 3 4 4"]);
});

test("Q draws a quadratic curve, absolute and relative", () => {
    assert.deepEqual(parse("M0 0 Q1 2 3 4"), ["M 0 0", "Q 1 2 3 4"]);
    assert.deepEqual(parse("M1 1 q1 2 3 4"), ["M 1 1", "Q 2 3 4 5"]);
});

test("T mirrors the previous quadratic control point, absolute and relative", () => {
    assert.deepEqual(parse("M0 0 Q1 2 3 4 T7 8"), ["M 0 0", "Q 1 2 3 4", "Q 5 6 7 8"]);
    assert.deepEqual(parse("M0 0 Q1 2 3 4 t4 4"), ["M 0 0", "Q 1 2 3 4", "Q 5 6 7 8"]);
    assert.deepEqual(parse("M1 1 T2 2"), ["M 1 1", "Q 1 1 2 2"]);
});

test("Z closes to the start of the subpath, and relative commands go on from there", () => {
    assert.deepEqual(parse("M1 1 L5 1 Z"), ["M 1 1", "L 5 1", "Z 1 1"]);
    assert.deepEqual(parse("m1 1 l4 0 z l0 3"), ["M 1 1", "L 5 1", "Z 1 1", "L 1 4"]);
    assert.deepEqual(parse("M0 0 L1 0 Z M5 5 l1 0 z"), ["M 0 0", "L 1 0", "Z 0 0", "M 5 5", "L 6 5", "Z 5 5"]);
});

test("negative numbers keep their sign", () => {
    assert.deepEqual(parse("M-10 -20 L-30,40"), ["M -10 -20", "L -30 40"]);
    assert.deepEqual(parse("M10 20 l-5-5"), ["M 10 20", "L 5 15"]);
});

test("numbers without separators are split where SVG splits them", () => {
    assert.deepEqual(parse("M1-2.5.5-1"), ["M 1 -2.5", "L 0.5 -1"]);
    assert.deepEqual(parse("M.5.5"), ["M 0.5 0.5"]);
    assert.deepEqual(parse("M1e1-2E-1"), ["M 10 -0.2"]);
    assert.deepEqual(parse("M+1,+2"), ["M 1 2"]);
});

test("an unknown command is reported and skipped, and the rest is drawn", () => {
    let result: string[] = [];
    let errors = errorsOf(() => { result = parse("M0 0 X5 L1 1"); });
    assert.deepEqual(result, ["M 0 0", "L 1 1"]);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /Unknown SVG path command "X"/);
});

test("an arc is not drawn: it leaves a gap to its end point and says so", () => {
    let result: string[] = [];
    let errors = errorsOf(() => { result = parse("M0 0 A5 5 0 0 1 10 0 l0 5"); });
    assert.deepEqual(result, ["M 0 0", "M 10 0", "L 10 5"]);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /arc "A" is not supported/);

    errors = errorsOf(() => { result = parse("M1 1 a5 5 0 0 1 10 0"); });
    assert.deepEqual(result, ["M 1 1", "M 11 1"]);
    assert.equal(errors.length, 1);
});

test("malformed path data is refused with a clear message", () => {
    assert.throws(() => parse("10 10"), /must start with a command/);
    assert.throws(() => parse("M0 0 C1 1"), /C takes 6 numbers per segment, got 2/);
    assert.throws(() => parse("M0 0 L"), /L takes 2 numbers per segment, got 0/);
    assert.throws(() => parse("M0 0 Z5"), /numbers after Z/);
});
