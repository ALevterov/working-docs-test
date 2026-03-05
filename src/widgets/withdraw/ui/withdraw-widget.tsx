"use client";

import { useEffect } from "react";

import { WithdrawalSummary } from "@/entities/withdrawal/ui/withdrawal-summary";
import { useWithdrawStore } from "@/features/withdrawal-request/model/withdraw-store";
import { WithdrawalForm } from "@/features/withdrawal-request/ui/withdrawal-form";

import styles from "./withdraw-widget.module.css";

export function WithdrawWidget() {
  const latestWithdrawal = useWithdrawStore((state) => state.latestWithdrawal);
  const restoredFromCache = useWithdrawStore((state) => state.restoredFromCache);
  const hydrateFromCache = useWithdrawStore((state) => state.hydrateFromCache);

  useEffect(() => {
    hydrateFromCache();
  }, [hydrateFromCache]);

  return (
    <section className={styles.card}>
      <div className={styles.panelGlow} aria-hidden="true" />
      <WithdrawalForm />
      {latestWithdrawal && (
        <div className={styles.summaryWrap}>
          <WithdrawalSummary withdrawal={latestWithdrawal} restoredFromCache={restoredFromCache} />
        </div>
      )}
    </section>
  );
}
