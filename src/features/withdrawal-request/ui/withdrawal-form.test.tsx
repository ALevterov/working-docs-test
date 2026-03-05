import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi, beforeEach } from "vitest";

import * as withdrawalsApi from "@/entities/withdrawal/api/withdrawals-api";
import { useWithdrawStore } from "@/features/withdrawal-request/model/withdraw-store";
import { ApiError } from "@/shared/api/http";
import { WithdrawWidget } from "@/widgets/withdraw/ui/withdraw-widget";

vi.mock("@/entities/withdrawal/api/withdrawals-api", () => ({
  createWithdrawal: vi.fn(),
  getWithdrawalById: vi.fn(),
}));

const mockedCreateWithdrawal = vi.mocked(withdrawalsApi.createWithdrawal);
const mockedGetWithdrawalById = vi.mocked(withdrawalsApi.getWithdrawalById);

const fillValidForm = async () => {
  const user = userEvent.setup();

  await user.type(screen.getByPlaceholderText("500.00"), "250.75");
  await user.type(screen.getByPlaceholderText("TR8f4v..."), "TD9k3TestDestination");
  await user.click(screen.getByRole("checkbox"));
};

describe("Withdrawal flow", () => {
  beforeEach(() => {
    useWithdrawStore.getState().resetState();
    window.localStorage.clear();
    vi.clearAllMocks();
  });

  it("handles happy-path submit", async () => {
    mockedCreateWithdrawal.mockResolvedValue({ id: "withdraw-1" });
    mockedGetWithdrawalById.mockResolvedValue({
      id: "withdraw-1",
      amount: 250.75,
      currency: "USDT",
      destination: "TD9k3TestDestination",
      status: "pending",
      createdAt: "2026-03-05T09:00:00.000Z",
    });

    render(<WithdrawWidget />);

    await fillValidForm();
    await userEvent.setup().click(screen.getByRole("button", { name: "Create Withdrawal" }));

    await waitFor(() => {
      expect(mockedCreateWithdrawal).toHaveBeenCalledTimes(1);
    });

    expect(mockedGetWithdrawalById).toHaveBeenCalledWith("withdraw-1");
    expect(screen.getByText("Created Request")).toBeInTheDocument();
    expect(screen.getByText("withdraw-1")).toBeInTheDocument();
  });

  it("shows API error message", async () => {
    mockedCreateWithdrawal.mockRejectedValue(
      new ApiError(409, "Request with this idempotency_key already exists."),
    );

    render(<WithdrawWidget />);

    await fillValidForm();
    await userEvent.setup().click(screen.getByRole("button", { name: "Create Withdrawal" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Request with this idempotency_key already exists.");
  });

  it("prevents double submit", async () => {
    let resolveCreate: ((value: { id: string }) => void) | null = null;

    mockedCreateWithdrawal.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveCreate = resolve;
        }),
    );

    mockedGetWithdrawalById.mockResolvedValue({
      id: "withdraw-2",
      amount: 250.75,
      currency: "USDT",
      destination: "TD9k3TestDestination",
      status: "pending",
      createdAt: "2026-03-05T09:00:00.000Z",
    });

    render(<WithdrawWidget />);

    await fillValidForm();

    const form = screen.getByRole("form", { name: "withdraw-form" });
    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(mockedCreateWithdrawal).toHaveBeenCalledTimes(1);

    resolveCreate?.({ id: "withdraw-2" });

    await waitFor(() => {
      expect(mockedGetWithdrawalById).toHaveBeenCalledTimes(1);
    });
  });
});
