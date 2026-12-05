import { Suspense } from "react";
import { LiveOrdersView } from "@/components/orders/LiveOrdersView";

export default function OrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-[24px] bg-[var(--qruchi-card)]" />
      }
    >
      <LiveOrdersView />
    </Suspense>
  );
}
