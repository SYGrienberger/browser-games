// Draait de tests van de spelregels (shared/) en de getallen. Node leest TypeScript zelf.
// De simulatie van een hele week duurt minuten en draait alleen met: node --test shared/game.test.ts
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const cwd = fileURLToPath(new URL("..", import.meta.url));
execFileSync(process.execPath, ["--test", "--test-reporter=dot", "--test-skip-pattern=^the first week of a season", "shared/game.test.ts", "src/format.test.ts"], { cwd, stdio: "inherit" });
