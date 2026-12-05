"use client";

import { use, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { MockOrder } from "@/types";
import { useOrdersStore } from "@/stores/orders-store";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useNotificationStore } from "@/stores/notification-store";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobLink } from "@/components/ui/BlobButton";
import { OrderSlipContent } from "@/components/orders/OrderSlipContent";
import { RejectOrderModal } from "@/components/orders/RejectOrderModal";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const orders = useOrdersStore((s) => s.orders);
  const confirmOrder = useOrdersStore((s) => s.confirmOrder);
  const rejectOrder = useOrdersStore((s) => s.rejectOrder);
  const restaurants = useRestaurantStore((s) => s.restaurants);
  const pushToast = useNotificationStore((s) => s.pushToast);

  const [rejectTarget, setRejectTarget] = useState<MockOrder | null>(null);

  const order = orders.find((o) => o.orderId === orderId);
  const restaurant =
    restaurants.find((r) => r.id === order?.restaurantId) ?? restaurants[0];

  if (!order) {
    return (
      <div className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-10 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-[var(--qruchi-text-primary)]">
          Order not found
        </h2>
        <p className="text-sm text-[var(--qruchi-text-secondary)]">
          The requested mock order ID ({orderId}) does not exist in the current local store.
        </p>
        <BlobLink href="/orders" variant="primary" className="h-11 rounded-xl px-5 text-sm font-semibold">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Live Orders</span>
        </BlobLink>
      </div>
    );
  }

  const handleConfirm = (id: string) => {
    const ok = confirmOrder(id);
    if (ok) {
      pushToast({
        title: `Token #${order.tokenNumber} Confirmed`,
        description: "Order moved to Confirmed • Awaiting Payment (Demo).",
        tone: "success",
      });
    }
  };

  const handleConfirmReject = (id: string, reason: string) => {
    const ok = rejectOrder(id, reason);
    if (ok) {
      pushToast({
        title: `Token #${order.tokenNumber} Rejected`,
        description: reason,
        tone: "warning",
      });
    }
  };

  return (
    <FadeUp className="mx-auto max-w-3xl space-y-4">
      <div className="no-print flex items-center justify-between">
        <Link
          href="/orders"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3.5 py-2 text-xs font-bold text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Live Orders</span>
        </Link>
      </div>

      <div className="rounded-[26px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 sm:p-6 shadow-[var(--qruchi-shadow)]">
        <OrderSlipContent
          order={order}
          currency={restaurant.currency}
          onConfirmOrder={handleConfirm}
          onOpenRejectModal={(o) => setRejectTarget(o)}
        />
      </div>

      <RejectOrderModal
        order={rejectTarget}
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        onConfirmReject={handleConfirmReject}
      />
    </FadeUp>
  );
}
