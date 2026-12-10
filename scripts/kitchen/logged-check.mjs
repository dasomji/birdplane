import { spawn } from "node:child_process";
import { appendFileSync, closeSync, mkdirSync, openSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const commands = {
  "check:fast": "check-fast.mjs",
  "check:full": "check-full.mjs",
  "verify:app": "verify-app.mjs",
  "check:gate": "gate-tests.mjs",
};
const [name, ...args] = process.argv.slice(2);
if (!Object.hasOwn(commands, name)) throw new Error(`Unknown check: ${name}`);
const started = Date.now();
const directory = join(process.cwd(), ".kitchen/evidence");
mkdirSync(directory, { recursive: true });
const log = join(
  directory,
  `${name.replaceAll(":", "-")}-${new Date().toISOString().replaceAll(":", "-")}-${process.pid}.log`
);
const fd = openSync(log, "a");
writeFileSync(fd, `$ node scripts/kitchen/${commands[name]} ${args.join(" ")}\n`);
const child = spawn(process.execPath, [join("scripts/kitchen", commands[name]), ...args], {
  stdio: ["ignore", fd, fd],
});
closeSync(fd);
const interrupt = (signal) => child.kill(signal);
process.on("SIGINT", interrupt);
process.on("SIGTERM", interrupt);
let spawnError;
child.once("error", (error) => {
  spawnError = error;
  appendFileSync(log, `${error.message}\n`);
});
child.once("close", (code, signal) => {
  process.removeListener("SIGINT", interrupt);
  process.removeListener("SIGTERM", interrupt);
  const result = !spawnError && code === 0 && !signal ? "PASS" : "FAIL";
  console.log(`${name} ${result} (${((Date.now() - started) / 1000).toFixed(2)}s); log: ${log}`);
  process.exitCode = result === "PASS" ? 0 : code || 1;
});
