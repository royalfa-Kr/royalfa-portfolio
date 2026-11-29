import { z } from "zod";
import {
  ConditionSchema,
  IsoUtcDateTimeSchema,
  LIMITS,
  StableIdSchema,
  StateDefinitionsSchema,
  StateEffectSchema,
  StateKeySchema,
} from "./common.schema";

/**
 * Componentes físicos requeridos y Setup
 */
export const RequiredComponentSchema = z
  .object({
    cardCode: StableIdSchema,
    quantity: z.number().int().min(1).max(99),
    role: z.enum(["location", "enemy", "treachery", "asset", "agenda_proxy", "act_proxy", "other"]),
    narrativeAlias: z.string().min(1).max(LIMITS.TITLE_MAX).optional(),
  })
  .strict();

export const SetupStepSchema = z
  .object({
    id: StableIdSchema,
    order: z.number().int().min(1),
    instruction: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    cardCodes: z.array(StableIdSchema).default([]),
  })
  .strict();

export const LocationNodeSchema = z
  .object({
    id: StableIdSchema,
    cardCode: StableIdSchema,
    narrativeTitle: z.string().min(1).max(LIMITS.TITLE_MAX),
    startsRevealed: z.boolean().default(false),
    connectedTo: z.array(StableIdSchema),
    overlayNote: z.string().max(LIMITS.TEXT_LONG_MAX).optional(),
  })
  .strict();

/**
 * Reglas explícitas del overlay (RF-05)
 */
export const OverlayRuleSchema = z
  .object({
    id: StableIdSchema,
    targetCardCode: StableIdSchema.optional(),
    mode: z.enum(["keep_printed", "ignore_printed", "replace_printed", "additional_rule"]),
    ruleText: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    scope: z.enum(["entire_scenario", "while_act_active", "while_agenda_active", "until_resolved"]),
    scopeTargetId: StableIdSchema.optional(),
  })
  .strict();

/**
 * Actos y Agendas (2 a 3 por secuencia, sin bucles)
 */
export const CardBackOutcomeSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("advance_next"),
      nextCardId: StableIdSchema,
      effects: z.array(StateEffectSchema).max(LIMITS.EFFECTS_PER_ACTION_MAX).default([]),
    })
    .strict(),
  z
    .object({
      kind: z.literal("open_resolution"),
      resolutionId: StableIdSchema,
      effects: z.array(StateEffectSchema).max(LIMITS.EFFECTS_PER_ACTION_MAX).default([]),
    })
    .strict(),
  z
    .object({
      kind: z.literal("trigger_decision"),
      decisionId: StableIdSchema,
      effects: z.array(StateEffectSchema).max(LIMITS.EFFECTS_PER_ACTION_MAX).default([]),
    })
    .strict(),
]);

export const OverlayStoryCardSchema = z
  .object({
    id: StableIdSchema,
    sequenceIndex: z.number().int().min(1).max(3),
    title: z.string().min(1).max(LIMITS.TITLE_MAX),
    frontText: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    physicalRequirements: z.array(z.string().min(1).max(LIMITS.TEXT_SHORT_MAX)).default([]),
    autoAdvanceCondition: ConditionSchema.optional(),
    backTitle: z.string().min(1).max(LIMITS.TITLE_MAX),
    backText: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    outcome: CardBackOutcomeSchema,
  })
  .strict();

/**
 * Hooks personales por investigador (1 beneficio + 1 complicación por investigador)
 */
export const PersonalHookSchema = z
  .object({
    id: StableIdSchema,
    investigatorId: StableIdSchema,
    kind: z.enum(["benefit", "complication"]),
    title: z.string().min(1).max(LIMITS.TITLE_MAX),
    triggerDescription: z.string().min(1).max(LIMITS.TEXT_SHORT_MAX),
    effectText: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    maxUses: z.number().int().min(1).max(20).nullable().default(null),
  })
  .strict();

/**
 * Decisiones y Resoluciones
 */
export const DecisionChoiceSchema = z
  .object({
    id: StableIdSchema,
    label: z.string().min(1).max(LIMITS.TITLE_MAX),
    description: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    condition: ConditionSchema.optional(),
    effects: z.array(StateEffectSchema).max(LIMITS.EFFECTS_PER_ACTION_MAX).default([]),
    nextCardId: StableIdSchema.optional(),
    opensResolutionId: StableIdSchema.optional(),
  })
  .strict();

export const ScenarioDecisionSchema = z
  .object({
    id: StableIdSchema,
    prompt: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    choices: z
      .array(DecisionChoiceSchema)
      .min(2, "Toda decisión debe ofrecer al menos 2 opciones.")
      .max(6),
  })
  .strict();

export const ScenarioResolutionSchema = z
  .object({
    id: StableIdSchema,
    code: z.string().min(1).max(32),
    title: z.string().min(1).max(LIMITS.TITLE_MAX),
    narrativeText: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    physicalInstructions: z.string().max(LIMITS.TEXT_LONG_MAX).optional(),
    effects: z.array(StateEffectSchema).max(LIMITS.EFFECTS_PER_ACTION_MAX).default([]),
  })
  .strict();

/**
 * Blueprint completo del escenario
 */
