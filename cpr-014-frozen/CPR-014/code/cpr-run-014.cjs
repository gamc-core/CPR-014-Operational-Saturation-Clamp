/****************************************************************************************
 * [GREEN] CPR-RUN-014 — FROZEN ARTIFACT
 * [GREEN] This file is sealed.
 * [GREEN] It does not execute. It testifies.
 ****************************************************************************************/

const FROZEN = true;

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const RUN_ID = "cpr-run-014";
const ROOT = process.cwd();
const DIR = path.join(ROOT, "logs", RUN_ID);

const logFile = path.join(DIR, "runtime.log");
const stateFile = path.join(DIR, "state.json");
const summaryFile = path.join(DIR, "summary.json");

/****************************************************************************************
 * [GREEN] FROZEN GUARD — HARD STOP
 * [GREEN] If FROZEN === true, NOTHING below executes.
 * [GREEN] No logs, no folders, no timers, no side effects.
 ****************************************************************************************/

if (FROZEN) {
  process.stdout.write(
    `[CPR] ${RUN_ID} — FROZEN ARTIFACT\n` +
    `No execution performed.\n` +
    `This file exists as an operational fossil.\n`
  );
  process.exit(0);
}

/****************************************************************************************
 * [GREEN] BELOW THIS LINE: OPERATIONAL CODE
 * [GREEN] This section NEVER RUNS while FROZEN === true
 * [GREEN] Editing this section breaks fossil status.
 ****************************************************************************************/

/* =========================
   CONFIG
========================= */
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true });

const cfg = JSON.parse(
  fs.readFileSync(path.join(__dirname, `budget-${RUN_ID}.json`), "utf-8")
);

/* =========================
   STATE
========================= */
let state = "DORMANT";
let pressures = [];

let failedCycles = 0;
let baselineAtFirstRecovery = null;

/* =========================
   UTILS
========================= */
function log(msg) {
  const line = msg + "\n";
  process.stdout.write(line);
  fs.appendFileSync(logFile, line);
}

/**
 * Memoria usada del sistema (MB)
 * Fuente estable: WMIC OS
 */
function getSystemUsedMemMb() {
  const out = execSync(
    "wmic OS get FreePhysicalMemory,TotalVisibleMemorySize /Value",
    { encoding: "utf-8" }
  );

  let free = 0;
  let total = 0;

  out.split("\n").forEach(line => {
    if (line.startsWith("FreePhysicalMemory=")) {
      free = Number(line.split("=")[1]);
    }
    if (line.startsWith("TotalVisibleMemorySize=")) {
      total = Number(line.split("=")[1]);
    }
  });

  const usedKb = total - free;
  return usedKb / 1024;
}

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

/* =========================
   LOOP
========================= */
function loop() {
  const iso = new Date().toISOString();

  const memMb = getSystemUsedMemMb();
  const pressure = memMb / cfg.memory_budget_mb;

  pressures.push(pressure);
  if (pressures.length > cfg.avg_window) pressures.shift();
  const avgPressure = avg(pressures);

  /* ===== CLAMPED ===== */
  if (state === "CLAMPED") {
    log(`[CPR] ${iso} CLAMPED p=${pressure.toFixed(2)} avg=${avgPressure.toFixed(2)}`);
    return;
  }

  /* ===== DORMANT ===== */
  if (state === "DORMANT" && avgPressure >= cfg.entry_threshold) {
    state = "ACTIVE";
    log(`[CPR] → ACTIVE`);
  }

  /* ===== ACTIVE ===== */
  if (state === "ACTIVE" && avgPressure <= cfg.exit_threshold) {
    state = "WITHDRAWN";
    log(`[CPR] → WITHDRAWN`);
  }

  /* ===== WITHDRAWN → RECOVERED ===== */
  if (state === "WITHDRAWN" && avgPressure <= cfg.recovery_threshold) {
    state = "RECOVERED";

    if (baselineAtFirstRecovery === null) {
      baselineAtFirstRecovery = avgPressure;
      failedCycles = 0;
    } else {
      const improvement =
        (baselineAtFirstRecovery - avgPressure) /
        baselineAtFirstRecovery;

      if (improvement < cfg.baseline_improvement_ratio) {
        failedCycles += 1;
      } else {
        baselineAtFirstRecovery = avgPressure;
        failedCycles = 0;
      }
    }

    if (failedCycles >= cfg.max_failed_cycles) {
      state = cfg.clamp_state;
      log(`[CPR] → CLAMPED (saturation reached)`);
    } else {
      log(`[CPR] → RECOVERED (failedCycles=${failedCycles})`);
    }
  }

  /* ===== RECOVERED → ACTIVE ===== */
  if (state === "RECOVERED" && avgPressure >= cfg.entry_threshold) {
    state = "ACTIVE";
    log(`[CPR] → ACTIVE (post-recovery)`);
  }

  /* ===== LOG ===== */
  log(
    `[CPR] ${iso} ${state} p=${pressure.toFixed(2)} avg=${avgPressure.toFixed(2)}`
  );

  fs.writeFileSync(
    stateFile,
    JSON.stringify(
      {
        state,
        pressure,
        avgPressure,
        failedCycles,
        baselineAtFirstRecovery
      },
      null,
      2
    )
  );

  fs.writeFileSync(
    summaryFile,
    JSON.stringify(
      {
        timestamp: iso,
        state,
        pressure,
        avgPressure
      },
      null,
      2
    )
  );
}

/* =========================
   START
========================= */
log(`[CPR] START ${RUN_ID}`);
setInterval(loop, cfg.loop_ms);