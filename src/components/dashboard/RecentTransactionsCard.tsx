"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import type { CurrencyConfig, MockOrder } from "@/types";
import { formatMinorPrice } from "@/lib/currency";
import { formatTableDisplay } from "@/lib/menu-utils";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/ui/StatusBadge";

export function RecentTransactionsCard({
  orders,
  currency,
}: {
  orders: MockOrder[];
  currency: CurrencyConfig;
}) {
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders
      .slice()
      .sort(
        (a, b) =>
          new Date(b.placedAtIso).getTime() - new Date(a.placedAtIso).getTime()
      )
      .filter((order) => {
        if (paymentFilter !== "all" && order.paymentStatus !== paymentFilter) {
          return false;
        }
        if (!q) return true;
        const tokenMatch = String(order.tokenNumber).includes(q);
        const refMatch = order.orderReference.toLowerCase().includes(q);
        const tableMatch = (order.tableNumber ?? "takeaway")
          .toLowerCase()
          .includes(q);
        return tokenMatch || refMatch || tableMatch;
      })
      .slice(0, 12);
  }, [orders, search, paymentFilter]);

  return (
    <section
      id="recent-transactions"
      aria-label="Recent transactions"
      className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)]"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[var(--qruchi-text-primary)]">
            Recent Transactions
          </h2>
          <p className="mt-0.5 text-xs text-[var(--qruchi-text-secondary)]">
            Showing latest orders within selected date filter
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--qruchi-text-secondary)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search token or table..."
              aria-label="Search recent transactions by token or table"
              className="h-10 w-full sm:w-52 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] pr-3 pl-9 text-xs font-medium text-[var(--qruchi-text-primary)] placeholder:text-[var(--qruchi-text-secondary)]"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            aria-label="Filter transactions by payment status"
            className="h-10 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3 text-xs font-semibold text-[var(--qruchi-text-primary)]"
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid</option>
            <option value="awaiting_payment">Awaiting Payment</option>
            <option value="payment_processing">Processing</option>
            <option value="payment_failed">Failed</option>
            <option value="payment_expired">Expired</option>
            <option value="not_initiated">Not Initiated</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-[var(--qruchi-border)] p-8 text-center text-xs text-[var(--qruchi-text-secondary)]">
          No matching transactions found for this filter.
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="mt-4 hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--qruchi-border)] text-[11px] font-bold uppercase tracking-wider text-[var(--qruchi-text-secondary)]">
                  <th className="py-3 pr-3">Token</th>
                  <th className="py-3 px-3">Date &amp; Time</th>
                  <th className="py-3 px-3">Service / Table</th>
                  <th className="py-3 px-3">Order Total</th>
                  <th className="py-3 px-3">Order Status</th>
                  <th className="py-3 px-3">Payment Status</th>
                  <th className="py-3 pl-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--qruchi-border)]/70">
                {filtered.map((order) => {
                  const formatted = new Date(order.placedAtIso).toLocaleString(
                    "en-IN",
                    {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }
                  );
                  return (
                    <tr
                      key={order.orderId}
                      className="transition-colors hover:bg-[var(--qruchi-bg)]/70"
                    >
                      <td className="py-3 pr-3 font-extrabold text-[var(--qruchi-price)]">
                        #{order.tokenNumber}
                      </td>
                      <td className="py-3 px-3 text-xs text-[var(--qruchi-text-secondary)] whitespace-nowrap">
                        {formatted}
                      </td>
                      <td className="py-3 px-3 text-xs font-semibold text-[var(--qruchi-text-primary)] whitespace-nowrap">
                        {order.serviceMode === "dine-in"
                          ? `Dine-In • ${formatTableDisplay(order.tableNumber)}`
                          : "Takeaway Pickup"}
                      </td>
                      <td className="py-3 px-3 font-bold text-[var(--qruchi-text-primary)] whitespace-nowrap">
                        {formatMinorPrice(order.totalMinor, currency)}
                      </td>
                      <td className="py-3 px-3">
                        <OrderStatusBadge status={order.orderStatus} compact />
                      </td>
                      <td className="py-3 px-3">
                        <PaymentStatusBadge
                          status={order.paymentStatus}
                          orderStatus={order.orderStatus}
                          compact
                        />
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <Link
                          href={`/orders/${order.orderId}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] px-2.5 py-1.5 text-xs font-semibold text-[var(--qruchi-price)] hover:brightness-95"
                        >
                          <span>View</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <ul className="mt-4 space-y-2.5 md:hidden">
            {filtered.map((order) => {
              const formatted = new Date(order.placedAtIso).toLocaleString(
                "en-IN",
                {
                  day: "2-digit",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }
              );
              return (
                <li
                  key={order.orderId}
                  className="rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-[var(--qruchi-price)]">
                      Token #{order.tokenNumber}
                    </span>
                    <span className="text-sm font-extrabold text-[var(--qruchi-text-primary)]">
                      {formatMinorPrice(order.totalMinor, currency)}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--qruchi-text-secondary)]">
                    <span>
                      {order.serviceMode === "dine-in"
                        ? formatTableDisplay(order.tableNumber)
                        : "Takeaway"}
                    </span>
                    <span>{formatted}</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap gap-1.5">
                      <OrderStatusBadge status={order.orderStatus} compact />
                      <PaymentStatusBadge
                        status={order.paymentStatus}
                        orderStatus={order.orderStatus}
                        compact
                      />
                    </div>
                    <Link
                      href={`/orders/${order.orderId}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[var(--qruchi-price)]"
                    >
                      <span>View</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
