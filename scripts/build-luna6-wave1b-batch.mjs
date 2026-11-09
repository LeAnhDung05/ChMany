import fs from "fs";
import path from "path";
import { germanA1Bundle } from "./data/german-a1-batch001.mjs";
import { hsk1Bundle } from "./data/hsk1-batch001.mjs";
import { tocfl1Bundle } from "./data/tocfl1-batch001.mjs";

const targets = [
  {
    path: "content/incoming/luna6/german-a1/batch-001.json",
    bundle: germanA1Bundle,
    label: "German A1 Batch 001"
  },
  {
    path: "content/incoming/luna6/hsk-3-level-1/batch-001.json",
    bundle: hsk1Bundle,
    label: "HSK 3.0 Level 1 Batch 001"
  },
  {
    path: "content/incoming/luna6/tocfl-level-1/batch-001.json",
    bundle: tocfl1Bundle,
    label: "TOCFL Level 1 Batch 001"
  }
];

for (const target of targets) {
  const dir = path.dirname(target.path);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(target.path, JSON.stringify(target.bundle, null, 2), "utf-8");
  console.log(`[SUCCESS] Wrote ${target.label} to ${target.path}`);
  console.log(`  - Modules: ${target.bundle.modules.length}`);
  console.log(`  - Lessons: ${target.bundle.lessons.length}`);
  console.log(`  - Vocabulary: ${target.bundle.vocabulary.length}`);
  console.log(`  - Grammar: ${target.bundle.grammar.length}`);
  console.log(`  - Reading: ${target.bundle.readings.length}`);
  console.log(`  - Dialogues: ${target.bundle.dialogues.length}`);
  console.log(`  - Exercises: ${target.bundle.exercises.length}`);
}

console.log("\nAll 3 Luna6 Wave 1B content bundles built successfully!");
