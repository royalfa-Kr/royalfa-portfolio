import { z } from "zod";
import {
  IsoUtcDateTimeSchema,
  LIMITS,
  StableIdSchema,
  StateEffectSchema,
  StateKeySchema,
} from "./common.schema";
import { ConfirmedResultSchema } from "./scenario.schema";

export const EventTypeSchema = z.enum([
  "CAMPAIGN_CREATED",
  "SCENARIO_ACCEPTED",
  "SCENARIO_STARTED",
  "SETUP_ITEM_CONFIRMED",
  "CARD_BACK_REVEALED",
  "CARD_ADVANCE_CONFIRMED",
  "DECISION_CONFIRMED",
  "RESOLUTION_CONFIRMED",
  "PLAYER_NOTE_ADDED",
  "CAMPAIGN_COMPLETED",
]);

const BaseEventFields = {
  id: StableIdSchema,
  commandId: StableIdSchema,
  campaignId: StableIdSchema,
  scenarioRunId: StableIdSchema.nullable(),
  sequence: z.number().int().min(1),
  engineVersion: z.string().min(1).max(32),
  createdAt: IsoUtcDateTimeSchema,
};

export const DomainEventSchema = z.discriminatedUnion("type", [
  z
    .object({
      ...BaseEventFields,
      type: z.literal("CAMPAIGN_CREATED"),
      payload: z
        .object({
          title: z.string().min(1).max(LIMITS.TITLE_MAX),
          investigatorIds: z.array(StableIdSchema).min(1).max(4),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("SCENARIO_ACCEPTED"),
      payload: z
        .object({
          definitionId: StableIdSchema,
          ordinal: z.union([z.literal(1), z.literal(2)]),
          title: z.string().min(1).max(LIMITS.TITLE_MAX),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("SCENARIO_STARTED"),
      payload: z
        .object({
          definitionId: StableIdSchema,
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("SETUP_ITEM_CONFIRMED"),
      payload: z
        .object({
          stepId: StableIdSchema,
          checked: z.boolean(),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("CARD_BACK_REVEALED"),
      payload: z
        .object({
          cardType: z.enum(["act", "agenda"]),
          cardId: StableIdSchema,
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("CARD_ADVANCE_CONFIRMED"),
      payload: z
        .object({
          cardType: z.enum(["act", "agenda"]),
          cardId: StableIdSchema,
          nextCardId: StableIdSchema.nullable(),
          openedResolutionId: StableIdSchema.nullable(),
          triggeredDecisionId: StableIdSchema.nullable(),
          appliedEffects: z.array(StateEffectSchema),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("DECISION_CONFIRMED"),
      payload: z
        .object({
          decisionId: StableIdSchema,
          choiceId: StableIdSchema,
          appliedEffects: z.array(StateEffectSchema),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("RESOLUTION_CONFIRMED"),
      payload: z
        .object({
          resolutionId: StableIdSchema,
          appliedEffects: z.array(StateEffectSchema),
          results: z.array(ConfirmedResultSchema),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("PLAYER_NOTE_ADDED"),
      payload: z
        .object({
          text: z.string().min(1).max(LIMITS.NOTE_MAX),
        })
        .strict(),
    })
    .strict(),
  z
    .object({
      ...BaseEventFields,
      type: z.literal("CAMPAIGN_COMPLETED"),
      payload: z
        .object({
          finalScenarioId: StableIdSchema,
        })
        .strict(),
    })
    .strict(),
]);

export const LogEntryKindSchema = z.enum(["fact", "decision", "result", "note"]);

export const LogEntryRecordSchema = z
  .object({
    id: StableIdSchema,
    campaignId: StableIdSchema,
    scenarioRunId: StableIdSchema.nullable(),
    sourceEventId: StableIdSchema,
    sequence: z.number().int().min(1),
    position: z.number().int().min(0),
    kind: LogEntryKindSchema,
    entryKey: StateKeySchema.nullable(),
    text: z.string().min(1).max(LIMITS.TEXT_LONG_MAX),
    createdAt: IsoUtcDateTimeSchema,
  })
  .strict();

export type EventType = z.infer<typeof EventTypeSchema>;
export type DomainEvent = z.infer<typeof DomainEventSchema>;
export type LogEntryKind = z.infer<typeof LogEntryKindSchema>;
export type LogEntryRecord = z.infer<typeof LogEntryRecordSchema>;