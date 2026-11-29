import { z } from "zod";
import { LIMITS, StableIdSchema } from "./common.schema";

function hasUniqueItems(items: string[]): boolean {
  return new Set(items).size === items.length;
}

export const InvestigatorSchema = z
  .object({
    id: StableIdSchema,
    name: z.string().min(1).max(LIMITS.TITLE_MAX).optional(),
    storyTags: z
      .array(StableIdSchema)
      .length(
        LIMITS.STORY_TAGS_EXACT,
        `Cada investigador debe tener exactamente ${LIMITS.STORY_TAGS_EXACT} etiquetas de historia.`
      )
      .refine(hasUniqueItems, {
        message: "Las etiquetas de historia del investigador no pueden repetirse.",
      }),
    deckTraits: z
      .array(StableIdSchema)
      .length(
        LIMITS.DECK_TRAITS_EXACT,
        `Cada investigador debe tener exactamente ${LIMITS.DECK_TRAITS_EXACT} rasgos de mazo.`
      )
      .refine(hasUniqueItems, {
        message: "Los rasgos de mazo del investigador no pueden repetirse.",
      }),
  })
  .strict();

export const InvestigatorRosterSchema = z
  .array(InvestigatorSchema)
  .min(
    LIMITS.INVESTIGATORS_MIN,
    `Debe haber al menos ${LIMITS.INVESTIGATORS_MIN} investigador.`
  )
  .max(
    LIMITS.INVESTIGATORS_MAX,
    `Se permiten como máximo ${LIMITS.INVESTIGATORS_MAX} investigadores.`
  )
  .refine(
    (list) => new Set(list.map((inv) => inv.id)).size === list.length,
    {
      message: "Los identificadores de los investigadores deben ser únicos.",
    }
  );

export type Investigator = z.infer<typeof InvestigatorSchema>;
export type InvestigatorRoster = z.infer<typeof InvestigatorRosterSchema>;