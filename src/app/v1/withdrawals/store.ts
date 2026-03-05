import { randomUUID } from "node:crypto";

import type { WithdrawalRequestStatus } from "@/entities/withdrawal/model/types";

interface WithdrawalRecord {
  id: string;
  amount: number;
  currency: "USDT";
  destination: string;
  status: WithdrawalRequestStatus;
  createdAt: string;
  idempotencyKey: string;
}

const withdrawalsById = new Map<string, WithdrawalRecord>();
const idempotencyIndex = new Map<string, string>();

const resolveStatus = (createdAt: string): WithdrawalRequestStatus => {
  const ageMs = Date.now() - new Date(createdAt).getTime();

  if (ageMs > 45_000) {
    return "completed";
  }

  if (ageMs > 10_000) {
    return "processing";
  }

  return "pending";
};

export function createWithdrawalRecord(input: {
  amount: number;
  destination: string;
  idempotencyKey: string;
}): { ok: true; id: string } | { ok: false; existingId: string } {
  const existingId = idempotencyIndex.get(input.idempotencyKey);

  if (existingId) {
    return { ok: false, existingId };
  }

  const id = randomUUID();
  const createdAt = new Date().toISOString();

  const record: WithdrawalRecord = {
    id,
    amount: input.amount,
    currency: "USDT",
    destination: input.destination,
    status: "pending",
    createdAt,
    idempotencyKey: input.idempotencyKey,
  };

  withdrawalsById.set(id, record);
  idempotencyIndex.set(input.idempotencyKey, id);

  return { ok: true, id };
}

export function findWithdrawalRecord(id: string): WithdrawalRecord | null {
  const record = withdrawalsById.get(id);

  if (!record) {
    return null;
  }

  const status = resolveStatus(record.createdAt);

  if (status !== record.status) {
    record.status = status;
    withdrawalsById.set(id, record);
  }

  return record;
}
