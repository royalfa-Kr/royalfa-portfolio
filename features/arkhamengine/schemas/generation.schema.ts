import { z } from "zod";
import {
  LIMITS,
  StableIdSchema,
  StateDefinitionsSchema,
  StateKeySchema,
} from "./common.schema";
import { CollectionSnapshotSchema } from "./collection.schema";
import { InvestigatorRosterSchema } from "./investigator.schema";
import {
  GenerationProvenanceSchema,
  ScenarioBlueprintSchema,
} from "./scenario.schema";

export const GenerationErrorCodeSchema = z.enum([
  "INVALID_INPUT",
  "CATALOG_MISMATCH",
  "INVALID_GENERATION",
  "PROVIDER_UNAVAILABLE",
  "GENERATION_TIMEOUT",
  "RATE_LIMITED",
  "ACCESS_DENIED",
  "INTERNAL_ERROR",
]);

export const CampaignGenerationContextSchema = z
  .object({
    campaignId: StableIdSchema,
    stateDefinitions: StateDefinitionsSchema,
    facts: z.record(StateKeySchema, z.boolean()),
    counters: z.record(StateKeySchema, z.number().int()),
    previousScenarioSummary: z
      .object({
        title: z.string().min(1).max(LIMITS.TITLE_MAX),
        resolutionCode: z.string().min(1).max(32),
        resolutionTitle: z.string().min(1).max(LIMITS.TITLE_MAX),
        recordedLogHighlights: z
          .array(z.string().min(1).max(LIMITS.TEXT_SHORT_MAX))
          .max(12),
      })
      .strict()
      .nullable(),
  })
  .strict();

export const GenerateScenarioRequestSchema = z
  .object({
    requestId: StableIdSchema,
    schemaVersion: z.string().min(1).max(32),
    catalogVersion: z.string().min(1).max(32),
    campaignContext: CampaignGenerationContextSchema,
    collectionSnapshot: CollectionSnapshotSchema,
    investigators: InvestigatorRosterSchema,
    tone: z.string().min(LIMITS.TONE_MIN).max(LIMITS.TONE_MAX),
    scenarioOrdinal: z.union([z.literal(1), z.literal(2)]),
  })
  .strict();

export const GenerateScenarioSuccessResponseSchema = z
  .object({
    ok: z.literal(true),
    requestId: StableIdSchema,
    scenario: ScenarioBlueprintSchema,
    generation: GenerationProvenanceSchema,
  })
  .strict();

export const GenerateScenarioErrorResponseSchema = z
  .object({
    ok: z.literal(false),
    requestId: StableIdSchema,
    error: z
      .object({
        code: GenerationErrorCodeSchema,
        message: z.string().min(1).max(LIMITS.TEXT_SHORT_MAX),
        retryable: z.boolean(),
      })
      .strict(),
  })
  .strict();

export const GenerateScenarioResponseSchema = z.discriminatedUnion("ok", [
  GenerateScenarioSuccessResponseSchema,
  GenerateScenarioErrorResponseSchema,
]);

export type GenerationErrorCode = z.infer<typeof GenerationErrorCodeSchema>;
export type CampaignGenerationContext = z.infer<typeof CampaignGenerationContextSchema>;
export type GenerateScenarioRequest = z.infer<typeof GenerateScenarioRequestSchema>;
export type GenerateScenarioSuccessResponse = z.infer<typeof GenerateScenarioSuccessResponseSchema>;
export type GenerateScenarioErrorResponse = z.infer<typeof GenerateScenarioErrorResponseSchema>;
export type GenerateScenarioResponse = z.infer<typeof GenerateScenarioResponseSchema>;