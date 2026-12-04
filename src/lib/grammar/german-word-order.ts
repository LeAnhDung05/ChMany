import type { LanguageCode } from "@/types";

export interface SentenceOrderValidationResult {
  isCorrect: boolean;
  matchedRule:
    | "exact"
    | "accepted_variant"
    | "german_v2_inversion"
    | "german_nebensatz"
    | "none";
  normalizedStudent: string;
  canonicalAnswer: string;
  acceptedVariants: string[];
}

const GERMAN_SUBORDINATING_CONJUNCTIONS = new Set([
  "weil",
  "dass",
  "obwohl",
  "wenn",
  "als",
  "ob",
  "damit",
  "bevor",
  "nachdem",
  "während",
  "seitdem",
  "falls",
  "sobald",
  "indem",
]);

const GERMAN_SUBJECT_PRONOUNS = new Set([
  "ich",
  "du",
  "er",
  "sie",
  "es",
  "wir",
  "ihr",
  "man",
]);

const GERMAN_MODAL_OR_AUX_VERBS = new Set([
  "kann",
  "kannst",
  "können",
  "könnt",
  "konnte",
  "will",
  "willst",
  "wollen",
  "wollt",
  "wollte",
  "muss",
  "musst",
  "müssen",
  "müsst",
  "musste",
  "darf",
  "darfst",
  "dürfen",
  "dürft",
  "durfte",
  "soll",
  "sollst",
  "sollen",
  "sollt",
  "sollte",
  "mag",
  "magst",
  "mögen",
  "mögt",
  "möchte",
  "möchtest",
  "möchten",
  "möchtet",
  "habe",
  "hast",
  "hat",
  "haben",
  "habt",
  "hatte",
  "bin",
  "bist",
  "ist",
  "sind",
  "seid",
  "war",
  "werde",
  "wirst",
  "wird",
  "werden",
  "werdet",
  "würde",
  "würdest",
  "würden",
]);

const GERMAN_SEPARABLE_PREFIXES = new Set([
  "ab",
  "an",
  "auf",
  "aus",
  "ein",
  "fern",
  "fest",
  "her",
  "hin",
  "los",
  "mit",
  "nach",
  "vor",
  "weg",
  "weiter",
  "zu",
  "zurück",
  "zusammen",
]);

const GERMAN_PREPOSITIONS = new Set([
  "am",
  "im",
  "zum",
  "zur",
  "vom",
  "beim",
  "ins",
  "ans",
  "aufs",
  "in",
  "an",
  "auf",
  "aus",
  "bei",
  "mit",
  "nach",
  "seit",
  "von",
  "zu",
  "für",
  "ohne",
  "gegen",
  "durch",
  "um",
  "über",
  "unter",
  "vor",
  "hinter",
  "neben",
  "zwischen",
]);

const GERMAN_DETERMINERS = new Set([
  "der",
  "die",
  "das",
  "den",
  "dem",
  "des",
  "ein",
  "eine",
  "einen",
  "einem",
  "einer",
  "eines",
  "kein",
  "keine",
  "keinen",
  "keinem",
  "keiner",
  "mein",
  "meine",
  "meinen",
  "meinem",
  "meiner",
  "dein",
  "deine",
  "deinen",
  "deinem",
  "deiner",
  "sein",
  "seine",
  "seinen",
  "seinem",
  "seiner",
  "ihr",
  "ihre",
  "ihren",
  "ihrem",
  "ihrer",
  "unser",
  "unsere",
  "unseren",
  "unserem",
  "unserer",
  "euer",
  "eure",
  "euren",
  "eurem",
  "eurer",
  "dieser",
  "diese",
  "dieses",
  "diesen",
  "diesem",
  "jeder",
  "jede",
  "jedes",
  "jeden",
  "jedem",
  "viele",
  "alle",
]);

const GERMAN_NOMINATIVE_DETERMINERS = new Set([
  "der",
  "die",
  "das",
  "ein",
  "eine",
  "mein",
  "meine",
  "dein",
  "deine",
  "sein",
  "seine",
  "ihr",
  "ihre",
  "unser",
  "unsere",
  "dieser",
  "diese",
  "dieses",
]);

const GERMAN_DISALLOWED_ALONE_IN_VORFELD = new Set([
  "nicht",
  "doch",
  "mal",
  "halt",
  "eben",
  "ja",
  "denn",
]);

