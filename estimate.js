import { rates as r } from "./config.js";
export function validate(w) {
  const valid = (v, min = 0) =>
    Number.isSafeInteger(v) && v >= min && v <= 10000000;
  if (
    !w ||
    !valid(w.users, 1) ||
    ![w.storage, w.out].every(
      (v) => Number.isFinite(v) && v >= 0 && v <= 10000000,
    )
  )
    throw Error(
      "Enter a whole user count from 1 to 10,000,000 and 0 to 10,000,000 GB per field.",
    );
  if (
    !Array.isArray(w.traffic) ||
    w.traffic.length !== 24 ||
    !w.traffic.every((v) => valid(v))
  )
    throw Error("Enter 24 whole traffic values from 0 to 10 million.");
  if (
    !["Small", "Medium", "Large"].includes(w.size) ||
    typeof w.os !== "boolean" ||
    typeof w.campus !== "boolean" ||
    typeof w.standard !== "boolean"
  )
    throw Error("Choose a VM size and answer all three questions.");
  if (typeof w.name !== "string" || !w.name.trim() || w.name.length > 60)
    throw Error("Use a scenario name of 1–60 characters.");
}
function simulate(traffic, unit) {
  const needed = traffic.map((x) =>
    Math.max(r.minimum, Math.ceil(x / (unit.capacity * r.target))),
  );
  // Start the day pre-warmed. Scale down immediately and queue increases.
  const active = [];
  for (let h = 0; h < 24; h++) {
    if (h === 0) {
      active.push(needed[0]);
      continue;
    }
    const ready = needed[Math.max(0, h - r.delay)];
    active.push(Math.min(needed[h], Math.max(active[h - 1], ready)));
  }
  const peak = Math.max(...needed),
    fixed = peak * 24,
    used = active.reduce((a, b) => a + b, 0);
  const breaches = traffic.flatMap((x, h) =>
    x > active[h] * unit.capacity ? [h] : [],
  );
  return {
    needed,
    active,
    peak,
    breaches,
    waste: (100 * (fixed - needed.reduce((a, b) => a + b, 0))) / fixed,
    saved: (fixed - used) * unit.hourly * r.days,
    cost: used * unit.hourly * r.days,
  };
}
export function estimate(w) {
  validate(w);
  const vm = simulate(w.traffic, r[w.size]),
    platform = simulate(w.traffic, r.PaaS);
  const servers = simulate(w.traffic, r.Large).peak;
  const storage = w.storage * r.storage,
    transfer = w.out * r.transfer;
  const money = (x) => Math.round(x * 100) / 100;
  function row(label, compute) {
    return {
      label,
      compute: money(compute),
      storage: money(storage),
      transfer: money(transfer),
      total: money(compute + storage + transfer),
    };
  }
  const options = [
    row("On-demand IaaS", vm.cost),
    row(
      "Reserved IaaS",
      vm.peak * r[w.size].hourly * 24 * r.days * (1 - r.discount),
    ),
    row("PaaS", platform.cost),
    row("SaaS", w.users * r.subscription),
    row("On-premise", servers * (r.server / r.months + r.upkeep)),
  ];
  const service = w.os ? "IaaS" : w.standard ? "SaaS" : "PaaS";
  const deployment = w.campus ? "Private" : "Public";
  const reason =
    (w.os
      ? "You need direct OS access."
      : w.standard
        ? "A ready-made application fits your needs."
        : "You can deploy custom code without managing the OS.") +
    " " +
    (w.campus
      ? "Keep the data on campus in a private environment."
      : "There is no campus-only data restriction.");
  return { service, deployment, reason, options, vm, platform, servers };
}
