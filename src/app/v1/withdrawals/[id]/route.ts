import { NextResponse } from "next/server";

import { findWithdrawalRecord } from "@/app/v1/withdrawals/store";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  const record = findWithdrawalRecord(id);

  if (!record) {
    return NextResponse.json(
      {
        message: "Withdrawal request not found.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json({
    id: record.id,
    amount: record.amount,
    currency: record.currency,
    destination: record.destination,
    status: record.status,
    created_at: record.createdAt,
  });
}