export function normalizeSentenceForOrder(
  input: string | string[],
  languageCode: LanguageCode
): string {
  const joined = Array.isArray(input)
    ? input.join(languageCode === "zh" ? "" : " ")
    : String(input ?? "");
  const cleaned = joined
    .normalize("NFC")
    .trim()
    .replace(/[.,!?;:"'()—–\-。，！？、；：“”‘’（）]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  return languageCode === "zh" ? cleaned.replace(/\s+/g, "") : cleaned;
}

function tokenizeWords(input: string): string[] {
  return input
    .normalize("NFC")
    .trim()
    .replace(/[.,!?;:"'()—–\-。，！？、；：“”‘’（）]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .split(" ")
    .filter(Boolean);
}

function sameMultiset(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (const token of a) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  for (const token of b) {
    const next = (counts.get(token) ?? 0) - 1;
    if (next < 0) return false;
    counts.set(token, next);
  }
  return true;
}

/**
 * Segments a German declarative clause into topological constituents so
 * preposition + article + noun phrases (e.g. "am Montag", "nach Berlin",
 * "mit dem Bus", "ein Buch", "zu Hause") stay grouped as single units.
 */
function segmentGermanClauseIntoConstituents(tokens: string[]): string[] {
  const constituents: string[] = [];
  let i = 0;

  while (i < tokens.length) {
    const cur = tokens[i];
    const next = tokens[i + 1];
    const next2 = tokens[i + 2];

    // Preposition + Determiner + Noun (e.g., "mit dem Bus", "in der Schule")
    if (
      GERMAN_PREPOSITIONS.has(cur) &&
      next &&
      GERMAN_DETERMINERS.has(next) &&
      next2 &&
      !GERMAN_PREPOSITIONS.has(next2)
    ) {
      constituents.push(`${cur} ${next} ${next2}`);
      i += 3;
      continue;
    }

    // Preposition + Noun/Adverb (e.g., "am Montag", "nach Berlin", "zu Hause", "im Sommer")
    // Avoid swallowing a separable prefix at the very end of the clause.
    if (GERMAN_PREPOSITIONS.has(cur) && next && i + 1 < tokens.length) {
      constituents.push(`${cur} ${next}`);
      i += 2;
      continue;
    }

    // Determiner + Noun (e.g., "der Mann", "ein Buch", "mein Bruder")
    if (
      GERMAN_DETERMINERS.has(cur) &&
      next &&
      !GERMAN_PREPOSITIONS.has(next) &&
      !GERMAN_SUBJECT_PRONOUNS.has(next)
    ) {
      constituents.push(`${cur} ${next}`);
      i += 2;
      continue;
    }

    constituents.push(cur);
    i += 1;
  }

  return constituents;
}

/**
 * Parses student tokens strictly using the canonical constituent inventory
 * (longest-match first) so phrases like "am Montag" cannot be broken into
 * ungrammatical fragments like "Montag am".
 */
function parseTokensUsingConstituents(
  studentTokens: string[],
  canonicalConstituents: string[]
): string[] | null {
  const uniquePhrases = Array.from(new Set(canonicalConstituents)).sort(
    (a, b) => b.split(" ").length - a.split(" ").length
  );

  const result: string[] = [];
  let i = 0;

  while (i < studentTokens.length) {
    let matched: string | null = null;
    for (const phrase of uniquePhrases) {
      const parts = phrase.split(" ");
      if (i + parts.length <= studentTokens.length) {
        let ok = true;
        for (let k = 0; k < parts.length; k++) {
          if (studentTokens[i + k] !== parts[k]) {
            ok = false;
            break;
          }
        }
        if (ok) {
          matched = phrase;
          break;
        }
      }
    }

    if (!matched) return null;
    result.push(matched);
    i += matched.split(" ").length;
  }

  return sameMultiset(result, canonicalConstituents) ? result : null;
}

function detectSubjectConstituentIndex(constituents: string[]): number {
  // In a canonical German declarative V2 clause:
  // Either position 0 (SVO: "Ich lerne heute Deutsch")
  // or position 2 (Inversion: "Heute lerne ich Deutsch") is the subject.
  const c0 = constituents[0] ?? "";
  const c2 = constituents[2] ?? "";

  if (GERMAN_SUBJECT_PRONOUNS.has(c0)) return 0;
  if (GERMAN_SUBJECT_PRONOUNS.has(c2)) return 2;

  const c0First = c0.split(" ")[0] ?? "";
  const c2First = c2.split(" ")[0] ?? "";
  if (GERMAN_NOMINATIVE_DETERMINERS.has(c0First)) return 0;
  if (GERMAN_NOMINATIVE_DETERMINERS.has(c2First)) return 2;

  return 0;
}

function hasRightSentenceBracket(constituents: string[], finiteVerb: string): boolean {
  if (constituents.length < 3) return false;
  const last = constituents[constituents.length - 1];
  if (last.includes(" ")) return false;

  if (GERMAN_SEPARABLE_PREFIXES.has(last)) {
    return true;
  }
  if (GERMAN_MODAL_OR_AUX_VERBS.has(finiteVerb)) {
    // Modal + infinitive ("... Deutsch lernen") or Perfekt participle ("... gegessen", "... gekauft")
    if (last.endsWith("en") || last.endsWith("ern") || last.endsWith("eln") || last.startsWith("ge")) {
      return true;
    }
  }
  return false;
}

/**
 * Validates a German declarative main clause according to V2 syntax rules:
 * - Finite verb must occupy Position 2 (constituent index 1).
 * - Subject must stay adjacent to the finite verb (Position 1 or Position 3).
 * - Right sentence bracket (separable prefix / infinitive / participle) must stay final.
 * - Rejects V1 (declarative verb-first) and V3 (two constituents before verb).
 */
function isValidGermanDeclarativeV2(
  studentTokens: string[],
  canonicalTokens: string[]
): boolean {
  if (!sameMultiset(studentTokens, canonicalTokens)) return false;

  const canonicalConstituents = segmentGermanClauseIntoConstituents(canonicalTokens);
  if (canonicalConstituents.length < 3) return false;

  const finiteVerb = canonicalConstituents[1];
  // Finite verb in V2 must be a single conjugated word
  if (!finiteVerb || finiteVerb.includes(" ")) return false;

  const studentConstituents = parseTokensUsingConstituents(
    studentTokens,
    canonicalConstituents
  );
  if (!studentConstituents || studentConstituents.length !== canonicalConstituents.length) {
    return false;
  }

  // Rule 1: Strict V2 — finite verb MUST be at Position 2 (index 1)
  if (studentConstituents[1] !== finiteVerb) {
    return false;
  }

  // Rule 2: Vorfeld (Position 1) cannot be a bare modal particle or bare "nicht"
  const vorfeld = studentConstituents[0];
  if (
    GERMAN_DISALLOWED_ALONE_IN_VORFELD.has(vorfeld) ||
    GERMAN_SEPARABLE_PREFIXES.has(vorfeld)
  ) {
    return false;
  }

  // Rule 3: Subject must be immediately adjacent to the finite verb (index 0 or index 2)
  const subjectIdx = detectSubjectConstituentIndex(canonicalConstituents);
  const subjectConstituent = canonicalConstituents[subjectIdx];
  if (
    studentConstituents[0] !== subjectConstituent &&
    studentConstituents[2] !== subjectConstituent
  ) {
    return false;
  }

  // Rule 4: Right Satzklammer element (separable prefix, modal infinitive, Perfekt participle) stays final
  if (hasRightSentenceBracket(canonicalConstituents, finiteVerb)) {
    const canonicalEnd = canonicalConstituents[canonicalConstituents.length - 1];
    if (studentConstituents[studentConstituents.length - 1] !== canonicalEnd) {
      return false;
    }
  }

  return true;
}

/**
 * Validates German compound sentences containing a Nebensatz (subordinate clause)
 * introduced by subordinating conjunctions (weil, dass, obwohl, wenn, als, ob, ...):
 * - Finite verb of the Nebensatz MUST remain in final position.
 * - Accepts both:
 *   1) MainClause (V2) + SubClause (verb-final)
 *   2) SubClause (verb-final, Vorfeld Pos 1) + MainClauseFiniteVerb (Pos 2) + Subject (Pos 3) + Rest
 */
function isValidGermanNebensatzSentence(
  studentTokens: string[],
  canonicalTokens: string[]
): boolean {
  if (!sameMultiset(studentTokens, canonicalTokens)) return false;

  const conjIdx = canonicalTokens.findIndex((t) =>
    GERMAN_SUBORDINATING_CONJUNCTIONS.has(t)
  );
  if (conjIdx === -1) return false;

  const conjunction = canonicalTokens[conjIdx];
  const studentConjIdx = studentTokens.indexOf(conjunction);
  if (studentConjIdx === -1) return false;

  // Determine canonical main & subordinate clauses
  // Case 1: Canonical starts with main clause (`Ich bleibe zu Hause, weil ich krank bin`)
  if (conjIdx > 0) {
    const canonicalMain = canonicalTokens.slice(0, conjIdx);
    const canonicalSub = canonicalTokens.slice(conjIdx);
    if (canonicalMain.length < 2 || canonicalSub.length < 3) return false;

    const subFinalVerb = canonicalSub[canonicalSub.length - 1];

    // Variant 1A: Student keeps Main + Sub order
    if (studentConjIdx > 0) {
      const studentMain = studentTokens.slice(0, studentConjIdx);
      const studentSub = studentTokens.slice(studentConjIdx);
      if (!sameMultiset(studentMain, canonicalMain)) return false;
      if (!sameMultiset(studentSub, canonicalSub)) return false;
      // Nebensatz verb MUST be at the very end
      if (studentSub[studentSub.length - 1] !== subFinalVerb) return false;
      // Main clause must be valid V2 (or exact match)
      const mainExact = studentMain.join(" ") === canonicalMain.join(" ");
      return mainExact || isValidGermanDeclarativeV2(studentMain, canonicalMain);
    }

    // Variant 1B: Student fronts the Nebensatz (`Weil ich krank bin, bleibe ich zu Hause`)
    // Nebensatz occupies Vorfeld (Position 1), so Main clause MUST invert:
    // finiteVerb immediately follows Nebensatz!
    if (studentConjIdx === 0) {
      const studentSub = studentTokens.slice(0, canonicalSub.length);
      const studentMain = studentTokens.slice(canonicalSub.length);
      if (!sameMultiset(studentSub, canonicalSub)) return false;
      if (!sameMultiset(studentMain, canonicalMain)) return false;
      if (studentSub[studentSub.length - 1] !== subFinalVerb) return false;

      const canonicalMainConstituents = segmentGermanClauseIntoConstituents(canonicalMain);
      const finiteVerb = canonicalMainConstituents[1];
      if (!finiteVerb) return false;

      const studentMainConstituents = parseTokensUsingConstituents(
        studentMain,
        canonicalMainConstituents
      );
      if (!studentMainConstituents) return false;

      // After fronted Nebensatz, main finite verb MUST come immediately first (sentence Position 2!)
      if (studentMainConstituents[0] !== finiteVerb) return false;

      // Subject must immediately follow the finite verb (studentMainConstituents[1])
      const subjectIdx = detectSubjectConstituentIndex(canonicalMainConstituents);
      const subjectConstituent = canonicalMainConstituents[subjectIdx];
      return studentMainConstituents[1] === subjectConstituent;
    }
  }

  return false;
}

/**
 * Generates common grammatically valid German V2 alternatives for display in
 * pedagogical feedback (e.g., "Heute lerne ich Deutsch" -> ["Heute lerne ich Deutsch", "Ich lerne heute Deutsch"]).
 */
export function getGermanAcceptedPreviewVariants(canonicalAnswer: string): string[] {
  const trimmed = canonicalAnswer.trim();
  if (!trimmed || trimmed.endsWith("?")) return [trimmed];

  const tokens = tokenizeWords(trimmed);
  if (tokens.some((t) => GERMAN_SUBORDINATING_CONJUNCTIONS.has(t))) {
    return [trimmed];
  }

  const constituents = segmentGermanClauseIntoConstituents(tokens);
  if (constituents.length < 3) return [trimmed];

  const finiteVerb = constituents[1];
  const subjectIdx = detectSubjectConstituentIndex(constituents);
  const subjectConstituent = constituents[subjectIdx];
  const hasEndBracket = hasRightSentenceBracket(constituents, finiteVerb);
  const endBracket = hasEndBracket ? constituents[constituents.length - 1] : null;

  const variants: string[] = [trimmed];

  // If canonical starts with an adverbial (subject at index 2), show standard SVO alternative
  if (subjectIdx === 2) {
    const others = constituents.filter(
      (_, idx) => idx !== 1 && idx !== subjectIdx && (!hasEndBracket || idx !== constituents.length - 1)
    );
    const svo = [subjectConstituent, finiteVerb, ...others, ...(endBracket ? [endBracket] : [])]
      .join(" ");
    const capitalized = svo.charAt(0).toUpperCase() + svo.slice(1);
    if (capitalized.toLowerCase() !== trimmed.replace(/[.,!?]+$/, "").toLowerCase()) {
      variants.push(capitalized);
    }
  }

  return variants;
}

/**
 * Unified sentence/word-order answer validator.
 * Strictly separates German grammatical validation (V2 / Inversion / Nebensatz)
 * from Chinese order validation.
 */
export function validateSentenceOrderAnswer(params: {
  studentAnswer: string | string[];
  correctAnswer: string | string[];
  acceptedAnswers?: string[];
  languageCode: LanguageCode;
}): SentenceOrderValidationResult {
  const { studentAnswer, correctAnswer, acceptedAnswers = [], languageCode } = params;

  const rawArray = Array.isArray(correctAnswer)
    ? correctAnswer.map((s) => String(s).trim()).filter(Boolean)
    : [];
  const looksLikeTokenSequence =
    rawArray.length >= 2 &&
    rawArray.every((item) => !/[.!?。！？]$/.test(item) && item.split(/\s+/).length <= 3);
  const joinedFromTokens = looksLikeTokenSequence
    ? rawArray.join(languageCode === "zh" ? "" : " ")
    : null;

  const canonicalList = Array.isArray(correctAnswer)
    ? joinedFromTokens
      ? [joinedFromTokens, ...rawArray]
      : rawArray
    : [String(correctAnswer ?? "")];
  const canonicalAnswer = canonicalList[0] ?? "";
  const normStudent = normalizeSentenceForOrder(studentAnswer, languageCode);

  const previewVariants =
    languageCode === "de"
      ? Array.from(
          new Set([
            ...canonicalList,
            ...acceptedAnswers,
            ...getGermanAcceptedPreviewVariants(canonicalAnswer),
          ])
        ).filter(Boolean)
      : Array.from(new Set([...canonicalList, ...acceptedAnswers])).filter(Boolean);

  if (!normStudent) {
    return {
      isCorrect: false,
      matchedRule: "none",
      normalizedStudent: normStudent,
      canonicalAnswer,
      acceptedVariants: previewVariants,
    };
  }

  // 1. Exact match against primary canonical answer(s)
  for (const canonical of canonicalList) {
    if (normalizeSentenceForOrder(canonical, languageCode) === normStudent) {
      return {
        isCorrect: true,
        matchedRule: "exact",
        normalizedStudent: normStudent,
        canonicalAnswer,
        acceptedVariants: previewVariants,
      };
    }
  }

  // 2. Exact match against explicit acceptedAnswers
  for (const alt of acceptedAnswers) {
    if (normalizeSentenceForOrder(alt, languageCode) === normStudent) {
      return {
        isCorrect: true,
        matchedRule: "accepted_variant",
        normalizedStudent: normStudent,
        canonicalAnswer,
        acceptedVariants: previewVariants,
      };
    }
  }

  // 3. German-only syntactic validation (V2 main clause, Inversion, Nebensatz verb-final)
  if (languageCode === "de") {
    const studentTokens = tokenizeWords(
      Array.isArray(studentAnswer) ? studentAnswer.join(" ") : String(studentAnswer ?? "")
    );

    for (const canonical of canonicalList) {
      const trimmedCanonical = canonical.trim();
      // Keep questions ("?") strict so yes/no questions do not accept declarative order
      if (trimmedCanonical.endsWith("?")) continue;

      const canonicalTokens = tokenizeWords(trimmedCanonical);
      if (canonicalTokens.some((t) => GERMAN_SUBORDINATING_CONJUNCTIONS.has(t))) {
        if (isValidGermanNebensatzSentence(studentTokens, canonicalTokens)) {
          return {
            isCorrect: true,
            matchedRule: "german_nebensatz",
            normalizedStudent: normStudent,
            canonicalAnswer,
            acceptedVariants: previewVariants,
          };
        }
      } else if (isValidGermanDeclarativeV2(studentTokens, canonicalTokens)) {
        return {
          isCorrect: true,
          matchedRule: "german_v2_inversion",
          normalizedStudent: normStudent,
          canonicalAnswer,
          acceptedVariants: previewVariants,
        };
      }
    }
  }

  return {
    isCorrect: false,
    matchedRule: "none",
    normalizedStudent: normStudent,
    canonicalAnswer,
    acceptedVariants: previewVariants,
  };
}

/**
 * Extracts word tiles for any word-ordering / sentence-ordering question so
 * the UI NEVER renders blank even if `options` is missing or bracket-encoded
 * inside `promptVi` (e.g. `[lerne / Deutsch / Heute / ich]`).
 */
export function extractWordOrderTokens(params: {
  options?: unknown;
  promptVi?: string;
  correctAnswer?: unknown;
  languageCode?: LanguageCode;
}): string[] {
  const { options, promptVi, correctAnswer, languageCode = "de" } = params;

  // 1. Direct string[] options
  if (Array.isArray(options)) {
    const clean = options
      .map((item) => (typeof item === "string" ? item.trim() : String(item ?? "").trim()))
      .filter(Boolean);
    if (clean.length > 0) return clean;
  }

  // 2. Object-wrapped options ({ tiles: [...], scrambledWords: [...] })
  if (options && typeof options === "object" && !Array.isArray(options)) {
    const obj = options as Record<string, unknown>;
    const candidate = obj.tiles ?? obj.scrambledWords ?? obj.words;
    if (Array.isArray(candidate)) {
      const clean = candidate
        .map((item) => (typeof item === "string" ? item.trim() : String(item ?? "").trim()))
        .filter(Boolean);
      if (clean.length > 0) return clean;
    }
  }

  // 3. Parse bracketed word bank inside promptVi: e.g. "[lerne / Deutsch / Heute / ich]"
  if (typeof promptVi === "string" && promptVi.includes("[")) {
    const bracketMatch = promptVi.match(/\[([^\]]+)\]/);
    if (bracketMatch?.[1]) {
      const sep = bracketMatch[1].includes("/") ? /\s*\/\s*/ : /\s*[,;|]\s*/;
      const parsed = bracketMatch[1]
        .split(sep)
        .map((t) => t.trim())
        .filter(Boolean);
      if (parsed.length >= 2) return parsed;
    }
  }

  // 4. Fallback: tokenize canonical correctAnswer so UI never renders blank
  const rawAnswer = Array.isArray(correctAnswer)
    ? correctAnswer.map((s) => String(s)).join(" ")
    : typeof correctAnswer === "string"
      ? correctAnswer
      : "";

  if (rawAnswer.trim()) {
    const cleaned = rawAnswer.replace(/[.,!?;。，！？]+$/g, "").trim();
    if (languageCode === "zh") {
      return Array.from(cleaned.replace(/\s+/g, "")).filter(Boolean);
    }
    return cleaned.split(/\s+/).filter(Boolean);
  }

  return [];
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministically scrambles tokens for display so SSR/CSR match cleanly
 * and a question whose `options` accidentally match `correctAnswer` is still
 * genuinely scrambled for the student.
 */
export function prepareScrambledWordBank(
  tokens: string[],
  canonicalAnswer: string | undefined,
  seed: string,
  languageCode: LanguageCode = "de"
): string[] {
  if (tokens.length <= 1) return [...tokens];

  const normalizedCanonical = canonicalAnswer
    ? normalizeSentenceForOrder(canonicalAnswer, languageCode)
    : "";

  // If the author already provided a scrambled order different from canonicalAnswer, keep it!
  if (
    normalizedCanonical &&
    normalizeSentenceForOrder(tokens, languageCode) !== normalizedCanonical
  ) {
    return [...tokens];
  }

  // Otherwise deterministically shuffle using seed
  const copy = [...tokens];
  let state = hashSeed(seed || tokens.join("|")) || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  // Guarantee it doesn't accidentally land back on the exact solved sequence
  if (
    normalizedCanonical &&
    normalizeSentenceForOrder(copy, languageCode) === normalizedCanonical &&
    copy.length >= 2
  ) {
    const first = copy.shift()!;
    copy.push(first);
  }

  return copy;
}