export const ScenarioBlueprintSchema = z
  .object({
    title: z.string().min(LIMITS.TITLE_MIN).max(LIMITS.TITLE_MAX),
    subtitle: z.string().max(LIMITS.TITLE_MAX).optional(),
    introductionText: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    requiredComponents: z.array(RequiredComponentSchema).min(1),
    setupSteps: z.array(SetupStepSchema).min(1),
    locations: z.array(LocationNodeSchema).min(1),
    overlayRules: z.array(OverlayRuleSchema).default([]),
    acts: z
      .array(OverlayStoryCardSchema)
      .min(LIMITS.ACTS_MIN)
      .max(LIMITS.ACTS_MAX),
    agendas: z
      .array(OverlayStoryCardSchema)
      .min(LIMITS.AGENDAS_MIN)
      .max(LIMITS.AGENDAS_MAX),
    personalHooks: z.array(PersonalHookSchema),
    decisions: z.array(ScenarioDecisionSchema).default([]),
    resolutions: z.array(ScenarioResolutionSchema).min(1),
    stateDefinitions: StateDefinitionsSchema,
  })
  .strict();

/**
 * Procedencia de generación (sin guardar el prompt completo por defecto)
 */
export const GenerationProvenanceSchema = z
  .object({
    provider: z.enum(["fixture", "gemini"]),
    model: z.string().min(1).max(120).nullable(),
    promptVersion: z.string().min(1).max(32),
    requestId: StableIdSchema,
    generatedAt: IsoUtcDateTimeSchema,
    usage: z
      .object({
        inputTokens: z.number().int().min(0).optional(),
        outputTokens: z.number().int().min(0).optional(),
        totalTokens: z.number().int().min(0).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();

/**
 * Definición persistida e inmutable de escenario (store: scenarioDefinitions)
 */
export const ScenarioDefinitionSchema = z
  .object({
    id: StableIdSchema,
    campaignId: StableIdSchema,
    ordinal: z.union([z.literal(1), z.literal(2)]),
    schemaVersion: z.string().min(1).max(32),
    engineVersion: z.string().min(1).max(32),
    catalogVersion: z.string().min(1).max(32),
    blueprint: ScenarioBlueprintSchema,
    provenance: GenerationProvenanceSchema,
    createdAt: IsoUtcDateTimeSchema,
  })
  .strict();

/**
 * Estado en ejecución de una partida (store: scenarioRuns)
 */
export const HookRuntimeStateSchema = z
  .object({
    hookId: StableIdSchema,
    usesRemaining: z.number().int().min(0).nullable(),
    exhausted: z.boolean(),
  })
  .strict();

export const ConfirmedResultSchema = z.discriminatedUnion("type", [
  z
    .object({
      type: z.literal("resolution"),
      resolutionId: StableIdSchema,
      code: z.string().min(1).max(32),
      title: z.string().min(1).max(LIMITS.TITLE_MAX),
    })
    .strict(),
  z
    .object({
      type: z.literal("flag_recorded"),
      key: StateKeySchema,
      value: z.boolean(),
    })
    .strict(),
  z
    .object({
      type: z.literal("counter_recorded"),
      key: StateKeySchema,
      value: z.number().int(),
    })
    .strict(),
]);

export const ScenarioRunSchema = z
  .object({
    id: StableIdSchema,
    campaignId: StableIdSchema,
    definitionId: StableIdSchema,
    status: z.enum(["ready", "playing", "awaiting_resolution", "resolved"]),
    setupChecks: z.record(StableIdSchema, z.boolean()),
    activeActId: StableIdSchema,
    activeAgendaId: StableIdSchema,
    revealedBackIds: z.array(StableIdSchema),
    completedStepIds: z.array(StableIdSchema),
    pendingDecisionId: StableIdSchema.nullable(),
    selectedChoices: z.record(StableIdSchema, StableIdSchema),
    hookStates: z.record(StableIdSchema, HookRuntimeStateSchema),
    resolutionId: StableIdSchema.nullable(),
    results: z.array(ConfirmedResultSchema),
    revision: z.number().int().min(0),
    startedAt: IsoUtcDateTimeSchema.nullable(),
    resolvedAt: IsoUtcDateTimeSchema.nullable(),
    updatedAt: IsoUtcDateTimeSchema,
  })
  .strict();

export type RequiredComponent = z.infer<typeof RequiredComponentSchema>;
export type SetupStep = z.infer<typeof SetupStepSchema>;
export type LocationNode = z.infer<typeof LocationNodeSchema>;
export type OverlayRule = z.infer<typeof OverlayRuleSchema>;
export type CardBackOutcome = z.infer<typeof CardBackOutcomeSchema>;
export type OverlayStoryCard = z.infer<typeof OverlayStoryCardSchema>;
export type PersonalHook = z.infer<typeof PersonalHookSchema>;
export type DecisionChoice = z.infer<typeof DecisionChoiceSchema>;
export type ScenarioDecision = z.infer<typeof ScenarioDecisionSchema>;
export type ScenarioResolution = z.infer<typeof ScenarioResolutionSchema>;
export type ScenarioBlueprint = z.infer<typeof ScenarioBlueprintSchema>;
export type GenerationProvenance = z.infer<typeof GenerationProvenanceSchema>;
export type ScenarioDefinition = z.infer<typeof ScenarioDefinitionSchema>;
export type HookRuntimeState = z.infer<typeof HookRuntimeStateSchema>;
export type ConfirmedResult = z.infer<typeof ConfirmedResultSchema>;
export type ScenarioRun = z.infer<typeof ScenarioRunSchema>;