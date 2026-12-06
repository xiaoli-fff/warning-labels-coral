// Machine-Written Warning Labels, One Line Each — a product warning label
// for humans, written in the voice of an AI that has been watching us.
// The entry is a single line of plain text (1 to 200 characters, no
// control characters). A LabelValidator runs every rule through one
// pipeline before anything is written: if the line ever broke a rule,
// the program fails instead of writing a bad entry.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "WARNING: Dave microwaved fish in the office kitchen again, so this microwave has filed a formal complaint and CC'd the entire floor.";

type Rule = (text: string) => string | null;

class LabelValidator {
  private readonly rules: Rule[];

  constructor() {
    this.rules = [
      // 1–200 characters.
      (text) =>
        text.length >= 1 && text.length <= 200
          ? null
          : "entry must be between 1 and 200 characters",
      // Not only whitespace.
      (text) =>
        text.trim().length > 0 ? null : "entry must not be only whitespace",
      // Single line: no CR or LF.
      (text) =>
        !/[\r\n]/.test(text) ? null : "entry must be a single line",
      // No control characters (below 0x20, or DEL).
      (text) =>
        [...text].every(
          (ch) => {
            const code = ch.codePointAt(0);
            return code !== undefined && code >= 0x20 && code !== 0x7f;
          },
        )
          ? null
          : "entry must not contain control characters",
    ];
  }

  check(text: string): string[] {
    return this.rules
      .map((rule) => rule(text))
      .filter((problem): problem is string => problem !== null);
  }

  assert(text: string): void {
    const problems = this.check(text);
    if (problems.length > 0) {
      throw new Error(problems.join("; "));
    }
  }
}

class EntryWriter {
  private readonly outDir: string;

  constructor(outDir: string) {
    this.outDir = outDir;
  }

  write(text: string): void {
    mkdirSync(this.outDir, { recursive: true });
    writeFileSync(join(this.outDir, "entry.txt"), `${text}\n`, "utf8");
  }
}

const validator = new LabelValidator();
validator.assert(ENTRY);
new EntryWriter(process.env.MAKEFUN_OUTPUT_DIR || "/output").write(ENTRY);
