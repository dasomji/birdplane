import { execFileSync } from "node:child_process";
import { execute } from "./lib/process.mjs";

const tests = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0")
  .filter((path) => /^scripts\/kitchen\/.*\.test\.mjs$/.test(path) && !path.endsWith("/browser.test.mjs"));
await execute(process.execPath, ["scripts/kitchen/run-tests.mjs", ...tests]);
