import fs from "fs";
import path from "path";

// Load existing curriculum
const curriculumPath = path.resolve("content/wave-1/curriculum.json");
const curriculum = JSON.parse(fs.readFileSync(curriculumPath, "utf-8"));

const existingIds = new Set();
const existingWords = new Set();

curriculum.courses.forEach(c => {
  existingIds.add(c.id);
  (c.units || []).forEach(u => {
    existingIds.add(u.id);
    (u.lessons || []).forEach(l => {
      existingIds.add(l.id);
      if (l.grammar?.id) existingIds.add(l.grammar.id);
      (l.vocabulary || []).forEach(v => {
        existingIds.add(v.id);
        existingWords.add(`${v.languageCode || c.languageCode}_${v.word.toLowerCase()}`);
      });
      (l.exercises || []).forEach(e => existingIds.add(e.id));
    });
  });
});

console.log(`[INIT] Loaded ${existingIds.size} existing IDs and ${existingWords.size} existing vocabulary keys from curriculum.json.`);

// Target batch files
const batchFiles = [
  "content/incoming/luna6/german-a1/batch-001.json",
  "content/incoming/luna6/hsk-3-level-1/batch-001.json",
  "content/incoming/luna6/tocfl-level-1/batch-001.json"
];

let totalErrors = 0;
let totalWarnings = 0;

