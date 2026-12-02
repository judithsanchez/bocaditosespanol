// DESIGN CONTRACTS v1. No runtime imports from lib/ and no provider calls.
import { z } from "zod";

export const id = z.string().uuid();
export const text = z.string().trim().min(1);
export const count = z.number().int().min(0).max(2147483647);
export const version = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/);
export const uniqueIds = z.array(id).refine(xs => new Set(xs).size === xs.length, "Duplicate IDs");
export const partOfSpeechSchema = z.enum([
  "NOUN", "VERB", "ADJECTIVE", "ADVERB", "PRONOUN", "DETERMINER", "ARTICLE",
  "PREPOSITION", "CONJUNCTION", "INTERJECTION", "NUMERAL",
]);
export const completionStateSchema = z.enum(["PENDING", "COMPLETE", "UNRESOLVED", "UNSUPPORTED", "FAILED"]);
export const enrichmentStageSchema = z.enum(["MORPHOLOGY", "MEANINGS", "USAGE", "ENGLISH_COMPARISONS"]);
export const sourceKindSchema = z.enum(["PROGRAMMATIC", "AI", "OWNER"]);
export const coverageStateSchema = z.enum(["COMPLETE_FOR_SOURCE", "PARTIAL", "UNSUPPORTED", "UNKNOWN"]);
export const decisionStateSchema = z.enum(["CANDIDATE", "ACCEPTED", "REJECTED"]);
export const ownerOverrideSchema = z.enum(["INHERIT", "INCLUDE", "EXCLUDE"]);
export const assessmentSchema = z.enum(["YES", "NO", "UNKNOWN"]);
export const registerCodeSchema = z.enum(["NEUTRAL", "FORMAL", "INFORMAL", "SLANG", "VULGAR", "LITERARY", "ARCHAIC"]);
export const geographicScopeSchema = z.enum(["UNSPECIFIED", "GENERAL", "REGIONAL"]);
export const regionKindSchema = z.enum(["COUNTRY", "AREA"]);
export const variantKindSchema = z.enum(["ORTHOGRAPHIC", "PHONETIC_ELISION"]);
export const formationKindSchema = z.enum(["DIMINUTIVE"]);
export const entryRelationKindSchema = z.enum(["DERIVATION", "PRONOMINAL_VARIANT", "PARTICIPLE_ADJECTIVE"]);

// Unknown is not a negative answer. N/A is not an unknown answer.
export const feature = <T extends z.ZodTypeAny>(value: T) => z.discriminatedUnion("state", [
  z.object({ state: z.literal("KNOWN"), value }).strict(),
  z.object({ state: z.literal("UNKNOWN") }).strict(),
  z.object({ state: z.literal("NOT_APPLICABLE") }).strict(),
]);
const boolFeature = feature(z.boolean());
const labelFeature = <T extends [string, ...string[]]>(values: T) => feature(z.enum(values));
const nominal = {
  gender: labelFeature(["MASCULINE", "FEMININE", "NEUTER", "COMMON", "AMBIGUOUS"]),
  number: labelFeature(["SINGULAR", "PLURAL"]),
};
const person = labelFeature(["FIRST", "SECOND", "THIRD"]);
const pos = <T extends z.infer<typeof partOfSpeechSchema>>(value: T) => z.literal(value);

