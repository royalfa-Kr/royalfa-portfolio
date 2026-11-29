import { z } from "zod";

/**
 * Versiones de contrato vigentes para el MVP v0.1
 */
export const SCHEMA_VERSION = "0.1.0" as const;
export const ENGINE_VERSION = "0.1.0" as const;
export const BACKUP_FORMAT_ID = "mythos-weaver-backup" as const;
export const BACKUP_FORMAT_VERSION = 1 as const;

/**
 * Límites explícitos del MVP (PRD, Arquitectura y Esquema de Persistencia)
 */
export const LIMITS = {
  ID_MIN: 1,
  ID_MAX: 64,
  KEY_MIN: 1,
  KEY_MAX: 64,
  TITLE_MIN: 1,
  TITLE_MAX: 120,
  TONE_MIN: 1,
  TONE_MAX: 500,
  TEXT_SHORT_MAX: 300,
  TEXT_LONG_MAX: 2500,
  NOTE_MAX: 1000,
  INVESTIGATORS_MIN: 1,
  INVESTIGATORS_MAX: 4,
  STORY_TAGS_EXACT: 3,
  DECK_TRAITS_EXACT: 2,
  ACTS_MIN: 2,
  ACTS_MAX: 3,
  AGENDAS_MIN: 2,
  AGENDAS_MAX: 3,
  CONDITION_MAX_DEPTH: 3,
  CONDITION_MAX_CHILDREN: 8,
  EFFECTS_PER_ACTION_MAX: 10,
  MAX_BACKUP_BYTES: 2 * 1024 * 1024, // 2 MB
} as const;

/**
 * Identificador estable (alfanumérico, guiones y guiones bajos; sin rutas ni espacios)
 */
export const StableIdSchema = z
  .string()
  .min(LIMITS.ID_MIN, "El identificador no puede estar vacío.")
  .max(LIMITS.ID_MAX, `El identificador excede ${LIMITS.ID_MAX} caracteres.`)
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    "El identificador solo puede contener letras, números, guiones (-) y guiones bajos (_)."
  );

/**
 * Clave declarada de estado (prohíbe puntos o corchetes para evitar acceso a rutas arbitrarias)
 */
const RESERVED_KEYS = new Set([
  "__proto__",
  "constructor",
  "prototype",
  "toString",
  "valueOf",
]);

export const StateKeySchema = z
  .string()
  .min(LIMITS.KEY_MIN, "La clave de estado no puede estar vacía.")
  .max(LIMITS.KEY_MAX, `La clave de estado excede ${LIMITS.KEY_MAX} caracteres.`)
  .regex(
    /^[a-zA-Z][a-zA-Z0-9_-]*$/,
    "La clave debe iniciar con letra y contener solo letras, números, '-' o '_'."
  )
  .refine((val) => !RESERVED_KEYS.has(val), {
    message: "Clave reservada no permitida.",
  });

/**
 * Fecha ISO 8601 en UTC
 */
export const IsoUtcDateTimeSchema = z.string().datetime({ offset: false });

/**
 * Definiciones de estado permitidas (StateDefinitions)
 * Incluye valores iniciales y cotas para soportar fusión aditiva sin mutar definiciones previas.
 */
export const FlagDefinitionSchema = z
  .object({
    type: z.literal("boolean"),
    initialValue: z.boolean(),
    description: z.string().max(LIMITS.TEXT_SHORT_MAX).optional(),
  })
  .strict();

export const CounterDefinitionSchema = z
  .object({
    type: z.literal("integer"),
    initialValue: z.number().int(),
    min: z.number().int(),
    max: z.number().int(),
    description: z.string().max(LIMITS.TEXT_SHORT_MAX).optional(),
  })
  .strict()
  .refine((data) => data.min <= data.max, {
    message: "El valor mínimo del contador no puede superar al máximo.",
    path: ["min"],
  })
  .refine(
    (data) =>
      data.initialValue >= data.min && data.initialValue <= data.max,
    {
      message: "El valor inicial del contador debe estar dentro de [min, max].",
      path: ["initialValue"],
    }
  );

export const LogEntryDefinitionSchema = z
  .object({
    kind: z.enum(["fact", "decision", "result"]),
    maxLength: z.number().int().min(1).max(LIMITS.TEXT_LONG_MAX).default(500),
    description: z.string().max(LIMITS.TEXT_SHORT_MAX).optional(),
  })
  .strict();

export const StateDefinitionsSchema = z
  .object({
    flags: z.record(StateKeySchema, FlagDefinitionSchema),
    counters: z.record(StateKeySchema, CounterDefinitionSchema),
    logEntries: z.record(StateKeySchema, LogEntryDefinitionSchema),
  })
  .strict();

export type FlagDefinition = z.infer<typeof FlagDefinitionSchema>;
export type CounterDefinition = z.infer<typeof CounterDefinitionSchema>;
export type LogEntryDefinition = z.infer<typeof LogEntryDefinitionSchema>;
export type StateDefinitions = z.infer<typeof StateDefinitionsSchema>;

/**
 * Condiciones tipadas permitidas (con profundidad acotada para evitar recursión infinita)
 */
const LeafConditionSchema = z.discriminatedUnion("op", [
  z
    .object({
      op: z.literal("flagEquals"),
      key: StateKeySchema,
      value: z.boolean(),
    })
    .strict(),
  z
    .object({
      op: z.literal("counterAtLeast"),
      key: StateKeySchema,
      value: z.number().int(),
    })
    .strict(),
  z
    .object({
      op: z.literal("counterAtMost"),
      key: StateKeySchema,
      value: z.number().int(),
    })
    .strict(),
  z
    .object({
      op: z.literal("choiceEquals"),
      decisionId: StableIdSchema,
      choiceId: StableIdSchema,
    })
    .strict(),
]);

function buildConditionSchema(depth: number): z.ZodType<Condition> {
  if (depth <= 1) {
    return LeafConditionSchema;
  }
  const child = z.lazy(() => buildConditionSchema(depth - 1));
  return z.union([
    LeafConditionSchema,
    z
      .object({
        op: z.literal("all"),
        conditions: z
          .array(child)
          .min(1)
          .max(LIMITS.CONDITION_MAX_CHILDREN),
      })
      .strict(),
    z
      .object({
        op: z.literal("any"),
        conditions: z
          .array(child)
          .min(1)
          .max(LIMITS.CONDITION_MAX_CHILDREN),
      })
      .strict(),
  ]);
}

export type Condition =
  | { op: "flagEquals"; key: string; value: boolean }
  | { op: "counterAtLeast"; key: string; value: number }
  | { op: "counterAtMost"; key: string; value: number }
  | { op: "choiceEquals"; decisionId: string; choiceId: string }
  | { op: "all"; conditions: Condition[] }
  | { op: "any"; conditions: Condition[] };

export const ConditionSchema: z.ZodType<Condition> = buildConditionSchema(
  LIMITS.CONDITION_MAX_DEPTH
);

/**
 * Efectos permitidos sobre el estado de campaña (unión discriminada)
 */
export const StateEffectSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("setFlag"),
      key: StateKeySchema,
      value: z.boolean(),
    })
    .strict(),
  z
    .object({
      type: z.literal("incrementCounter"),
      key: StateKeySchema,
      amount: z.number().int().refine((n) => n !== 0, {
        message: "El incremento del contador no puede ser 0.",
      }),
    })
    .strict(),
  z
    .object({
      type: z.literal("appendLog"),
      entryKey: StateKeySchema,
      text: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    })
    .strict(),
]);

export type StateEffect = z.infer<typeof StateEffectSchema>;