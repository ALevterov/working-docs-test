import { create } from "zustand";

import { createWithdrawal, getWithdrawalById } from "@/entities/withdrawal/api/withdrawals-api";
import type { WithdrawalRequest } from "@/entities/withdrawal/model/types";
import { ApiError, NetworkError } from "@/shared/api/http";
import { readLastWithdrawal, saveLastWithdrawal } from "@/shared/lib/withdrawal-cache";

export type RequestState = "idle" | "loading" | "success" | "error";

interface WithdrawState {
  amount: string;
  destination: string;
  confirm: boolean;
  requestState: RequestState;
  errorMessage: string | null;
  canRetry: boolean;
  latestWithdrawal: WithdrawalRequest | null;
  activeIdempotencyKey: string | null;
  restoredFromCache: boolean;
  setAmount: (value: string) => void;
  setDestination: (value: string) => void;
  setConfirm: (value: boolean) => void;
  submit: () => Promise<void>;
  retry: () => Promise<void>;
  hydrateFromCache: () => void;
  resetState: () => void;
}

const initialState = {
  amount: "",
  destination: "",
  confirm: false,
  requestState: "idle" as const,
  errorMessage: null,
  canRetry: false,
  latestWithdrawal: null,
  activeIdempotencyKey: null,
  restoredFromCache: false,
};

const parseAmount = (value: string): number => Number.parseFloat(value);

const generateIdempotencyKey = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const isValidAmount = (value: string): boolean => {
  const amount = parseAmount(value);
  return Number.isFinite(amount) && amount > 0;
};

const isValidDestination = (value: string): boolean => value.trim().length >= 4;

const executeSubmission = async (state: WithdrawState, set: (partial: Partial<WithdrawState>) => void) => {
  const idempotencyKey = state.activeIdempotencyKey ?? generateIdempotencyKey();

  set({
    requestState: "loading",
    errorMessage: null,
    canRetry: false,
    activeIdempotencyKey: idempotencyKey,
  });

  try {
    const created = await createWithdrawal({
      amount: parseAmount(state.amount),
      destination: state.destination.trim(),
      idempotencyKey,
    });

    const withdrawal = await getWithdrawalById(created.id);
    saveLastWithdrawal(withdrawal);

    set({
      requestState: "success",
      errorMessage: null,
      canRetry: false,
      latestWithdrawal: withdrawal,
      activeIdempotencyKey: null,
      restoredFromCache: false,
    });
  } catch (error) {
    if (error instanceof NetworkError) {
      set({
        requestState: "error",
        errorMessage: error.message,
        canRetry: true,
      });
      return;
    }

    if (error instanceof ApiError) {
      set({
        requestState: "error",
        errorMessage: error.message,
        canRetry: false,
        activeIdempotencyKey: null,
      });
      return;
    }

    set({
      requestState: "error",
      errorMessage: "Неизвестная ошибка. Попробуйте еще раз.",
      canRetry: false,
      activeIdempotencyKey: null,
    });
  }
};

export const useWithdrawStore = create<WithdrawState>((set, get) => ({
  ...initialState,
  setAmount: (value) => set({ amount: value }),
  setDestination: (value) => set({ destination: value }),
  setConfirm: (value) => set({ confirm: value }),
  submit: async () => {
    const state = get();

    if (state.requestState === "loading") {
      return;
    }

    if (!isValidAmount(state.amount) || !isValidDestination(state.destination) || !state.confirm) {
      set({
        requestState: "error",
        errorMessage: "Проверьте сумму, destination и подтверждение операции.",
        canRetry: false,
      });
      return;
    }

    await executeSubmission(state, set);
  },
  retry: async () => {
    const state = get();

    if (!state.canRetry || state.requestState === "loading") {
      return;
    }

    await executeSubmission(state, set);
  },
  hydrateFromCache: () => {
    const withdrawal = readLastWithdrawal();

    if (!withdrawal) {
      return;
    }

    set({
      latestWithdrawal: withdrawal,
      requestState: "success",
      restoredFromCache: true,
      errorMessage: null,
      canRetry: false,
      activeIdempotencyKey: null,
    });
  },
  resetState: () => set(initialState),
}));

export const selectIsFormValid = (state: WithdrawState): boolean =>
  isValidAmount(state.amount) && isValidDestination(state.destination) && state.confirm;
