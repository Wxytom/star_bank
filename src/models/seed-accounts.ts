import type { Account } from "./account.js";

const SEED_CREATED_AT = "2026-01-01T00:00:00.000Z";

/** Contas de exemplo com UUIDs e createdAt fixos (BR1.1). */
export const SEED_ACCOUNTS: readonly Account[] = [
  {
    id: "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e01",
    holderName: "Ana Souza",
    balanceCents: 100000,
    createdAt: SEED_CREATED_AT,
    status: "active",
    closedAt: null,
  },
  {
    id: "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e02",
    holderName: "Bruno Lima",
    balanceCents: 50000,
    createdAt: SEED_CREATED_AT,
    status: "active",
    closedAt: null,
  },
  {
    id: "3f1c2a4e-8b7d-4c6a-9e2f-1a2b3c4d5e03",
    holderName: "Carla Dias",
    balanceCents: 0,
    createdAt: SEED_CREATED_AT,
    status: "active",
    closedAt: null,
  },
];
