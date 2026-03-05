import type { WithdrawalRequest } from "@/entities/withdrawal/model/types";

const STORAGE_KEY = "withdrawal:last-request";
const FIVE_MINUTES_MS = 5 * 60 * 1000;

interface PersistedWithdrawal {
  expiresAt: number;
  data: WithdrawalRequest;
}

const isClient = () => typeof window !== "undefined";

export function saveLastWithdrawal(withdrawal: WithdrawalRequest): void {
  if (!isClient()) {
    return;
  }

  const payload: PersistedWithdrawal = {
    expiresAt: Date.now() + FIVE_MINUTES_MS,
    data: withdrawal,
  };

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function readLastWithdrawal(): WithdrawalRequest | null {
  if (!isClient()) {
    return null;
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as PersistedWithdrawal;

    if (!parsed.expiresAt || parsed.expiresAt < Date.now()) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return parsed.data;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}
