import { z } from "zod";
import { IsoUtcDateTimeSchema, LIMITS, StableIdSchema } from "./common.schema";

export const ProductSelectionSchema = z
  .object({
    productId: StableIdSchema,
    quantity: z.number().int().min(1).max(10),
  })
  .strict();

export const CardQuantityOverrideSchema = z
  .object({
    cardCode: StableIdSchema,
    quantity: z.number().int().min(0).max(99),
  })
  .strict();

export const AvailableCardSchema = z
  .object({
    cardCode: StableIdSchema,
    quantity: z.number().int().min(0).max(99),
  })
  .strict();

export const CollectionProfileSchema = z
  .object({
    id: StableIdSchema,
    name: z.string().min(LIMITS.TITLE_MIN).max(LIMITS.TITLE_MAX),
    catalogVersion: z.string().min(1).max(32),
    products: z
      .array(ProductSelectionSchema)
      .min(1, "Selecciona al menos un producto en el perfil de colección.")
      .refine(
        (items) => new Set(items.map((p) => p.productId)).size === items.length,
        { message: "No se permiten productos duplicados en el perfil." }
      ),
    cardOverrides: z
      .array(CardQuantityOverrideSchema)
      .refine(
        (items) => new Set(items.map((c) => c.cardCode)).size === items.length,
        { message: "No se permiten overrides duplicados para la misma carta." }
      ),
    createdAt: IsoUtcDateTimeSchema,
    updatedAt: IsoUtcDateTimeSchema,
  })
  .strict();

export const CollectionSnapshotSchema = z
  .object({
    catalogVersion: z.string().min(1).max(32),
    availableCards: z
      .array(AvailableCardSchema)
      .min(1, "La instantánea de colección debe incluir al menos una carta disponible.")
      .refine(
        (items) => new Set(items.map((c) => c.cardCode)).size === items.length,
        { message: "No se permiten códigos de carta duplicados en la instantánea." }
      ),
  })
  .strict();

export type ProductSelection = z.infer<typeof ProductSelectionSchema>;
export type CardQuantityOverride = z.infer<typeof CardQuantityOverrideSchema>;
export type AvailableCard = z.infer<typeof AvailableCardSchema>;
export type CollectionProfile = z.infer<typeof CollectionProfileSchema>;
export type CollectionSnapshot = z.infer<typeof CollectionSnapshotSchema>;