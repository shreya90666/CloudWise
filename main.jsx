import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-500.css";
import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import Chart from "chart.js/auto";
import {
  Moon,
  Sun,
  RotateCcw,
  Bookmark,
  Printer,
  SlidersHorizontal,
  ArrowUpRight,
  Check,
  Copy,
} from "lucide-react";
import { estimate } from "./estimate";
import { rates as r } from "./config";
import "./style.css";
const profiles = {
  "College ERP": [
    12, 9, 6, 5, 7, 10, 25, 65, 175, 310, 345, 240, 165, 210, 290, 215, 170,
    130, 85, 95, 75, 58, 40, 18,
  ],
  "Food delivery": [
    40, 30, 22, 15, 10, 22, 45, 80, 110, 70, 90, 170, 390, 450, 280, 95, 60,
    110, 180, 350, 490, 360, 220, 80,
  ],
  "Steady load": Array(24).fill(100),
};
const initial = {
  name: "College ERP",
  traffic: profiles["College ERP"],
  users: 500,
  storage: 100,
  out: 50,
  os: false,
  campus: false,
  standard: false,
  size: "Small",
};
const money = (n) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
const hours = initial.traffic.map((_, i) => String(i).padStart(2, "0") + ":00");
const url = (id) => location.origin + "/scenario/" + id;
async function request(path, data) {
  const response = await fetch(
    "/api/scenarios" + path,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        }
      : {},
  );
  const body = await response.json();
  if (!response.ok) throw Error(body.error);
  return body;
}
function Graph({ labels, lines }) {
  const ref = useRef();
  useEffect(() => {
    const dark = document.documentElement.dataset.theme === "dark";
    const ink = dark ? "#deccbf" : "#604e43";
    const colors = dark
      ? ["#eeab78", "#83c8bd", "#adb3cf"]
      : ["#a8582e", "#237567", "#636887"];
    const chart = new Chart(ref.current, {
      type: "line",
      data: {
        labels,
        datasets: lines.map(([label, data], i) => ({
          label,
          data,
          borderColor: colors[i],
          backgroundColor: colors[i] + "18",
          fill: i === 0,
          pointRadius: 1.5,
          borderWidth: 2,
          borderDash: i === 2 ? [6, 5] : [],
        })),
      },
      options: {
        animation: false,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: ink,
              usePointStyle: true,
              boxHeight: 6,
              padding: 18,
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: { color: ink + "25" },
            ticks: { color: ink, precision: 0 },
          },
          x: {
            grid: { display: false },
            ticks: { color: ink, maxTicksLimit: 8 },
          },
        },
      },
    });
    return () => chart.destroy();
  }, [lines]);
  return (
    <div className="graph">
      <canvas ref={ref} />
    </div>
  );
}
function Report({ w, a }) {
  const [bars, setBars] = useState(false);
  const v = a.vm,
    cheapest = a.options.reduce((x, y) => (x.total <= y.total ? x : y));
  const months = Array.from({ length: r.months }, (_, i) => i + 1);
  const cloud = months.map((m) => m * a.options[0].total);
  const own = months.map(
    (m) =>
      a.servers * r.server +
      m * (a.servers * r.upkeep + a.options[4].storage + a.options[4].transfer),
  );
  const plan =
    a.options.find((o) => o.label === a.service) ||
    (a.options[0].total <= a.options[1].total ? a.options[0] : a.options[1]);
  const crossing = months.find((m) => own[m - 1] < cloud[m - 1]);
  return (
    <section>
      <div className="hero" aria-live="polite">
        <div>
          <small>Recommended plan</small>
          <h1>
            {money(plan.total)} <em>/ month</em>
          </h1>
          <b>
            {plan.label} <span>·</span> {a.deployment} cloud
          </b>
        </div>
        <svg className="rack" viewBox="-58 -12 296 159" aria-hidden="true">
          <defs>
            <linearGradient id="lid">
              <stop stopColor="#f2c7a1" />
              <stop offset=".48" stopColor="#d19161" />
              <stop offset="1" stopColor="#b76e41" />
            </linearGradient>
          </defs>
          <g stroke="#e7b995" strokeWidth=".55" opacity=".52" fill="none">
            <path d="M22 60 -13 44 -13 26 -50 9 M22 83 -48 115 M158 60 232 26 M158 83 198 101 198 121 229 135 M90 122 90 148 M-40 79 0 97 0 120 29 134 M159 35 196 18 196 0" />
            {[
              [0, 97],
              [-13, 26],
              [198, 101],
              [196, 18],
              [198, 121],
            ].map(([x, y]) => (
              <circle key={y} cx={x} cy={y} r="2.8" fill="#ebbe97" />
            ))}
          </g>
          {[2, 1, 0].map((n) => (
            <g
              key={n}
              transform={"translate(0 " + n * 23 + ")"}
              stroke={n === 0 ? "#f3c298" : "#b38a70"}
              strokeWidth=".9"
              strokeLinejoin="round"
            >
              <path
                d="M22 36 90 5 158 36 90 67Z"
                fill={n === 0 ? "url(#lid)" : "#674937"}
              />
              <path
                d="M22 36v15l68 31V67Z"
                fill={n === 0 ? "#aa623b" : "#513829"}
              />
              <path
                d="M158 36v15L90 82V67Z"
                fill={n === 0 ? "#744329" : "#35241c"}
              />
              <path d="M30 47l28 13" stroke="#151716" strokeWidth="3" />
              {[0, 1, 2].map((k) => (
                <circle
                  key={k}
                  cx={141 + k * 5}
                  cy={52 - k * 2.3}
                  r="1.4"
                  fill="#f7cca4"
                  stroke="none"
                />
              ))}
              {n === 0 && (
                <path
                  d="M42 36 90 14 138 36 90 58Z M53 36 90 19 127 36 90 53Z"
                  fill="none"
                  stroke="#ffe2c2"
                />
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className="reason">{a.reason}</div>
      <article className="cost">
        <h2>Monthly costs</h2>
        <div className="switch">
          <button aria-pressed={!bars} onClick={() => setBars(false)}>
            Table
          </button>
          <button aria-pressed={bars} onClick={() => setBars(true)}>
            Chart
          </button>
        </div>
        {bars && (
          <div className="ranking">
            {[...a.options]
              .sort((x, y) => x.total - y.total)
              .map((o) => (
                <div key={o.label}>
                  <b>{o.label}</b>
                  <div>
                    <i
                      style={{
                        width:
                          (100 * o.total) /
                            Math.max(1, ...a.options.map((x) => x.total)) +
                          "%",
                        background:
                          o === plan ? "var(--accent)" : "var(--neutral)",
                      }}
                    />
                  </div>
                  <span>{money(o.total)}</span>
                </div>
              ))}
          </div>
        )}
        <div className="scroll" hidden={bars}>
          <table>
            <thead>
              <tr>
                {["Option", "Compute", "Storage", "Transfer", "Total"].map(
                  (t) => (
                    <th key={t}>{t}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {a.options.map((o) => (
                <tr key={o.label} className={o === plan ? "best" : ""}>
                  <td>
                    {o.label}
                    <div className="meter">
                      <i
                        style={{
                          width:
                            (100 * o.total) /
                              Math.max(1, ...a.options.map((x) => x.total)) +
                            "%",
                        }}
                      />
                    </div>
                  </td>
                  {["compute", "storage", "transfer", "total"].map((k) => (
                    <td key={k}>{money(o[k])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <b>{cheapest.label}</b>{" "}
          {plan.total > cheapest.total
            ? "costs " +
              money(plan.total - cheapest.total) +
              " less per month than the recommended plan."
            : "is the lowest monthly estimate."}
        </p>
      </article>
      <article>
        <h2>Scaling over 24 hours</h2>
        <p>
          Number of {w.size} VMs · {r.target * 100}% target utilisation
        </p>
        <div className="stats">
          {[
            [v.waste.toFixed(1) + "%", "Unused capacity"],
            [money(v.saved), "Saved / month"],
            [v.breaches.length, "SLA breach hours"],
          ].map(([x, y]) => (
            <div key={y}>
              <strong>{x}</strong>
              {y}
            </div>
          ))}
        </div>
        <Graph
          labels={hours}
          lines={[
            ["Needed", v.needed],
            ["Active", v.active],
            ["Fixed peak", hours.map(() => v.peak)],
          ]}
        />
        <p>
          Demand exceeded active capacity at{" "}
          {v.breaches.map((i) => hours[i]).join(", ") || "no hour"}. Savings
          include any hours with unmet demand.
        </p>
        <details>
          <summary>Hourly breakdown</summary>
          <table>
            <tbody>
              <tr>
                <th>Hour</th>
                <th>Req/s</th>
                <th>Needed</th>
                <th>Active</th>
              </tr>
              {hours.map((h, i) => (
                <tr key={h}>
                  <td>{h}</td>
                  <td>{w.traffic[i]}</td>
                  <td>{v.needed[i]}</td>
                  <td>{v.active[i]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </article>
      <article>
        <h2>When does owning a server pay off?</h2>
        <p>
          {crossing
            ? "On-premise becomes cheaper in month " + crossing + "."
            : "On-premise stays at or above cloud cost for " +
              r.months +
              " months."}{" "}
          Includes upfront purchase and upkeep. Cumulative cost in ₹.
        </p>
        <Graph
          labels={months}
          lines={[
            ["On-demand IaaS", cloud],
            ["On-premise", own],
          ]}
        />
      </article>
    </section>
  );
}
function App() {
  const [dark, setDark] = useState(
    () => localStorage.getItem("cw-mode") === "dark",
  );
  React.useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("cw-mode", dark ? "dark" : "light");
  }, [dark]);

  const [w, set] = useState(initial),
    [tab, go] = useState("Estimator"),
    [msg, tell] = useState(""),
    [saved, remember] = useState(
      JSON.parse(localStorage.getItem("saved") || "[]"),
    ),
    [pair, pick] = useState([null, null]),
    [db, status] = useState(""),
    [link, share] = useState("");
  const update = (patch) => {
    if (location.pathname.startsWith("/scenario/"))
      history.replaceState(null, "", "/");
    set({ ...w, ...patch });
    share("");
    tell("");
  };
  const keep = (id, name) => {
    const items = [{ id, name }, ...saved.filter((x) => x.id !== id)];
    localStorage.setItem("saved", JSON.stringify(items));
    remember(items);
  };
  useEffect(() => {
    fetch("/health")
      .then((x) => x.json())
      .then((x) => status(x.database))
      .catch(() => status("Offline"));
    if (location.pathname.startsWith("/scenario/")) {
      const id = location.pathname.split("/")[2];
      request("/" + id)
        .then(({ input }) => {
          set(input);
          keep(id, input.name);
          share(url(id));
        })
        .catch((e) => tell(e.message));
    }
  }, []);
  async function save() {
    try {
      const { id } = await request("", w);
      keep(id, w.name);
      share(url(id));
      history.replaceState(null, "", "/scenario/" + id);
      tell("");
    } catch (e) {
      tell(e.message);
    }
  }
  async function compare(i, value) {
    try {
      let item = null;
      if (value) item = await request("/" + value.split("/").pop().trim());
      pick((old) => old.map((x, j) => (i === j ? item : x)));
      tell("");
    } catch (e) {
      tell(e.message);
    }
  }
  let a, error;
  try {
    a = estimate(w);
  } catch (e) {
    error = e.message;
  }
  return (
    <>
      <header>
        <nav>
          <b>
            <svg viewBox="0 0 36 32" aria-hidden="true" fill="currentColor">
              <path d="M0 28 10 5h7L7 28zm10 0L20 5h7L17 28zm10 0L30 5h6L26 28z" />
            </svg>
            CloudWise
          </b>
          {["Estimator", "Saved & compare", "How we decide"].map((t) => (
            <button
              key={t}
              className={tab === t ? "current" : ""}
              onClick={() => {
                go(t);
                tell("");
              }}
            >
              {t}
            </button>
          ))}
          <small>{db === "Local SQLite" ? "Local mode" : db}</small>
          <button className="mode" onClick={() => setDark(!dark)}>
            {dark ? <Sun /> : <Moon />}
            {dark ? "Light mode" : "Dark mode"}
          </button>
        </nav>
      </header>
      <main>
        {msg && <p role="alert">{msg}</p>}
        {tab === "Estimator" ? (
          <>
            <div className="top">
              <div>
                <h1>Cost estimator</h1>
                <p>ABES Cloud · 30-day forecast</p>
              </div>
              <button disabled={!a} onClick={() => window.print()}>
                <Printer /> Export PDF
              </button>
              <button className="primary" disabled={!a} onClick={save}>
                <Bookmark /> Save scenario
              </button>
            </div>
            {link && (
              <article className="link">
                <Check /> Saved{" "}
                <input
                  readOnly
                  value={link}
                  onFocus={(e) => e.target.select()}
                />
                <button
                  onClick={() =>
                    navigator.clipboard
                      .writeText(link)
                      .then(() => tell("Copied link"))
                      .catch(() => tell("Select the URL to copy it."))
                  }
                >
                  <Copy />
                  Copy
                </button>
                {db === "Local SQLite" && "Local only"}
              </article>
            )}
            <div className="grid" id="inputs">
              <aside>
                <article>
                  <h2>
                    <SlidersHorizontal /> Workload{" "}
                    <button className="reset" onClick={() => update(initial)}>
                      <RotateCcw />
                      Reset
                    </button>
                  </h2>
                  <label>
                    Scenario name
                    <input
                      value={w.name}
                      maxLength={60}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </label>
                  <label>
                    Traffic pattern
                    <select
                      value={
                        Object.keys(profiles).find((k) =>
                          profiles[k].every((x, i) => x === w.traffic[i]),
                        ) || ""
                      }
                      onChange={(e) =>
                        update({
                          traffic: profiles[e.target.value],
                          name: e.target.value,
                        })
                      }
                    >
                      <option disabled value="">
                        Custom
                      </option>
                      {Object.keys(profiles).map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                    </select>
                  </label>
                  <div className="bars">
                    {w.traffic.map((v, i) => (
                      <i
                        key={i}
                        title={hours[i] + " · " + v + " req/s"}
                        style={{
                          height:
                            Math.max(4, (100 * v) / Math.max(1, ...w.traffic)) +
                            "%",
                        }}
                      />
                    ))}
                  </div>
                  <div className="scale">
                    <span>00h</span>
                    <span>Peak {Math.max(...w.traffic)} req/s</span>
                    <span>23h</span>
                  </div>
                  <details>
                    <summary>Edit hourly traffic</summary>
                    <div className="fields">
                      {hours.map((h, i) => (
                        <label key={h}>
                          {h}
                          <input
                            type="number"
                            min="0"
                            value={w.traffic[i]}
                            onChange={(e) =>
                              update({
                                traffic: w.traffic.map((x, j) =>
                                  j === i
                                    ? e.target.value === ""
                                      ? ""
                                      : +e.target.value
                                    : x,
                                ),
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                  </details>
                  <div className="fields">
                    {[
                      ["users", "Users"],
                      ["storage", "Storage (GB)"],
                      ["out", "Data out (GB)"],
                    ].map(([k, t]) => (
                      <label key={k}>
                        {t}
                        <input
                          type="number"
                          min={k === "users" ? 1 : 0}
                          value={w[k]}
                          onChange={(e) =>
                            update({
                              [k]: e.target.value === "" ? "" : +e.target.value,
                            })
                          }
                        />
                      </label>
                    ))}
                    <label>
                      VM size
                      <select
                        value={w.size}
                        onChange={(e) => update({ size: e.target.value })}
                      >
                        {["Small", "Medium", "Large"].map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  {[
                    ["os", "Need OS-level control"],
                    ["campus", "Keep data on campus"],
                    ["standard", "A ready-made app is sufficient"],
                  ].map(([k, t]) => (
                    <label className="tick" key={k}>
                      <input
                        type="checkbox"
                        checked={w[k]}
                        onChange={(e) => update({ [k]: e.target.checked })}
                      />
                      {t}
                    </label>
                  ))}
                </article>
                <p>Prices use the simulated ABES rate card.</p>
              </aside>
              {a ? (
                <Report w={w} a={a} />
              ) : (
                <article role="alert">{error}</article>
              )}
            </div>
          </>
        ) : tab === "Saved & compare" ? (
          <>
            <h1>Saved scenarios</h1>
            <p>
              {db === "Local SQLite"
                ? "These links work on this computer while the local server is running."
                : "Anyone with a link can view that scenario."}
            </p>
            {saved.map((s) => (
              <article key={s.id}>
                <a href={url(s.id)}>
                  {s.name} · {s.id.slice(0, 6)} <ArrowUpRight />
                </a>
              </article>
            ))}
            <h2>Compare two scenarios</h2>
            <div className="fields">
              {pair.map((x, i) => (
                <article key={i}>
                  <label>
                    Scenario {i + 1}
                    <select
                      defaultValue=""
                      onChange={(e) => compare(i, e.target.value)}
                    >
                      <option value="">Select saved scenario</option>
                      {saved.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} · {s.id.slice(0, 6)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      compare(i, e.target.elements.link.value);
                    }}
                  >
                    <input
                      name="link"
                      placeholder="Or paste a scenario URL"
                      required
                    />
                    <button>Load link</button>
                  </form>
                  {x && (
                    <>
                      <h2>{x.input.name}</h2>
                      <p>
                        {x.input.users} users · {x.input.storage} GB stored ·{" "}
                        {x.input.out} GB out
                      </p>
                      <b>
                        {x.result.service} / {x.result.deployment}
                      </b>
                      {x.result.options.map((o) => (
                        <p key={o.label}>
                          {o.label} · {money(o.total)}
                        </p>
                      ))}
                      <p>{x.result.vm.breaches.length} breach hours</p>
                    </>
                  )}
                </article>
              ))}
            </div>
          </>
        ) : (
          <article>
            <h1>How we decide</h1>
            <h2>Service and deployment</h2>
            <p>
              OS control takes priority and selects IaaS. Otherwise a ready-made
              app selects SaaS. Custom code selects PaaS. Campus-only data
              selects private deployment. Otherwise we suggest public cloud. For
              private SaaS, verify that the application can run on campus.
            </p>
            <h2>Capacity and delay</h2>
            <p>
              Divide requests per second by capacity × {r.target}, round up and
              keep at least {r.minimum} instance. Midnight starts at the
              required count. Scale down immediately. Increases take {r.delay}{" "}
              hour to serve traffic. A breach means requests exceed active raw
              capacity. Waste is unused instance-hours relative to fixed peak
              provisioning.
            </p>
            <h2>Monthly costs</h2>
            <p>
              Repeat the day {r.days} times. Bill active instance-hours for
              on-demand and PaaS. Reserve peak VMs for the entire month at{" "}
              {r.discount * 100}% off. SaaS costs ₹{r.subscription} per user.
              Buy enough Large-equivalent servers for the peak at ₹{r.server}{" "}
              each over {r.months} months plus ₹{r.upkeep} upkeep per server
              monthly. All rows add ₹{r.storage}/GB stored and ₹{r.transfer}/GB
              transferred out.
            </p>
            {["Small", "Medium", "Large", "PaaS"].map((k) => (
              <p key={k}>
                {k} · ₹{r[k].hourly}/hour · {r[k].capacity} req/s
              </p>
            ))}
          </article>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
