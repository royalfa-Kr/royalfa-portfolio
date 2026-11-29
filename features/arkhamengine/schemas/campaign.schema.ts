import { z } from "zod";
import {
  IsoUtcDateTimeSchema,
  LIMITS,
  StableIdSchema,
  StateDefinitions,
  StateDefinitionsSchema,
  StateKeySchema,
} from "./common.schema";
import { CollectionSnapshotSchema } from "./collection.schema";
import { InvestigatorRosterSchema } from "./investigator.schema";

export const CampaignStatusSchema = z.enum(["active", "completed", "archived"]);

export const CampaignSchema = z
  .object({
    id: StableIdSchema,
    title: z.string().min(LIMITS.TITLE_MIN).max(LIMITS.TITLE_MAX),
    tone: z.string().min(LIMITS.TONE_MIN).max(LIMITS.TONE_MAX),
    language: z.literal("es"),
    status: CampaignStatusSchema,
    plannedScenarioCount: z.literal(2),
    investigators: InvestigatorRosterSchema,
    collectionSnapshot: CollectionSnapshotSchema,
    activeScenarioId: StableIdSchema.nullable(),
    stateDefinitions: StateDefinitionsSchema,
    facts: z.record(StateKeySchema, z.boolean()),
    counters: z.record(StateKeySchema, z.number().int()),
    revision: z.number().int().min(0),
    schemaVersion: z.string().min(1).max(32),
    engineVersion: z.string().min(1).max(32),
    createdAt: IsoUtcDateTimeSchema,
    updatedAt: IsoUtcDateTimeSchema,
  })
  .strict();

export type CampaignStatus = z.infer<typeof CampaignStatusSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;

/**
 * Resultado de la fusión aditiva de StateDefinitions al aceptar un escenario.
 */
export type StateMergeResult =
  | {
      ok: true;
      stateDefinitions: StateDefinitions;
      facts: Record<string, boolean>;
      counters: Record<string, number>;
    }
  | {
      ok: false;
      reason: string;
      conflictingKey: string;
    };

/**
 * Fusión aditiva estricta de definiciones de estado:
 * - Añade claves nuevas con su definición y valor inicial.
 * - Rechaza cualquier clave existente cuya definición difiera (tipo, cotas o valor inicial).
 * - Declaraciones idénticas son aceptadas sin reinicializar el valor actual en campaña.
 */
export function mergeStateDefinitionsAdditive(
  currentDefs: StateDefinitions,
  incomingDefs: StateDefinitions,
  currentFacts: Record<string, boolean>,
  currentCounters: Record<string, number>
): StateMergeResult {
  const nextFlags = { ...currentDefs.flags };
  const nextCounters = { ...currentDefs.counters };
  const nextLogEntries = { ...currentDefs.logEntries };
  const nextFacts = { ...currentFacts };
  const nextCounterValues = { ...currentCounters };

  // 1. Flags
  for (const [key, def] of Object.entries(incomingDefs.flags)) {
    const existing = nextFlags[key];
    if (existing) {
      if (
        existing.type !== def.type ||
        existing.initialValue !== def.initialValue
      ) {
        return {
          ok: false,
          conflictingKey: key,
          reason: `La clave de flag "${key}" entra en conflicto con una definición previa.`,
        };
      }
      // Idéntica: se conserva sin reinicializar nextFacts[key]
    } else {
      nextFlags[key] = def;
      nextFacts[key] = def.initialValue;
    }
  }

  // 2. Counters
  for (const [key, def] of Object.entries(incomingDefs.counters)) {
    const existing = nextCounters[key];
    if (existing) {
      if (
        existing.type !== def.type ||
        existing.initialValue !== def.initialValue ||
        existing.min !== def.min ||
        existing.max !== def.max
      ) {
        return {
          ok: false,
          conflictingKey: key,
          reason: `La clave de contador "${key}" entra en conflicto con una definición previa.`,
        };
      }
      // Idéntica: se conserva sin reinicializar nextCounterValues[key]
    } else {
      nextCounters[key] = def;
      nextCounterValues[key] = def.initialValue;
    }
  }

  // 3. Log entries
  for (const [key, def] of Object.entries(incomingDefs.logEntries)) {
    const existing = nextLogEntries[key];
    if (existing) {
      if (existing.kind !== def.kind || existing.maxLength !== def.maxLength) {
        return {
          ok: false,
          conflictingKey: key,
          reason: `La entrada de registro "${key}" entra en conflicto con una definición previa.`,
        };
      }
    } else {
      nextLogEntries[key] = def;
    }
  }

  return {
    ok: true,
    stateDefinitions: {
      flags: nextFlags,
      counters: nextCounters,
      logEntries: nextLogEntries,
    },
    facts: nextFacts,
    counters: nextCounterValues,
  };
}