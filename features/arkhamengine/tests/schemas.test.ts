import assert from "node:assert/strict";
import {
  StateKeySchema,
  ConditionSchema,
  StateEffectSchema,
  BACKUP_FORMAT_ID,
  BACKUP_FORMAT_VERSION,
  SCHEMA_VERSION,
  ENGINE_VERSION,
} from "../schemas/common.schema";
import { InvestigatorRosterSchema } from "../schemas/investigator.schema";
import { mergeStateDefinitionsAdditive } from "../schemas/campaign.schema";
import { CampaignBackupSchema } from "../schemas/backup.schema";

function runSchemaTests() {
  // 1. Investigadores: 3 storyTags y 2 deckTraits únicos
  const validRoster = InvestigatorRosterSchema.safeParse([
    {
      id: "inv_1",
      name: "Investigador 1",
      storyTags: ["tag_scholar", "tag_haunted", "tag_debt"],
      deckTraits: ["trait_seeker", "trait_relics"],
    },
  ]);
  assert.equal(validRoster.success, true, "El equipo válido debe aprobarse");

  // Inválido: etiquetas duplicadas
  const dupTagRoster = InvestigatorRosterSchema.safeParse([
    {
      id: "inv_1",
      storyTags: ["tag_scholar", "tag_scholar", "tag_debt"],
      deckTraits: ["trait_seeker", "trait_relics"],
    },
  ]);
  assert.equal(dupTagRoster.success, false, "Debe rechazar etiquetas repetidas");

  // Inválido: más de 4 investigadores
  const fiveInvRoster = InvestigatorRosterSchema.safeParse(
    Array.from({ length: 5 }, (_, i) => ({
      id: `inv_${i + 1}`,
      storyTags: ["t1", "t2", "t3"],
      deckTraits: ["d1", "d2"],
    }))
  );
  assert.equal(fiveInvRoster.success, false, "Debe rechazar más de 4 investigadores");

  // 2. Claves de estado: rechazar rutas de objeto y claves reservadas
  assert.equal(StateKeySchema.safeParse("cult_alert").success, true);
  assert.equal(StateKeySchema.safeParse("campaign.facts.hack").success, false);
  assert.equal(StateKeySchema.safeParse("__proto__").success, false);

  // 3. Efectos permitidos: unión discriminada
  assert.equal(
    StateEffectSchema.safeParse({
      type: "incrementCounter",
      key: "doom_whisper",
      amount: 1,
    }).success,
    true
  );
  assert.equal(
    StateEffectSchema.safeParse({
      type: "evalCode",
      code: "alert(1)",
    }).success,
    false
  );

  // 4. Condiciones anidadas dentro del límite de profundidad (<= 3)
  const validNestedCondition = ConditionSchema.safeParse({
    op: "all",
    conditions: [
      { op: "flagEquals", key: "found_diary", value: true },
      {
        op: "any",
        conditions: [
          { op: "counterAtLeast", key: "clues_secured", value: 3 },
          { op: "choiceEquals", decisionId: "dec_1", choiceId: "choice_a" },
        ],
      },
    ],
  });
  assert.equal(validNestedCondition.success, true);

  // 5. Fusión aditiva de StateDefinitions
  const baseDefs = {
    flags: { ritual_broken: { type: "boolean" as const, initialValue: false } },
    counters: { suspicion: { type: "integer" as const, initialValue: 0, min: 0, max: 10 } },
    logEntries: {},
  };

  // 5a. Clave idéntica no reinicializa valor actual (true / 4) + añade nueva clave
  const okMerge = mergeStateDefinitionsAdditive(
    baseDefs,
    {
      flags: {
        ritual_broken: { type: "boolean", initialValue: false },
        ward_placed: { type: "boolean", initialValue: true },
      },
      counters: {
        suspicion: { type: "integer", initialValue: 0, min: 0, max: 10 },
      },
      logEntries: {},
    },
    { ritual_broken: true },
    { suspicion: 4 }
  );
  assert.equal(okMerge.ok, true);
  if (okMerge.ok) {
    assert.equal(okMerge.facts.ritual_broken, true, "No debe reinicializar flag existente");
    assert.equal(okMerge.facts.ward_placed, true, "Debe inicializar flag nuevo");
    assert.equal(okMerge.counters.suspicion, 4, "No debe reinicializar contador existente");
  }

  // 5b. Definición incompatible debe rechazarse
  const badMerge = mergeStateDefinitionsAdditive(
    baseDefs,
    {
      flags: {},
      counters: {
        suspicion: { type: "integer", initialValue: 0, min: 0, max: 5 }, // cambia max
      },
      logEntries: {},
    },
    { ritual_broken: true },
    { suspicion: 4 }
  );
  assert.equal(badMerge.ok, false, "Debe rechazar cambio de cotas en contador existente");

  // 6. Respaldo válido e inválido por campaignId cruzado
  const now = "2026-11-28T22:00:00Z";
  const baseBackup = {
    format: BACKUP_FORMAT_ID,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: now,
    campaign: {
      id: "camp_1",
      title: "Sombras en Arkham",
      tone: "Investigación opresiva",
      language: "es" as const,
      status: "active" as const,
      plannedScenarioCount: 2 as const,
      investigators: [
        {
          id: "inv_1",
          storyTags: ["t1", "t2", "t3"],
          deckTraits: ["d1", "d2"],
        },
      ],
      collectionSnapshot: {
        catalogVersion: "0.1.0",
        availableCards: [{ cardCode: "core_001", quantity: 2 }],
      },
      activeScenarioId: null,
      stateDefinitions: { flags: {}, counters: {}, logEntries: {} },
      facts: {},
      counters: {},
      revision: 0,
      schemaVersion: SCHEMA_VERSION,
      engineVersion: ENGINE_VERSION,
      createdAt: now,
      updatedAt: now,
    },
    scenarioDefinitions: [],
    scenarioRuns: [],
    events: [],
    logEntries: [],
  };

  assert.equal(CampaignBackupSchema.safeParse(baseBackup).success, true);

  const mismatchedBackup = {
    ...baseBackup,
    events: [
      {
        id: "ev_1",
        commandId: "cmd_1",
        campaignId: "camp_OTRA",
        scenarioRunId: null,
        sequence: 1,
        type: "CAMPAIGN_CREATED" as const,
        payload: { title: "X", investigatorIds: ["inv_1"] },
        engineVersion: ENGINE_VERSION,
        createdAt: now,
      },
    ],
  };
  assert.equal(
    CampaignBackupSchema.safeParse(mismatchedBackup).success,
    false,
    "Debe rechazar eventos de otra campaña en el respaldo"
  );

  console.log("Todas las pruebas de esquemas T-003 pasaron correctamente.");
}

runSchemaTests();