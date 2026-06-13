/**
 * Starts an embedded PostgreSQL server for local development.
 * No Docker required. Uses the embedded-postgres npm package.
 *
 * Usage:  node scripts/start-postgres.mjs
 * Ctrl+C to stop.
 */

import EmbeddedPostgres from "embedded-postgres";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// IMPORTANT: Must be on internal APFS disk — not on external T5 drive
// The T5 drive creates macOS ._* metadata files that break postgres init
const dataDir = path.join(
  process.env.HOME,
  "Library",
  "Application Support",
  "masterroom-members",
  "postgres-data"
);

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "postgres",
  password: "postgres",
  port: 5432,
  persistent: true, // keep data between restarts
});

async function main() {
  console.log("🐘 Starting embedded PostgreSQL on port 5432...");
  console.log("   Data dir:", dataDir);

  try {
    await pg.initialise();
    await pg.start();

    // Create the database if it doesn't exist
    const client = pg.getPgClient();
    await client.connect();
    try {
      await client.query(`CREATE DATABASE masterroom`);
      console.log("✅ Database 'masterroom' created.");
    } catch (e) {
      if (e.code === "42P04") {
        console.log("ℹ️  Database 'masterroom' already exists.");
      } else {
        throw e;
      }
    } finally {
      await client.end();
    }

    console.log("✅ PostgreSQL is ready at postgresql://postgres:postgres@localhost:5432/masterroom");
    console.log("   Press Ctrl+C to stop.\n");
  } catch (err) {
    console.error("❌ Failed to start PostgreSQL:", err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("\n🛑 Stopping PostgreSQL...");
  try {
    await pg.stop();
    console.log("✅ PostgreSQL stopped.");
  } catch (e) {
    console.error("Error stopping:", e);
  }
  process.exit(0);
});

process.on("SIGTERM", async () => {
  await pg.stop();
  process.exit(0);
});

main();
