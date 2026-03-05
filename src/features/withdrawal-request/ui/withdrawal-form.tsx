"use client";

import { type FormEvent, useMemo } from "react";

import { selectIsFormValid, useWithdrawStore } from "@/features/withdrawal-request/model/withdraw-store";

import styles from "./withdrawal-form.module.css";

export function WithdrawalForm() {
  const amount = useWithdrawStore((state) => state.amount);
  const destination = useWithdrawStore((state) => state.destination);
  const confirm = useWithdrawStore((state) => state.confirm);
  const requestState = useWithdrawStore((state) => state.requestState);
  const errorMessage = useWithdrawStore((state) => state.errorMessage);
  const canRetry = useWithdrawStore((state) => state.canRetry);
  const setAmount = useWithdrawStore((state) => state.setAmount);
  const setDestination = useWithdrawStore((state) => state.setDestination);
  const setConfirm = useWithdrawStore((state) => state.setConfirm);
  const submit = useWithdrawStore((state) => state.submit);
  const retry = useWithdrawStore((state) => state.retry);

  const isFormValid = useWithdrawStore(selectIsFormValid);
  const isLoading = requestState === "loading";
  const submitDisabled = isLoading || !isFormValid;

  const statusText = useMemo(() => {
    if (requestState === "loading") {
      return "Submitting...";
    }

    if (requestState === "success") {
      return "Request created";
    }

    if (requestState === "error") {
      return "Submission failed";
    }

    return "Ready";
  }, [requestState]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submit();
  };

  return (
    <form aria-label="withdraw-form" className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.headerRow}>
        <h2 className={styles.title}>Withdraw</h2>
        <p className={styles.status} data-state={requestState}>
          {statusText}
        </p>
      </div>

      <label className={styles.field}>
        <span className={styles.label}>Amount (USDT)</span>
        <input
          className={styles.input}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          type="number"
          min="0"
          step="0.01"
          inputMode="decimal"
          placeholder="500.00"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Destination</span>
        <input
          className={styles.input}
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          type="text"
          placeholder="TR8f4v..."
        />
      </label>

      <label className={styles.checkboxRow}>
        <input
          className={styles.checkbox}
          checked={confirm}
          onChange={(event) => setConfirm(event.target.checked)}
          type="checkbox"
        />
        <span>I confirm this withdrawal and destination details.</span>
      </label>

      <button className={styles.submitButton} type="submit" disabled={submitDisabled}>
        {isLoading ? "Submitting..." : "Create Withdrawal"}
      </button>

      {errorMessage && (
        <div className={styles.errorBox} role="alert">
          <p>{errorMessage}</p>
          {canRetry && (
            <button className={styles.retryButton} type="button" onClick={() => void retry()}>
              Retry request
            </button>
          )}
        </div>
      )}
    </form>
  );
}
