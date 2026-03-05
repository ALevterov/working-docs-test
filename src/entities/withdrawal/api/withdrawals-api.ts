import type { CreateWithdrawalInput, WithdrawalRequest, WithdrawalRequestStatus } from "@/entities/withdrawal/model/types";
import { requestJson } from "@/shared/api/http";

interface CreateWithdrawalResponseDto {
  id: string;
}

interface WithdrawalResponseDto {
  id: string;
  amount: number;
  currency: "USDT";
  destination: string;
  status: WithdrawalRequestStatus;
  created_at: string;
}

const mapWithdrawal = (dto: WithdrawalResponseDto): WithdrawalRequest => ({
  id: dto.id,
  amount: dto.amount,
  currency: dto.currency,
  destination: dto.destination,
  status: dto.status,
  createdAt: dto.created_at,
});

export async function createWithdrawal(input: CreateWithdrawalInput): Promise<{ id: string }> {
  const response = await requestJson<CreateWithdrawalResponseDto>("/v1/withdrawals", {
    method: "POST",
    body: JSON.stringify({
      amount: input.amount,
      destination: input.destination,
      idempotency_key: input.idempotencyKey,
    }),
  });

  return { id: response.id };
}

export async function getWithdrawalById(id: string): Promise<WithdrawalRequest> {
  const response = await requestJson<WithdrawalResponseDto>(`/v1/withdrawals/${id}`, {
    method: "GET",
  });

  return mapWithdrawal(response);
}
