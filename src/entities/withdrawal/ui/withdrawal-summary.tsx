"use client";

import type { WithdrawalRequest } from "@/entities/withdrawal/model/types";
import { formatDateTime } from "@/shared/lib/date";

import styles from "./withdrawal-summary.module.css";

const STATUS_LABELS: Record<WithdrawalRequest["status"], string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  failed: "Failed",
};

interface WithdrawalSummaryProps {
  withdrawal: WithdrawalRequest;
  restoredFromCache?: boolean;
}

export function WithdrawalSummary({ withdrawal, restoredFromCache = false }: WithdrawalSummaryProps) {
  return (
    <section className={styles.summary}>
      <div className={styles.headerRow}>
        <h3 className={styles.title}>Created Request</h3>
        <span className={styles.badge} data-status={withdrawal.status}>
          {STATUS_LABELS[withdrawal.status]}
        </span>
      </div>

      {restoredFromCache && (
        <p className={styles.cacheNote}>Recovered from last session (stored for up to 5 minutes).</p>
      )}

      <dl className={styles.grid}>
        <div>
          <dt>ID</dt>
          <dd>{withdrawal.id}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>
            {withdrawal.amount.toFixed(2)} {withdrawal.currency}
          </dd>
        </div>
        <div>
          <dt>Destination</dt>
          <dd>{withdrawal.destination}</dd>
        </div>
        <div>
          <dt>Created at</dt>
          <dd>{formatDateTime(withdrawal.createdAt)}</dd>
        </div>
      </dl>
    </section>
  );
}