for (const file of batchFiles) {
  console.log(`\n======================================================`);
  console.log(`VALIDATING: ${file}`);
  console.log(`======================================================`);

  if (!fs.existsSync(file)) {
    console.error(`[FATAL] File not found: ${file}`);
    totalErrors++;
    continue;
  }

  const content = JSON.parse(fs.readFileSync(file, "utf-8"));

  // Check Master required fields
  const requiredMaster = ["bundleId", "bundleVersion", "createdAt", "targetLanguage", "courses", "modules", "lessons", "vocabulary", "grammar"];
  for (const field of requiredMaster) {
    if (!content[field]) {
      console.error(`[ERROR] Bundle missing field: ${field}`);
      totalErrors++;
    }
  }

  // Known IDs in this bundle
  const bundleCourseIds = new Set((content.courses || []).map(c => c.id));
  const bundleModuleIds = new Set((content.modules || []).map(m => m.id));
  const bundleLessonIds = new Set((content.lessons || []).map(l => l.id));
  const seenBatchIds = new Set();

  // 1. Check Courses
  for (const course of content.courses || []) {
    if (seenBatchIds.has(course.id)) {
      console.error(`[ERROR] Duplicate course ID in batch: ${course.id}`);
      totalErrors++;
    }
    seenBatchIds.add(course.id);

    if (course.editorialStatus !== "pending_review") {
      console.error(`[ERROR] Course ${course.id} editorialStatus must be 'pending_review', found: ${course.editorialStatus}`);
      totalErrors++;
    }
    if (course.isPublished !== false) {
      console.error(`[ERROR] Course ${course.id} isPublished must be false`);
      totalErrors++;
    }
  }

  // 2. Check Modules
  for (const mod of content.modules || []) {
    if (seenBatchIds.has(mod.id)) {
      console.error(`[ERROR] Duplicate module ID in batch: ${mod.id}`);
      totalErrors++;
    }
    seenBatchIds.add(mod.id);

    if (existingIds.has(mod.id)) {
      console.error(`[ERROR] Module ID collides with existing curriculum: ${mod.id}`);
      totalErrors++;
    }

    if (!bundleCourseIds.has(mod.courseId) && !existingIds.has(mod.courseId)) {
      console.error(`[ERROR] Module ${mod.id} has broken courseId: ${mod.courseId}`);
      totalErrors++;
    }

    if (!mod.titleVi || mod.titleVi.trim().length === 0) {
      console.error(`[ERROR] Module ${mod.id} missing titleVi`);
      totalErrors++;
    }
    if (mod.editorialStatus !== "pending_review" || mod.isPublished !== false) {
      console.error(`[ERROR] Module ${mod.id} must be pending_review and unpublished`);
      totalErrors++;
    }
  }

  // 3. Check Lessons
  for (const les of content.lessons || []) {
    if (seenBatchIds.has(les.id)) {
      console.error(`[ERROR] Duplicate lesson ID in batch: ${les.id}`);
      totalErrors++;
    }
    seenBatchIds.add(les.id);

    if (existingIds.has(les.id)) {
      console.error(`[ERROR] Lesson ID collides with existing curriculum: ${les.id}`);
      totalErrors++;
    }

    const parentMod = les.moduleId || les.unitId;
    if (!bundleModuleIds.has(parentMod)) {
      console.error(`[ERROR] Lesson ${les.id} references nonexistent module: ${parentMod}`);
      totalErrors++;
    }

    if (!les.titleVi || !les.introVi || !les.summaryVi) {
      console.error(`[ERROR] Lesson ${les.id} missing titleVi, introVi, or summaryVi`);
      totalErrors++;
    }

    if (!Array.isArray(les.objectives) || les.objectives.length === 0) {
      console.error(`[ERROR] Lesson ${les.id} missing objectives`);
      totalErrors++;
    }

    if (les.editorialStatus !== "pending_review" || les.isPublished !== false) {
      console.error(`[ERROR] Lesson ${les.id} must be pending_review and unpublished`);
      totalErrors++;
    }
  }

  // 4. Check Vocabulary
  const seenVocabKeys = new Set();
  for (const v of content.vocabulary || []) {
    if (seenBatchIds.has(v.id)) {
      console.error(`[ERROR] Duplicate vocab ID in batch: ${v.id}`);
      totalErrors++;
    }
    seenBatchIds.add(v.id);

    if (existingIds.has(v.id)) {
      console.error(`[ERROR] Vocab ID collides with existing curriculum: ${v.id}`);
      totalErrors++;
    }

    const vocabKey = `${v.languageCode}_${v.word.toLowerCase()}`;
    if (seenVocabKeys.has(vocabKey)) {
      console.warn(`[WARN] Duplicate vocabulary word in batch: ${v.word}`);
      totalWarnings++;
    }
    seenVocabKeys.add(vocabKey);

    if (!v.translationVi || v.translationVi.trim().length === 0) {
      console.error(`[ERROR] Vocab ${v.word} missing translationVi`);
      totalErrors++;
    }

    if (v.exampleSentence && (!v.exampleTranslationVi || v.exampleTranslationVi.trim().length === 0)) {
      console.error(`[ERROR] Vocab ${v.word} has exampleSentence but missing exampleTranslationVi`);
      totalErrors++;
    }

    // German-specific
    if (v.languageCode === "de" && v.partOfSpeech === "noun") {
      if (!v.deArticle || !["der", "die", "das"].includes(v.deArticle)) {
        console.error(`[ERROR] German noun ${v.word} missing or invalid deArticle: ${v.deArticle}`);
        totalErrors++;
      }
      if (!v.dePlural) {
        console.warn(`[WARN] German noun ${v.word} missing dePlural`);
        totalWarnings++;
      }
    }

    // Chinese-specific
    if (v.languageCode === "zh") {
      if (!v.pinyin) {
        console.error(`[ERROR] Chinese vocab ${v.word} missing Pinyin`);
        totalErrors++;
      } else {
        const hasTone = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü1-5]/i.test(v.pinyin);
        if (!hasTone) {
          console.error(`[ERROR] Chinese vocab ${v.word} Pinyin '${v.pinyin}' lacks tone mark!`);
          totalErrors++;
        }
      }

      if (v.program === "tocfl" && !v.traditional) {
        console.error(`[ERROR] TOCFL vocab ${v.word} missing Traditional Chinese!`);
        totalErrors++;
      }
      if (v.program === "hsk_3_0" && !v.simplified) {
        console.error(`[ERROR] HSK vocab ${v.word} missing Simplified Chinese!`);
        totalErrors++;
      }
    }

    if (v.editorialStatus !== "pending_review" || v.isPublished !== false) {
      console.error(`[ERROR] Vocab ${v.word} must be pending_review and unpublished`);
      totalErrors++;
    }
  }

  // 5. Check Grammar
  for (const g of content.grammar || []) {
    if (seenBatchIds.has(g.id)) {
      console.error(`[ERROR] Duplicate grammar ID in batch: ${g.id}`);
      totalErrors++;
    }
    seenBatchIds.add(g.id);

    if (!g.titleVi || !g.ruleExplanationVi || !g.summaryVi) {
      console.error(`[ERROR] Grammar ${g.id} missing titleVi or explanation`);
      totalErrors++;
    }

    if (!Array.isArray(g.examples) || g.examples.length === 0) {
      console.error(`[ERROR] Grammar ${g.id} missing examples`);
      totalErrors++;
    } else {
      g.examples.forEach((ex, idx) => {
        if (!ex.source || !ex.translationVi) {
          console.error(`[ERROR] Grammar ${g.id} example #${idx + 1} missing source or translationVi`);
          totalErrors++;
        }
      });
    }

    if (g.editorialStatus !== "pending_review" || g.isPublished !== false) {
      console.error(`[ERROR] Grammar ${g.id} must be pending_review and unpublished`);
      totalErrors++;
    }
  }

  // 6. Check Readings
  for (const r of content.readings || []) {
    if (seenBatchIds.has(r.id)) {
      console.error(`[ERROR] Duplicate reading ID in batch: ${r.id}`);
      totalErrors++;
    }
    seenBatchIds.add(r.id);

    if (!bundleLessonIds.has(r.lessonId)) {
      console.error(`[ERROR] Reading ${r.id} references nonexistent lesson: ${r.lessonId}`);
      totalErrors++;
    }

    if (!r.titleVi || !r.passageText || r.passageText.length < 20) {
      console.error(`[ERROR] Reading ${r.id} passage too short or missing title`);
      totalErrors++;
    }
  }

  // 7. Check Dialogues
  for (const d of content.dialogues || []) {
    if (seenBatchIds.has(d.id)) {
      console.error(`[ERROR] Duplicate dialogue ID in batch: ${d.id}`);
      totalErrors++;
    }
    seenBatchIds.add(d.id);

    if (!bundleLessonIds.has(d.lessonId)) {
      console.error(`[ERROR] Dialogue ${d.id} references nonexistent lesson: ${d.lessonId}`);
      totalErrors++;
    }

    if (!Array.isArray(d.lines) || d.lines.length < 2) {
      console.error(`[ERROR] Dialogue ${d.id} has fewer than 2 lines`);
      totalErrors++;
    } else {
      d.lines.forEach((l, idx) => {
        if (!l.speaker || !l.text || !l.translationVi) {
          console.error(`[ERROR] Dialogue ${d.id} line #${idx + 1} missing speaker, text, or translationVi`);
          totalErrors++;
        }
      });
    }
  }

  // 8. Check Exercises
  for (const ex of content.exercises || []) {
    if (seenBatchIds.has(ex.id)) {
      console.error(`[ERROR] Duplicate exercise ID in batch: ${ex.id}`);
      totalErrors++;
    }
    seenBatchIds.add(ex.id);

    if (!bundleLessonIds.has(ex.lessonId)) {
      console.error(`[ERROR] Exercise ${ex.id} references nonexistent lesson: ${ex.lessonId}`);
      totalErrors++;
    }

    if (!ex.promptVi || ex.promptVi.trim().length === 0) {
      console.error(`[ERROR] Exercise ${ex.id} missing promptVi`);
      totalErrors++;
    }

    if (!Array.isArray(ex.options) || ex.options.length < 2) {
      console.error(`[ERROR] Exercise ${ex.id} options must have at least 2 items`);
      totalErrors++;
    }

    if (!ex.correctAnswer) {
      console.error(`[ERROR] Exercise ${ex.id} missing correctAnswer`);
      totalErrors++;
    } else if (typeof ex.correctAnswer === "string") {
      const optionMatch = ex.options.some(opt => opt.trim().toLowerCase() === ex.correctAnswer.trim().toLowerCase());
      if (!optionMatch) {
        console.error(`[ERROR] Exercise ${ex.id} correctAnswer '${ex.correctAnswer}' NOT FOUND in options: [${ex.options.join(", ")}]`);
        totalErrors++;
      }
    }

    if (!ex.explanationVi || ex.explanationVi.trim().length === 0) {
      console.error(`[ERROR] Exercise ${ex.id} missing explanationVi`);
      totalErrors++;
    }

    if (ex.editorialStatus !== "pending_review" || ex.isPublished !== false) {
      console.error(`[ERROR] Exercise ${ex.id} must be pending_review and unpublished`);
      totalErrors++;
    }
  }

  console.log(`[SUMMARY ${file}] Modules: ${(content.modules || []).length}, Lessons: ${(content.lessons || []).length}, Vocab: ${(content.vocabulary || []).length}, Grammar: ${(content.grammar || []).length}, Readings: ${(content.readings || []).length}, Dialogues: ${(content.dialogues || []).length}, Exercises: ${(content.exercises || []).length}`);
}

console.log(`\n======================================================`);
console.log(`FINAL BATCH VALIDATION RESULT`);
console.log(`Errors: ${totalErrors} | Warnings: ${totalWarnings}`);
console.log(`======================================================`);

if (totalErrors > 0) {
  process.exit(1);
} else {
  console.log("ALL BATCHES VALIDATED SUCCESSFULLY WITH 0 ERRORS!");
  process.exit(0);
}

