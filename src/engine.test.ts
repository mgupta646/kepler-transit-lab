import test from "node:test";
import assert from "node:assert/strict";
import { metrics } from "./engine";
const rows = [0.9, 0.7, 0.4].map((p, i) => ({
  name: String(i),
  y: +(i !== 1),
  p,
  period: 5,
  depth: 800,
}));
test("inclusive threshold counts false positives", () => {
  const m = metrics(rows, 0.7);
  assert.equal(m.precision, 0.5);
  assert.equal(m.recall, 0.5);
});
test("empty queue is finite", () =>
  assert.equal(metrics(rows, 1).precision, 0));
test("full selection matches prevalence", () =>
  assert.equal(metrics(rows, 0).precision, 2 / 3));
