import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function runScript(scriptPath) {
  return new Promise((resolve) => {
    const proc = spawn("node", [scriptPath], {
      cwd: __dirname,
      stdio: "inherit",
    });
    proc.on("exit", (code) => resolve(code || 0));
  });
}

async function main() {
  console.log("Starting AVERRA Backend on port 5000 (0.0.0.0)...");
  const backendProcess = spawn("node", ["server.js"], {
    cwd: path.join(__dirname, "Backend"),
    stdio: ["ignore", "pipe", "pipe"],
  });

  backendProcess.stdout.on("data", (data) => {
    process.stdout.write(`[Backend] ${data}`);
  });

  backendProcess.stderr.on("data", (data) => {
    process.stderr.write(`[Backend ERR] ${data}`);
  });

  let serverReady = false;
  for (let i = 0; i < 30; i++) {
    await sleep(1000);
    try {
      const res = await fetch("http://localhost:5000/api/v1/health");
      if (res.status === 200) {
        serverReady = true;
        break;
      }
    } catch {
      // waiting
    }
  }

  if (!serverReady) {
    console.error("Backend failed to become ready in 30 seconds.");
    backendProcess.kill();
    process.exit(1);
  }

  console.log("\nBackend ready! Running Mobile Auth Test Suite...\n");
  const authCode = await runScript("test_mobile_auth_suite.mjs");

  console.log("\nRunning E2E Verification Suite...\n");
  const e2eCode = await runScript("test_averra_e2e.mjs");

  backendProcess.kill();

  if (authCode !== 0 || e2eCode !== 0) {
    console.error(`\n❌ Tests completed with failures: Auth=${authCode}, E2E=${e2eCode}`);
    process.exit(1);
  } else {
    console.log("\n🎉 ALL TEST SUITES PASSED CLEANLY!");
    process.exit(0);
  }
}

main().catch((err) => {
  console.error("Runner error:", err);
  process.exit(1);
});
