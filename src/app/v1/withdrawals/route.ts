import { NextResponse } from "next/server";

import { createWithdrawalRecord } from "@/app/v1/withdrawals/store";

interface CreateWithdrawalBody {
  amount?: unknown;
  destination?: unknown;
  idempotency_key?: unknown;
}

const isValidBody = (body: CreateWithdrawalBody) => {
  const amount = typeof body.amount === "number" ? body.amount : Number.NaN;
  const destination = typeof body.destination === "string" ? body.destination.trim() : "";
  const idempotencyKey = typeof body.idempotency_key === "string" ? body.idempotency_key.trim() : "";

  return {
    amount,
    destination,
    idempotencyKey,
    valid:
      Number.isFinite(amount) && amount > 0 &&
      destination.length >= 4 &&
      idempotencyKey.length >= 8,
  };
};

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as CreateWithdrawalBody;
  const parsed = isValidBody(body);

  if (!parsed.valid) {
    return NextResponse.json(
      {
        message: "Invalid payload. Expected amount > 0, destination and idempotency_key.",
      },
      { status: 400 },
    );
  }

  const created = createWithdrawalRecord({
    amount: parsed.amount,
    destination: parsed.destination,
    idempotencyKey: parsed.idempotencyKey,
  });

  if (!created.ok) {
    return NextResponse.json(
      {
        message: "Request with this idempotency_key already exists.",
        existing_id: created.existingId,
      },
      { status: 409 },
    );
  }

  return NextResponse.json(
    {
      id: created.id,
    },
    { status: 201 },
  );
}
