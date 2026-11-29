tu-proyecto/
├── app/
│   ├── layout.tsx                         # Existente: no reemplazar
│   ├── globals.css                        # Existente
│   │
│   ├── apps/
│   │   └── tools/
│   │       └── arkhamengine/
│   │           ├── layout.tsx             # Shell y provider de la herramienta
│   │           ├── page.tsx               # Inicio: campañas y acciones
│   │           ├── loading.tsx
│   │           ├── error.tsx
│   │           ├── new/
│   │           │   └── page.tsx           # Configurador
│   │           └── campaigns/
│   │               └── [campaignId]/
│   │                   ├── page.tsx       # Resumen y logbook
│   │                   └── scenarios/
│   │                       └── [scenarioId]/
│   │                           └── page.tsx
│   │
│   └── api/
│       └── arkhamengine/
│           └── generate/
│               └── route.ts
│
├── features/
│   └── arkhamengine/
│       ├── components/
│       │   ├── shell/
│       │   │   └── AppShell.tsx
│       │   ├── collection/
│       │   │   └── CollectionSelector.tsx
│       │   ├── configurator/
│       │   │   ├── CampaignConfigurator.tsx
│       │   │   └── InvestigatorEditor.tsx
│       │   ├── campaign/
│       │   │   ├── CampaignDashboard.tsx
│       │   │   └── Logbook.tsx
│       │   ├── scenario/
│       │   │   ├── ScenarioBoard.tsx
│       │   │   ├── SetupChecklist.tsx
│       │   │   ├── ActCard.tsx
│       │   │   ├── AgendaCard.tsx
│       │   │   ├── DecisionPanel.tsx
│       │   │   └── ResolutionPanel.tsx
│       │   └── shared/
│       │       ├── SaveStatus.tsx
│       │       └── ConfirmActionDialog.tsx
│       │
│       ├── schemas/
│       │   ├── common.schema.ts
│       │   ├── investigator.schema.ts
│       │   ├── collection.schema.ts
│       │   ├── generation.schema.ts
│       │   ├── scenario.schema.ts
│       │   ├── campaign.schema.ts
│       │   ├── event.schema.ts
│       │   └── backup.schema.ts
│       │
│       ├── catalogs/
│       │   ├── story-tags.ts
│       │   ├── deck-traits.ts
│       │   ├── products.ts
│       │   ├── cards.ts
│       │   └── catalog-version.ts
│       │
│       ├── engine/
│       │   ├── commands.ts
│       │   ├── reducer.ts
│       │   ├── conditions.ts
│       │   ├── effects.ts
│       │   ├── transitions.ts
│       │   └── validate-scenario.ts
│       │
│       ├── application/
│       │   ├── create-campaign.ts
│       │   ├── generate-scenario.ts
│       │   ├── execute-command.ts
│       │   └── transfer-campaign.ts
│       │
│       ├── server/
│       │   ├── env.ts
│       │   ├── generation-service.ts
│       │   ├── generation-provider.ts
│       │   ├── gemini-provider.ts
│       │   ├── mock-provider.ts
│       │   ├── prompt-builder.ts
│       │   └── request-policy.ts
│       │
│       ├── persistence/
│       │   ├── database.ts
│       │   ├── migrations.ts
│       │   ├── campaign-repository.ts
│       │   ├── scenario-repository.ts
│       │   └── event-repository.ts
│       │
│       ├── store/
│       │   ├── create-engine-store.ts
│       │   └── EngineProvider.tsx
│       │
│       ├── hooks/
│       │   ├── use-campaign.ts
│       │   └── use-generation.ts
│       │
│       ├── fixtures/
│       │   ├── valid-generation-input.json
│       │   ├── valid-scenario.json
│       │   └── invalid-scenario.json
│       │
│       └── tests/
│           ├── schemas.test.ts
│           ├── reducer.test.ts
│           ├── transitions.test.ts
│           ├── persistence.test.ts
│           └── generation.test.ts
│
├── components/
│   └── ui/                                # Primitivas compartidas del sitio
│
├── lib/
│   └── shared/                            # Solo utilidades realmente compartidas
│
├── public/
│   └── arkhamengine/
│       └── .gitkeep
│
├── docs/
│   └── arkhamengine/
│       ├── PRD.md
│       ├── STATE.md
│       ├── ARCHITECTURE.md
│       ├── TASKS.md
│       ├── UI_RULES.md
│       └── DB_SCHEMA.md
│
├── e2e/
│   └── arkhamengine/
│       └── campaign-flow.spec.ts
│
├── scripts/
│   └── scaffold-arkhamengine.mjs
│
├── .env.example
├── package.json                           # Existente: modificar, no reemplazar
└── [archivo de lock existente]