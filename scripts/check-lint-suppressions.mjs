// Every lint suppression carries its justification after ` -- `. oxlint reports unused
// suppressions itself.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const DIRECTIVE = /(?:oxlint|eslint)-disable/;

const JUSTIFIED = /\s--\s+\S/;

const SOURCE = /\.[cm]?[jt]sx?$/;

const SKIPPED = ["lib/", "nitrogen/generated/"];

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
  encoding: "utf8",
})
  .split("\n")
  .filter(
    (file) =>
      SOURCE.test(file) &&
      !SKIPPED.some((dir) => file.startsWith(dir) || file.includes(`/${dir}`)) &&
      existsSync(file),
  );

const unjustified = files.flatMap((file) =>
  readFileSync(file, "utf8")
    .split("\n")
    .flatMap((line, index) =>
      DIRECTIVE.test(line) && !JUSTIFIED.test(line) ? [`${file}:${index + 1}: ${line.trim()}`] : [],
    ),
);

if (unjustified.length > 0) {
  console.error('A lint suppression needs its justification after " -- ", for example:');
  console.error("  // oxlint-disable-next-line some-rule -- why the rule is wrong for this line\n");
  console.error(unjustified.join("\n"));
  process.exit(1);
}
