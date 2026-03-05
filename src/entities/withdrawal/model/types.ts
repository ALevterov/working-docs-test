export type WithdrawalRequestStatus = "pending" | "processing" | "completed" | "failed";

export interface WithdrawalRequest {
  id: string;
  amount: number;
  currency: "USDT";
  destination: string;
  status: WithdrawalRequestStatus;
  createdAt: string;
}

export interface CreateWithdrawalInput {
  amount: number;
  destination: string;
  idempotencyKey: string;
}
