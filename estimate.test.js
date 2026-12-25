import test from "node:test";
import assert from "node:assert/strict";
import { estimate } from "./estimate.js";
const base = {
  name: "Test",
  users: 10,
  storage: 10,
  out: 4,
  size: "Small",
  os: false,
  campus: false,
  standard: false,
  traffic: Array(24).fill(0),
};
test("Idle day still bills one instance", () => {
  const result = estimate(base);
  assert.deepEqual(
    result.options.map((x) => x.total),
    [2920, 1768, 4360, 1540, 9706.67],
  );
  assert.equal(result.vm.saved, 0);
});
test("70% target and one-hour delay", () => {
  const traffic = [70, 201, 201, 71, ...Array(20).fill(0)];
  const { vm } = estimate({ ...base, traffic });
  assert.deepEqual(vm.needed.slice(0, 5), [1, 3, 3, 2, 1]);
  assert.deepEqual(vm.active.slice(0, 5), [1, 1, 3, 2, 1]);
  assert.deepEqual(vm.breaches, [1]);
  assert.equal(vm.saved, (72 - 27) * 4 * 30);
});
test("Reject invalid inputs", () => {
  for (const patch of [
    { users: 0 },
    { traffic: [1] },
    { out: -1 },
    { size: "Tiny" },
    { traffic: Array(24).fill(-1) },
  ])
    assert.throws(() => estimate({ ...base, ...patch }));
});
test("OS control takes priority", () => {
  assert.equal(estimate({ ...base, standard: true }).service, "SaaS");
  const x = estimate({ ...base, os: true, standard: true, campus: true });
  assert.equal(x.service, "IaaS");
  assert.equal(x.deployment, "Private");
});
