import express from "express";
import { MongoClient } from "mongodb";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { estimate, validate } from "./estimate.js";
import { existsSync } from "node:fs";

// Load environment variables
process.chdir(import.meta.dirname);

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const app = express();
const uri = process.env.MONGO_URI?.trim();

let save, find;

// MongoDB Atlas connection
if (uri) {
  let client, scenarios;

  try {
    client = new MongoClient(uri, {
      family: 4,
      serverSelectionTimeoutMS: 30000,
    });

    await client.connect();

    scenarios = client.db("cloudwise").collection("scenarios");

    // Verify database access
    await scenarios.findOne(
      { _id: "connection-check" },
      { projection: { _id: 1 } }
    );

    console.log("MongoDB connected successfully!");
    console.log("Database: cloudwise");
    console.log("Collection: scenarios");

  } catch (error) {
    const nodes = [...(error.reason?.servers?.values?.() ?? [])];

    const cause = nodes.find(
      (node) => node.error
    )?.error ?? error;

    console.error("MongoDB connection failed!");
    console.error("Error type:", error.name);
    console.error("Error code:", cause.code ?? "");
    console.error("Network code:", cause.cause?.code ?? "");

    if (
      cause.code === 18 ||
      /auth.*fail|bad auth/i.test(cause.message)
    ) {
      console.error(
        "Check database username, password and authSource."
      );
    } else if (cause.code === 13) {
      console.error(
        "Check database user permissions."
      );
    } else if (error.name === "MongoParseError") {
      console.error(
        "Check the format of MONGO_URI in .env."
      );
    } else {
      console.error(
        "Check cluster address, IP access list, DNS and network."
      );
    }

    await client?.close().catch(() => {});
    process.exit(1);
  }

  // Save scenario in MongoDB
  save = (_id, input) =>
    scenarios.insertOne({ _id, input });

  // Retrieve scenario from MongoDB
  find = async (_id) =>
    (await scenarios.findOne({ _id }))?.input;

} else {

  // Local database fallback
  if (
    process.env.RENDER ||
    process.env.NODE_ENV === "production"
  ) {
    throw Error("Set MONGO_URI before deployment.");
  }

  console.warn("MONGO_URI missing. Using Local SQLite.");

  const { DatabaseSync } = await import("node:sqlite");

  const db = new DatabaseSync("local.sqlite");

  db.exec(
    "CREATE TABLE IF NOT EXISTS scenarios(id TEXT PRIMARY KEY, input TEXT)"
  );

  save = (id, input) =>
    db.prepare(
      "INSERT INTO scenarios VALUES (?,?)"
    ).run(id, JSON.stringify(input));

  find = (id) =>
    JSON.parse(
      db.prepare(
        "SELECT input FROM scenarios WHERE id=?"
      ).get(id)?.input || "null"
    );
}

// Middleware
app.use(express.json({ limit: "8kb" }));

// Health endpoint
app.get("/health", (req, res) => {
  res.json({
    roll_no: "2500321540177",
    problem: 2,
    commit: (
      process.env.RENDER_GIT_COMMIT ||
      process.env.COMMIT_SHA ||
      "local"
    ).slice(0, 7),
    database: uri ? "MongoDB" : "Local SQLite",
  });
});

// Estimate cost and save scenarios
app.post(
  ["/api/estimate", "/api/scenarios"],
  async (req, res) => {

    try {
      validate(req.body);
    } catch (error) {
      return res.status(400).json({
        error: error.message,
      });
    }

    if (req.path === "/api/estimate") {
      return res.json(estimate(req.body));
    }

    const id = randomUUID();

    await save(id, req.body);

    res.status(201).json({
      id,
      url: "/scenario/" + id,
    });
  }
);

// Retrieve saved scenario
app.get("/api/scenarios/:id", async (req, res) => {

  const input = await find(req.params.id);

  if (!input) {
    return res.status(404).json({
      error: "Scenario not found. Check your link.",
    });
  }

  res.json({
    input,
    result: estimate(input),
  });
});

// Serve frontend
app.use(express.static("dist"));

app.get("/scenario/:id", (req, res) => {
  res.sendFile(resolve("dist/index.html"));
});

// Error handling
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    error: err.status
      ? "Check your JSON and request size."
      : "Database unavailable. Try again.",
  });
});

// Start server
const port = Number(process.env.PORT || 5055);

app.listen(port, () => {
  console.log("CloudWise at http://localhost:" + port);
})
.on("error", (error) => {

  if (error.code === "EADDRINUSE") {
    console.error(
      "Port " + port + " is already in use."
    );
  } else {
    console.error(
      "Server startup failed:", error.code
    );
  }

  process.exit(1);
});