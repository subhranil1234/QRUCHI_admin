"use client";

import { useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ImagePlus,
  Info,
  QrCode,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  createDefaultPaymentQrConfig,
  useRestaurantStore,
} from "@/stores/restaurant-store";
import { useNotificationStore } from "@/stores/notification-store";
import { generateDemoQrDataUrl } from "@/lib/qr-demo";
import { formatMinorPrice } from "@/lib/currency";
import { FadeUp } from "@/components/animations/MotionPrimitives";
import { BlobButton } from "@/components/ui/BlobButton";
import { AvailabilitySwitch } from "@/components/ui/AvailabilitySwitch";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { cn } from "@/lib/cn";

const ALLOWED_QR_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
];
const MAX_QR_BYTES = 2 * 1024 * 1024;

export function PaymentQrManagerView() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const paymentQrByRestaurant = useRestaurantStore(
    (s) => s.paymentQrByRestaurant
  );
  const updatePaymentQr = useRestaurantStore((s) => s.updatePaymentQr);
  const pushToast = useNotificationStore((s) => s.pushToast);

  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const savedConfig =
    paymentQrByRestaurant[activeRestaurant.id] ??
    createDefaultPaymentQrConfig(activeRestaurant);

  const [prevRestId, setPrevRestId] = useState(activeRestaurant.id);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(
    savedConfig.qrImageUrl
  );
  const [upiId, setUpiId] = useState(savedConfig.upiId);
  const [payeeName, setPayeeName] = useState(savedConfig.payeeName);
  const [paymentNote, setPaymentNote] = useState(savedConfig.paymentNote);
  const [isEnabled, setIsEnabled] = useState(savedConfig.isEnabled);
  const [isDemoGenerated, setIsDemoGenerated] = useState(
    Boolean(savedConfig.isDemoGenerated)
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  if (activeRestaurant.id !== prevRestId) {
    setPrevRestId(activeRestaurant.id);
    setQrImageUrl(savedConfig.qrImageUrl);
    setUpiId(savedConfig.upiId);
    setPayeeName(savedConfig.payeeName);
    setPaymentNote(savedConfig.paymentNote);
    setIsEnabled(savedConfig.isEnabled);
    setIsDemoGenerated(Boolean(savedConfig.isDemoGenerated));
    setErrorMsg(null);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_QR_TYPES.includes(file.type)) {
      setErrorMsg(
        "Unsupported file format. Upload PNG, JPG, WebP, or SVG for your Payment QR."
      );
      return;
    }

    if (file.size > MAX_QR_BYTES) {
      setErrorMsg(
        "QR image exceeds 2 MB limit for local browser storage. Please choose a smaller image."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setQrImageUrl(reader.result);
        setIsDemoGenerated(false);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateDemoQr = () => {
    const seed = `${activeRestaurant.id}-${upiId || activeRestaurant.name}`;
    const generated = generateDemoQrDataUrl(seed);
    setQrImageUrl(generated);
    setIsDemoGenerated(true);
    setErrorMsg(null);
    pushToast({
      title: "Demo Preview QR generated",
      description:
        "Previewing a placeholder QR. Replace anytime with your real merchant QR image.",
      tone: "info",
    });
  };

  const handleRemoveQr = () => {
    setQrImageUrl(null);
    setIsDemoGenerated(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!upiId.trim() && !qrImageUrl) {
      setErrorMsg(
        "Please upload a Payment QR image or enter a valid UPI ID before saving."
      );
      return;
    }

    setErrorMsg(null);
    updatePaymentQr(activeRestaurant.id, {
      qrImageUrl,
      upiId: upiId.trim(),
      payeeName: payeeName.trim() || activeRestaurant.name,
      paymentNote: paymentNote.trim() || "QRUCHI Order Payment",
      isEnabled,
      isDemoGenerated,
    });

    pushToast({
      title: `Saved Payment QR for ${activeRestaurant.name}`,
      description: isEnabled
        ? "Ready for client-side display after order confirmation (local demo store)."
        : "Saved in paused state — hidden from customer preview.",
      tone: "success",
    });
  };

  const handleCopyPreviewUpi = async () => {
    if (!upiId.trim()) return;
    try {
      await navigator.clipboard.writeText(upiId.trim());
      setCopiedUpi(true);
      window.setTimeout(() => setCopiedUpi(false), 1800);
    } catch {
      // Clipboard might be unavailable in restricted contexts
    }
  };

  return (
    <div className="space-y-6">
      <FadeUp>
        <section className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 sm:p-6 shadow-[var(--qruchi-shadow)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-3 py-0.5 text-[11px] font-bold text-[var(--qruchi-price)]">
                  {activeRestaurant.name}
                </span>
                <span className="rounded-full bg-[var(--qruchi-surface-accent)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--qruchi-badge-accent-text)]">
                  Client Checkout Slot
                </span>
              </div>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-[var(--qruchi-text-primary)]">
                Restaurant Payment QR &amp; UPI Slot
              </h2>
              <p className="mt-0.5 text-xs sm:text-sm text-[var(--qruchi-text-secondary)]">
                Upload your restaurant&apos;s merchant payment QR and UPI ID to be displayed on the customer&apos;s screen once an order is confirmed.
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#2563EB]/25 bg-[#EFF6FF] p-3.5 text-xs text-[#1E40AF] dark:bg-[#172554]/50 dark:text-[#BFDBFE]">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong>Frontend Demonstration Slot:</strong> Your uploaded QR image and UPI details are saved locally in browser storage (`PaymentQrConfig` on `useRestaurantStore`). In the connected production system, the backend will serve this configuration directly to the customer app&apos;s `PaymentQrSection`.
            </p>
          </div>
        </section>
      </FadeUp>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: ADMIN CONFIGURATION FORM */}
        <FadeUp delay={0.05} className="lg:col-span-7">
          <form
            onSubmit={handleSave}
            className="space-y-5 rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 sm:p-6 shadow-[var(--qruchi-shadow)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--qruchi-border)] pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]">
                  Configure Payment QR
                </h3>
                <p className="text-xs text-[var(--qruchi-text-secondary)]">
                  Enable or update the QR shown to diners at checkout.
                </p>
              </div>
              <AvailabilitySwitch
                checked={isEnabled}
                onChange={setIsEnabled}
                label="Enable custom payment QR for client side"
                showText={false}
              />
            </div>

            {/* Status Pill */}
            <div className="flex items-center justify-between rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] px-4 py-3 text-xs">
              <span className="font-semibold text-[var(--qruchi-text-primary)]">
                Client-side QR Visibility
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 font-bold",
                  isEnabled
                    ? "bg-[#DCFCE7] text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#6EE7A8]"
                    : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                )}
              >
                {isEnabled ? "Active after Confirmation" : "Paused"}
              </span>
            </div>

            {/* QR Image Upload Slot */}
            <div className="space-y-2.5">
              <span className="block text-xs font-bold text-[var(--qruchi-text-primary)]">
                Merchant Payment QR Image (PNG, JPG, WebP, SVG • Max 2 MB)
              </span>

              <div className="flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] p-5 sm:flex-row">
                <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--qruchi-border)] bg-white p-2 shadow-xs">
                  {qrImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrImageUrl}
                      alt="Uploaded restaurant payment QR"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 text-center text-[#68746C]">
                      <QrCode className="h-10 w-10 opacity-45" aria-hidden="true" />
                      <span className="text-[11px] font-semibold">
                        No QR Uploaded
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-3 text-center sm:text-left">
                  <p className="text-xs leading-relaxed text-[var(--qruchi-text-secondary)]">
                    Upload the static UPI / BharatPe / PhonePe / GPay QR code from your counter standee so customers can scan and pay directly after kitchen confirmation.
                  </p>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
                    <BlobButton
                      variant="secondary"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-10 rounded-xl px-4 text-xs font-bold"
                    >
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {qrImageUrl ? "Replace QR Image" : "Upload QR Image"}
                      </span>
                    </BlobButton>

                    <button
                      type="button"
                      onClick={handleGenerateDemoQr}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FF9500]/40 bg-[var(--qruchi-surface-accent)] px-3.5 text-xs font-bold text-[var(--qruchi-badge-accent-text)] hover:brightness-95 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#FF9500]" aria-hidden="true" />
                      <span>Generate Demo QR</span>
                    </button>

                    {qrImageUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveQr}
                        aria-label="Remove uploaded payment QR"
                        className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3 text-xs font-semibold text-[#DC3545] hover:bg-[#FEE2E2]/40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* UPI Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                  Merchant UPI ID / VPA
                </span>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="e.g., abccafe@okaxis"
                  className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-semibold text-[var(--qruchi-text-primary)]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                  Payee / Business Name
                </span>
                <input
                  type="text"
                  value={payeeName}
                  onChange={(e) => setPayeeName(e.target.value)}
                  placeholder="e.g., ABC Café"
                  className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm font-semibold text-[var(--qruchi-text-primary)]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                Payment Instruction / Note Shown to Customer
              </span>
              <input
                type="text"
                value={paymentNote}
                onChange={(e) => setPaymentNote(e.target.value)}
                placeholder="e.g., Please mention your Token # after UPI payment"
                className="h-11 w-full rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-input)] px-3.5 text-sm text-[var(--qruchi-text-primary)]"
              />
            </label>

            {errorMsg && (
              <p className="rounded-xl border border-[#DC3545]/30 bg-[#FEE2E2]/60 px-3.5 py-2.5 text-xs font-semibold text-[#DC3545] dark:bg-[#3D1519]/70 dark:text-[#FCA5A5]">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end border-t border-[var(--qruchi-border)] pt-4">
              <BlobButton
                type="submit"
                variant="primary"
                className="h-11 rounded-xl px-6 text-sm font-semibold"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Payment QR Slot</span>
              </BlobButton>
            </div>
          </form>
        </FadeUp>

        {/* RIGHT COLUMN: LIVE CLIENT-SIDE PREVIEW */}
        <FadeUp delay={0.1} className="lg:col-span-5">
          <section
            aria-label="Customer screen payment QR preview"
            className="rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-5 shadow-[var(--qruchi-shadow)] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-[var(--qruchi-text-primary)]">
                  Client-Side Checkout Preview
                </h3>
                <p className="text-xs text-[var(--qruchi-text-secondary)]">
                  How customers see your QR after kitchen confirmation
                </p>
              </div>
              <span className="rounded-full bg-[var(--qruchi-surface-secondary)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[var(--qruchi-price)]">
                Customer View
              </span>
            </div>

            {/* Simulated Mobile Customer Card */}
            <div className="mx-auto max-w-sm overflow-hidden rounded-[24px] border border-[var(--qruchi-border)] bg-[var(--qruchi-bg)] shadow-md">
              <div className="flex items-center justify-between bg-[#062D1C] px-4 py-3 text-[#FAF6EF] border-b-4 border-[#FF9500]">
                <QruchiLogo size="sm" animated={false} />
                <div className="text-right">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#FF9500]">
                    Order Confirmed
                  </span>
                  <span className="text-sm font-extrabold">Token #142</span>
                </div>
              </div>

              <div className="p-4 text-center space-y-3.5">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11px] font-bold text-[#15803D] dark:bg-[#14532D]/60 dark:text-[#6EE7A8]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kitchen confirmed • Ready for payment</span>
                </div>

                <div>
                  <p className="text-xs text-[var(--qruchi-text-secondary)]">
                    Payable to{" "}
                    <strong className="text-[var(--qruchi-text-primary)]">
                      {payeeName.trim() || activeRestaurant.name}
                    </strong>
                  </p>
                  <p className="mt-0.5 text-2xl font-extrabold text-[var(--qruchi-price)]">
                    {formatMinorPrice(84000, activeRestaurant.currency)}
                  </p>
                </div>

                {!isEnabled ? (
                  <div className="rounded-2xl border border-dashed border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-6 text-xs text-[var(--qruchi-text-secondary)]">
                    Custom QR display is currently <strong>Paused</strong>. Toggle it ON to show your QR on the customer screen.
                  </div>
                ) : qrImageUrl ? (
                  <div className="mx-auto w-48 rounded-2xl border border-[var(--qruchi-border)] bg-white p-3 shadow-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrImageUrl}
                      alt="Client-side Payment QR preview"
                      className="mx-auto h-40 w-40 object-contain"
                    />
                    {isDemoGenerated && (
                      <p className="mt-1 text-[10px] font-bold text-[#8C4E00]">
                        Demo Generated Placeholder
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mx-auto flex h-44 w-44 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-4 text-center text-xs text-[var(--qruchi-text-secondary)]">
                    <QrCode className="mb-2 h-10 w-10 opacity-40" aria-hidden="true" />
                    <span>Upload your QR image or click Generate Demo QR</span>
                  </div>
                )}

                {upiId.trim() && isEnabled && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3 py-2 text-xs">
                    <span className="truncate font-bold text-[var(--qruchi-text-primary)]">
                      {upiId.trim()}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyPreviewUpi}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--qruchi-surface-secondary)] px-2 py-1 text-[11px] font-bold text-[var(--qruchi-price)] cursor-pointer"
                    >
                      {copiedUpi ? (
                        <>
                          <Check className="h-3 w-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy UPI</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {paymentNote.trim() && isEnabled && (
                  <p className="text-[11px] text-[var(--qruchi-text-secondary)]">
                    {paymentNote.trim()}
                  </p>
                )}

                <p className="border-t border-[var(--qruchi-border)] pt-2.5 text-[10px] font-semibold text-[var(--qruchi-text-secondary)]">
                  Client-side preview • Connected backend will sync this QR to QRUCHI customer checkout
                </p>
              </div>
            </div>
          </section>
        </FadeUp>
      </div>
    </div>
  );
}