// One coherent analysis, not a cross-product of independent tense/person arrays.
// Stored as validated JSON. POS-specific keys cannot be silently accepted on other POS.
export const grammarSchema = z.discriminatedUnion("partOfSpeech", [
  z.object({ partOfSpeech: pos("NOUN"), ...nominal, isProperNoun: boolFeature }).strict(),
  z.object({ partOfSpeech: pos("VERB"), ...nominal, person,
    verbForm: labelFeature(["FINITE", "INFINITIVE", "GERUND", "PARTICIPLE"]),
    mood: labelFeature(["INDICATIVE", "SUBJUNCTIVE", "IMPERATIVE"]),
    tense: labelFeature(["PRESENT", "IMPERFECT", "PRETERITE", "PRESENT_PERFECT", "PLUPERFECT", "PAST_ANTERIOR", "FUTURE", "FUTURE_PERFECT", "CONDITIONAL", "CONDITIONAL_PERFECT"]),
    voice: labelFeature(["ACTIVE", "PASSIVE"]),
    regularity: labelFeature(["REGULAR", "STEM_CHANGE", "IRREGULAR"]),
  }).strict(),
  z.object({ partOfSpeech: pos("ADJECTIVE"), ...nominal, participialOrigin: boolFeature }).strict(),
  z.object({ partOfSpeech: pos("ADVERB"),
    adverbType: labelFeature(["MANNER", "TIME", "PLACE", "DEGREE", "AFFIRMATION", "NEGATION", "INTERROGATIVE", "EXCLAMATIVE", "DOUBT"]),
    usesMente: boolFeature,
  }).strict(),
  z.object({ partOfSpeech: pos("PRONOUN"), ...nominal, person,
    pronounType: labelFeature(["PERSONAL", "DEMONSTRATIVE", "POSSESSIVE", "RELATIVE", "INTERROGATIVE", "EXCLAMATIVE", "INDEFINITE", "NEGATIVE"]),
    grammaticalCase: labelFeature(["NOMINATIVE", "ACCUSATIVE", "DATIVE", "PREPOSITIONAL"]),
  }).strict(),
  z.object({ partOfSpeech: pos("DETERMINER"), ...nominal,
    determinerType: labelFeature(["DEMONSTRATIVE", "POSSESSIVE", "INDEFINITE", "INTERROGATIVE", "EXCLAMATIVE", "RELATIVE"]),
  }).strict(),
  z.object({ partOfSpeech: pos("ARTICLE"), ...nominal,
    articleType: labelFeature(["DEFINITE", "INDEFINITE"]),
  }).strict(),
  z.object({ partOfSpeech: pos("PREPOSITION"),
    prepositionType: labelFeature(["SIMPLE", "COMPOUND", "LOCUTION"]),
    contractsWith: feature(z.array(z.enum(["ARTICLE", "PRONOUN"])).min(1)),
  }).strict(),
  z.object({ partOfSpeech: pos("CONJUNCTION"),
    conjunctionType: labelFeature(["COORDINATING", "SUBORDINATING"]),
    function: labelFeature(["ADDITIVE", "ADVERSATIVE", "DISJUNCTIVE", "CAUSAL", "TEMPORAL", "CONDITIONAL", "CONCESSIVE", "CONSECUTIVE", "COMPARATIVE", "FINAL", "MODAL"]),
  }).strict(),
  z.object({ partOfSpeech: pos("INTERJECTION"),
    emotion: labelFeature(["SURPRISE", "JOY", "PAIN", "ANGER", "GREETING", "OTHER"]),
    interjectionType: labelFeature(["ONOMATOPOEIC", "COURTESY", "EMPHATIC", "VULGAR", "GENERIC"]),
  }).strict(),
  z.object({ partOfSpeech: pos("NUMERAL"), ...nominal,
    numeralType: labelFeature(["CARDINAL", "ORDINAL", "MULTIPLICATIVE", "FRACTIONAL"]),
  }).strict(),
]).superRefine((g, ctx) => {
  if (g.partOfSpeech !== "VERB") return;
  const invalid = (message: string) => ctx.addIssue({ code: "custom", message });
  if (g.verbForm.state === "NOT_APPLICABLE") invalid("A verb requires a known or unknown verb form");
  if (g.verbForm.state !== "KNOWN") return;
  if (g.verbForm.value !== "FINITE") {
    if ([g.mood, g.tense, g.person].some(f => f.state !== "NOT_APPLICABLE")) {
      invalid("Nonfinite forms have no finite mood, tense or person");
    }
  } else {
    if (g.mood.state === "NOT_APPLICABLE") invalid("Finite mood cannot be not applicable");
    if (g.mood.state === "KNOWN" && g.mood.value === "IMPERATIVE") {
      if (g.tense.state !== "NOT_APPLICABLE") invalid("Imperative tense is not applicable");
    } else if (g.tense.state === "NOT_APPLICABLE") invalid("Finite nonimperative tense cannot be not applicable");
    if (g.mood.state === "KNOWN" && g.mood.value === "SUBJUNCTIVE" && g.tense.state === "KNOWN" &&
        ["PRETERITE", "PAST_ANTERIOR", "CONDITIONAL", "CONDITIONAL_PERFECT"].includes(g.tense.value)) {
      invalid("Invalid subjunctive tense combination");
    }
  }
});

// Sense-specific lexical properties; contextual reflexivity is not an entry-wide flag.
export const lexicalPropertiesSchema = z.object({
  verbClass: feature(z.enum(["TRANSITIVE", "INTRANSITIVE", "PRONOMINAL", "COPULATIVE", "IMPERSONAL"])),
}).strict();

export type Grammar = z.infer<typeof grammarSchema>;
export function lexicalKey(value: string): string {
  return text.parse(value).normalize("NFC").toLocaleLowerCase("es");
}
export const selectionSchema = z.object({ automaticSelected: z.boolean(), ownerOverride: ownerOverrideSchema }).strict();
export function isSelected(value: z.infer<typeof selectionSchema>): boolean {
  const row = selectionSchema.parse(value);
  return row.ownerOverride === "INCLUDE" || (row.ownerOverride === "INHERIT" && row.automaticSelected);
}
