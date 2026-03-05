import { WithdrawWidget } from "@/widgets/withdraw/ui/withdraw-widget";

import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.page}>
      <div className={styles.backdrop} aria-hidden="true" />
      <section className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Payments Console</p>
          <h1>USDT Withdrawal Request</h1>
          <p>Resilient flow with idempotent submit, conflict handling and network retry.</p>
        </header>

        <WithdrawWidget />
      </section>
    </main>
  );
}
