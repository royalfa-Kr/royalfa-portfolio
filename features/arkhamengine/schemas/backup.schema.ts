import { z } from "zod";
import {
  BACKUP_FORMAT_ID,
  BACKUP_FORMAT_VERSION,
  IsoUtcDateTimeSchema,
} from "./common.schema";
import { CampaignSchema } from "./campaign.schema";
import {
  ScenarioDefinitionSchema,
  ScenarioRunSchema,
} from "./scenario.schema";
import { DomainEventSchema, LogEntryRecordSchema } from "./event.schema";

export const CampaignBackupSchema = z
  .object({
    format: z.literal(BACKUP_FORMAT_ID),
    formatVersion: z.literal(BACKUP_FORMAT_VERSION),
    exportedAt: IsoUtcDateTimeSchema,
    campaign: CampaignSchema,
    scenarioDefinitions: z.array(ScenarioDefinitionSchema).max(2),
    scenarioRuns: z.array(ScenarioRunSchema).max(2),
    events: z.array(DomainEventSchema).max(2000),
    logEntries: z.array(LogEntryRecordSchema).max(5000),
  })
  .strict()
  .superRefine((backup, ctx) => {
    const campaignId = backup.campaign.id;

    for (const def of backup.scenarioDefinitions) {
      if (def.campaignId !== campaignId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `La definición de escenario "${def.id}" no pertenece a la campaña "${campaignId}".`,
          path: ["scenarioDefinitions"],
        });
      }
    }

    const definitionIds = new Set(backup.scenarioDefinitions.map((d) => d.id));
    for (const run of backup.scenarioRuns) {
      if (run.campaignId !== campaignId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `La partida "${run.id}" no pertenece a la campaña "${campaignId}".`,
          path: ["scenarioRuns"],
        });
      }
      if (!definitionIds.has(run.definitionId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `La partida "${run.id}" referencia una definición inexistente ("${run.definitionId}").`,
          path: ["scenarioRuns"],
        });
      }
    }

    for (const ev of backup.events) {
      if (ev.campaignId !== campaignId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `El evento "${ev.id}" no pertenece a la campaña "${campaignId}".`,
          path: ["events"],
        });
      }
    }

    for (const entry of backup.logEntries) {
      if (entry.campaignId !== campaignId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `La entrada de registro "${entry.id}" no pertenece a la campaña "${campaignId}".`,
          path: ["logEntries"],
        });
      }
    }
  });

export type CampaignBackup = z.infer<typeof CampaignBackupSchema>;