"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronRight,
  ClipboardList,
  FlaskConical,
  LayoutDashboard,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  QrCode,
  Store,
  UtensilsCrossed,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { QRUCHI_BRAND } from "@/config/brand";
import { ENABLE_DEMO_CONTROLS } from "@/config/demo-controls";
import { useAdminPreferencesStore } from "@/stores/preferences-store";
import { useRestaurantStore } from "@/stores/restaurant-store";
import { useOrdersStore } from "@/stores/orders-store";
import { useNotificationStore } from "@/stores/notification-store";
import { useDemoStore } from "@/stores/demo-store";
import { QruchiLogo } from "@/components/branding/QruchiLogo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { BlobLayers } from "@/components/ui/BlobButton";
import { ToastRegion } from "@/components/notifications/ToastRegion";
import { DemoSimulationPanel } from "@/components/demo/DemoSimulationPanel";
import { useIsMounted } from "@/hooks/use-is-mounted";
import { cn } from "@/lib/cn";

interface NavItem {
  key: "dashboard" | "orders" | "menu" | "payment-qr";
  label: string;
  href: string;
  Icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  {
    key: "dashboard",
    label: "Sales Dashboard",
    href: "/dashboard",
    Icon: LayoutDashboard,
  },
  {
    key: "orders",
    label: "Live Orders",
    href: "/orders",
    Icon: ClipboardList,
  },
  {
    key: "menu",
    label: "Menu Manager",
    href: "/menu",
    Icon: UtensilsCrossed,
  },
  {
    key: "payment-qr",
    label: "Payment QR",
    href: "/payment-qr",
    Icon: QrCode,
  },
];

function resolvePageMeta(pathname: string): {
  title: string;
  breadcrumbs: { label: string; href?: string }[];
  activeKey: NavItem["key"];
} {
  if (pathname.startsWith("/orders/")) {
    return {
      title: "Order Slip & Details",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Live Orders", href: "/orders" },
        { label: "Order Details" },
      ],
      activeKey: "orders",
    };
  }
  if (pathname.startsWith("/orders")) {
    return {
      title: "Live Order Management",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Live Orders" },
      ],
      activeKey: "orders",
    };
  }
  if (pathname === "/menu/new") {
    return {
      title: "Add New Dish",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Menu Manager", href: "/menu" },
        { label: "New Dish" },
      ],
      activeKey: "menu",
    };
  }
  if (pathname.startsWith("/menu/") && pathname.endsWith("/edit")) {
    return {
      title: "Edit Dish",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Menu Manager", href: "/menu" },
        { label: "Edit Dish" },
      ],
      activeKey: "menu",
    };
  }
  if (pathname === "/menu/categories") {
    return {
      title: "Category Management",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Menu Manager", href: "/menu" },
        { label: "Categories" },
      ],
      activeKey: "menu",
    };
  }
  if (pathname.startsWith("/payment-qr")) {
    return {
      title: "Payment QR Setup",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Payment QR" },
      ],
      activeKey: "payment-qr",
    };
  }
  if (pathname.startsWith("/menu")) {
    return {
      title: "Menu Manager",
      breadcrumbs: [
        { label: "Admin", href: "/dashboard" },
        { label: "Menu Manager" },
      ],
      activeKey: "menu",
    };
  }
  return {
    title: "Sales Dashboard",
    breadcrumbs: [
      { label: "Admin", href: "/dashboard" },
      { label: "Sales Dashboard" },
    ],
    activeKey: "dashboard",
  };
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  const sidebarCollapsed = useAdminPreferencesStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useAdminPreferencesStore((s) => s.toggleSidebar);
  const soundMuted = useAdminPreferencesStore((s) => s.soundMuted);
  const toggleSoundMuted = useAdminPreferencesStore((s) => s.toggleSoundMuted);

  const restaurants = useRestaurantStore((s) => s.restaurants);
  const activeRestaurantId = useRestaurantStore((s) => s.activeRestaurantId);
  const setActiveRestaurantId = useRestaurantStore(
    (s) => s.setActiveRestaurantId
  );
  const ownerProfile = useRestaurantStore((s) => s.ownerProfile);

  const orders = useOrdersStore((s) => s.orders);
  const ordersHydrated = useOrdersStore((s) => s.hasHydrated);

  const notifications = useNotificationStore((s) => s.notifications);
  const markRead = useNotificationStore((s) => s.markRead);
  const markAllRead = useNotificationStore((s) => s.markAllRead);
  const toggleDemoPanel = useDemoStore((s) => s.toggleDemoPanel);

  const mounted = useIsMounted();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const formattedDate = mounted
    ? new Date().toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeRestaurant =
    restaurants.find((r) => r.id === activeRestaurantId) ?? restaurants[0];

  const pendingOrdersCount = ordersHydrated
    ? orders.filter(
        (o) =>
          o.restaurantId === activeRestaurant.id &&
          o.orderStatus === "pending_confirmation"
      ).length
    : orders.filter(
        (o) =>
          o.restaurantId === activeRestaurant.id &&
          o.orderStatus === "pending_confirmation"
      ).length;

  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const pageMeta = resolvePageMeta(pathname);

  return (
    <div className="min-h-screen bg-[var(--qruchi-bg)] text-[var(--qruchi-text-primary)] flex">
      {/* DESKTOP SIDEBAR (Deep Emerald #062D1C) */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 82 : 264 }}
        transition={
          prefersReduced
            ? { duration: 0.01 }
            : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
        }
        aria-label="Primary Admin Navigation"
        className="no-print hidden lg:flex shrink-0 flex-col justify-between bg-[#062D1C] text-[#FAF6EF] border-r border-white/10 sticky top-0 h-screen z-30 overflow-y-auto overflow-x-hidden no-scrollbar"
      >
        {/* Top Brand + Nav */}
        <div className="flex flex-col gap-3.5 p-3">
          <div
            className={cn(
              "flex items-center justify-between gap-2 pb-3 border-b border-white/10",
              sidebarCollapsed && "flex-col gap-2.5"
            )}
          >
            <QruchiLogo
              href="/dashboard"
              size="sm"
              compactBadge={sidebarCollapsed}
              showSubtitle={!sidebarCollapsed}
              subtitleText={QRUCHI_BRAND.adminLabel}
              animated={false}
            />
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={
                sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#FAF6EF]/80 hover:bg-white/15 hover:text-white cursor-pointer transition-colors"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Restaurant Context Card */}
          <div
            className={cn(
              "rounded-2xl border border-white/10 bg-white/5 p-2.5",
              sidebarCollapsed && "flex justify-center p-2"
            )}
          >
            {sidebarCollapsed ? (
              <div
                title={activeRestaurant.name}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF9500]/20 text-[#FF9500]"
              >
                <Store className="h-4 w-4" aria-hidden="true" />
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8C9BD]">
                    Active Outlet
                  </span>
                  <span className="rounded-full bg-[#FF9500]/20 px-2 py-0.5 text-[10px] font-bold text-[#FF9500]">
                    Demo
                  </span>
                </div>
                <select
                  aria-label="Select active restaurant"
                  value={activeRestaurant.id}
                  onChange={(e) => setActiveRestaurantId(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0B4D2E] px-2.5 py-1.5 text-xs font-bold text-[#FAF6EF] focus:outline-none cursor-pointer"
                >
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id} className="bg-[#062D1C]">
                      {r.name}
                    </option>
                  ))}
                </select>
                <p className="truncate text-[11px] text-[#B8C9BD]">
                  {activeRestaurant.tagline}
                </p>
              </div>
            )}
          </div>

          {/* Primary Nav Links */}
          <nav className="space-y-1.5" aria-label="Sidebar links">
            {NAV_ITEMS.map((item) => {
              const isActive = pageMeta.activeKey === item.key;
              const Icon = item.Icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={cn(
                    "blob-btn relative flex w-full items-center rounded-2xl text-sm font-semibold transition-all",
                    sidebarCollapsed
                      ? "h-12 justify-center px-0"
                      : "min-h-[46px] justify-between px-3.5",
                    isActive
                      ? "bg-[#FF9500] text-[#062D1C] shadow-[0_6px_16px_rgba(255,149,0,0.28)]"
                      : "bg-white/5 text-[#FAF6EF]/90 hover:text-[#062D1C]"
                  )}
                >
                  <span
                    className={cn(
                      "blob-btn__content",
                      sidebarCollapsed
                        ? "h-full justify-center"
                        : "justify-between gap-2.5"
                    )}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                      {!sidebarCollapsed && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {item.key === "orders" && pendingOrdersCount > 0 && (
                      <span
                        className={cn(
                          "inline-flex items-center justify-center rounded-full font-extrabold leading-none",
                          sidebarCollapsed
                            ? "absolute top-1 right-1 h-4 min-w-[16px] px-1 text-[10px] shadow-xs"
                            : "h-5 min-w-[22px] px-1.5 text-[11px]",
                          isActive
                            ? "bg-[#062D1C] text-[#FAF6EF]"
                            : "bg-[#FF9500] text-[#062D1C]"
                        )}
                      >
                        {pendingOrdersCount}
                      </span>
                    )}
                  </span>
                  {!isActive && <BlobLayers />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls + Owner Profile */}
        <div className="space-y-2.5 border-t border-white/10 p-3.5">
          {ENABLE_DEMO_CONTROLS && (
            <button
              type="button"
              onClick={toggleDemoPanel}
              title="Open Demo Simulation Panel"
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl border border-[#FF9500]/35 bg-[#FF9500]/15 px-3 py-2 text-xs font-semibold text-[#FFB84D] hover:bg-[#FF9500]/25 cursor-pointer transition-colors",
                sidebarCollapsed && "justify-center px-0"
              )}
            >
              <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
              {!sidebarCollapsed && <span className="truncate">Demo Controls</span>}
            </button>
          )}

          <ThemeToggle variant="sidebar" collapsed={sidebarCollapsed} />

          <div
            className={cn(
              "flex items-center gap-2.5 rounded-xl bg-white/5 p-2",
              sidebarCollapsed && "justify-center"
            )}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FF9500] text-xs font-extrabold text-[#062D1C]">
              {ownerProfile.initials}
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-[#FAF6EF]">
                  {ownerProfile.name}
                </p>
                <p className="truncate text-[10px] text-[#B8C9BD]">
                  {ownerProfile.role}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* MOBILE SLIDE-OVER DRAWER */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.aside
              initial={prefersReduced ? { opacity: 1 } : { x: "-100%" }}
              animate={{ x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: "-100%" }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile Admin Drawer"
              className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col justify-between bg-[#062D1C] p-4 text-[#FAF6EF] shadow-2xl"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <QruchiLogo
                    href="/dashboard"
                    size="sm"
                    showSubtitle
                    subtitleText={QRUCHI_BRAND.adminLabel}
                    onClick={() => setMobileDrawerOpen(false)}
                    animated={false}
                  />
                  <button
                    type="button"
                    onClick={() => setMobileDrawerOpen(false)}
                    aria-label="Close navigation menu"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-[#FAF6EF]"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8C9BD]">
                    Active Restaurant (Demo)
                  </span>
                  <select
                    aria-label="Select active restaurant"
                    value={activeRestaurant.id}
                    onChange={(e) => setActiveRestaurantId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#0B4D2E] px-2.5 py-2 text-xs font-bold text-[#FAF6EF]"
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#062D1C]">
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <nav className="space-y-1.5">
                  {NAV_ITEMS.map((item) => {
                    const isActive = pageMeta.activeKey === item.key;
                    const Icon = item.Icon;
                    return (
                      <Link
                        key={item.key}
                        href={item.href}
                        onClick={() => setMobileDrawerOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-semibold",
                          isActive
                            ? "bg-[#FF9500] text-[#062D1C]"
                            : "bg-white/5 text-[#FAF6EF]"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                          <span>{item.label}</span>
                        </span>
                        {item.key === "orders" && pendingOrdersCount > 0 && (
                          <span className="rounded-full bg-[#062D1C] px-2 py-0.5 text-xs font-bold text-[#FAF6EF]">
                            {pendingOrdersCount}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2.5 border-t border-white/10 pt-3">
                {ENABLE_DEMO_CONTROLS && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      toggleDemoPanel();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl border border-[#FF9500]/35 bg-[#FF9500]/15 px-3 py-2.5 text-xs font-semibold text-[#FFB84D]"
                  >
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    <span>Open Demo Simulation Controls</span>
                  </button>
                )}
                <ThemeToggle variant="sidebar" />
                <div className="flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FF9500] text-xs font-extrabold text-[#062D1C]">
                    {ownerProfile.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#FAF6EF]">
                      {ownerProfile.name}
                    </p>
                    <p className="truncate text-[10px] text-[#B8C9BD]">
                      {ownerProfile.role}
                    </p>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOP NAVIGATION BAR */}
        <header className="no-print sticky top-0 z-20 border-b border-[var(--qruchi-border)] bg-[var(--qruchi-nav)]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open navigation menu"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>

              <div className="min-w-0">
                <nav
                  aria-label="Breadcrumb"
                  className="hidden sm:flex items-center gap-1 text-[11px] font-semibold text-[var(--qruchi-text-secondary)]"
                >
                  {pageMeta.breadcrumbs.map((crumb, idx) => (
                    <span key={crumb.label} className="inline-flex items-center gap-1">
                      {idx > 0 && (
                        <ChevronRight className="h-3 w-3 opacity-60" aria-hidden="true" />
                      )}
                      {crumb.href ? (
                        <Link
                          href={crumb.href}
                          className="hover:text-[var(--qruchi-price)] transition-colors"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className="text-[var(--qruchi-text-primary)]">
                          {crumb.label}
                        </span>
                      )}
                    </span>
                  ))}
                </nav>
                <div className="flex items-center gap-2">
                  <h1 className="truncate font-display text-lg sm:text-xl font-bold text-[var(--qruchi-text-primary)]">
                    {pageMeta.title}
                  </h1>
                  <span className="hidden md:inline-flex items-center rounded-full border border-[var(--qruchi-border)] bg-[var(--qruchi-surface-secondary)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--qruchi-price)]">
                    {activeRestaurant.name}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {formattedDate && (
                <span className="hidden xl:inline-flex items-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] px-3 py-1.5 text-xs font-medium text-[var(--qruchi-text-secondary)]">
                  {formattedDate}
                </span>
              )}

              {/* Pending Order Quick Pill */}
              <Link
                href="/orders?status=pending_confirmation"
                className={cn(
                  "inline-flex h-10 items-center gap-1.5 rounded-xl border px-2.5 sm:px-3 text-xs font-bold transition-colors",
                  pendingOrdersCount > 0
                    ? "border-[#FF9500]/50 bg-[#FFF0D6] text-[#8C4E00] dark:bg-[#382811] dark:text-[#FFB84D]"
                    : "border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-secondary)]"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    pendingOrdersCount > 0
                      ? "bg-[#FF9500] animate-pulse"
                      : "bg-[#218653]"
                  )}
                />
                <span className="hidden sm:inline">Pending:</span>
                <span>{pendingOrdersCount}</span>
              </Link>

              {/* Mute Sound Toggle */}
              <button
                type="button"
                onClick={toggleSoundMuted}
                aria-label={
                  soundMuted
                    ? "Unmute incoming order sound"
                    : "Mute incoming order sound"
                }
                title={soundMuted ? "Sound muted" : "Sound alerts on"}
                className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-secondary)] hover:text-[var(--qruchi-text-primary)] cursor-pointer"
              >
                {soundMuted ? (
                  <VolumeX className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[var(--qruchi-price)]" aria-hidden="true" />
                )}
              </button>

              {/* Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Open notifications"
                  aria-expanded={notifOpen}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] text-[var(--qruchi-text-primary)] hover:bg-[var(--qruchi-surface-secondary)] cursor-pointer"
                >
                  <Bell className="h-4 w-4" aria-hidden="true" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#FF9500] px-1 text-[10px] font-extrabold text-[#062D1C]">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {notifOpen && (
                    <motion.div
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-[var(--qruchi-border)] bg-[var(--qruchi-card)] p-3 shadow-xl z-40"
                    >
                      <div className="flex items-center justify-between border-b border-[var(--qruchi-border)] pb-2">
                        <span className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                          Activity &amp; Alerts (Demo)
                        </span>
                        {unreadNotifCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="text-[11px] font-semibold text-[var(--qruchi-price)] hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <ul className="mt-2 max-h-72 space-y-1.5 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <li className="py-6 text-center text-xs text-[var(--qruchi-text-secondary)]">
                            No recent notifications
                          </li>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <li key={n.id}>
                              <Link
                                href={n.orderId ? `/orders/${n.orderId}` : "/orders"}
                                onClick={() => {
                                  markRead(n.id);
                                  setNotifOpen(false);
                                }}
                                className={cn(
                                  "block rounded-xl p-2.5 transition-colors hover:bg-[var(--qruchi-surface-secondary)]",
                                  !n.read && "bg-[var(--qruchi-surface-accent)]/55"
                                )}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-xs font-bold text-[var(--qruchi-text-primary)]">
                                    {n.title}
                                  </p>
                                  {!n.read && (
                                    <span className="h-2 w-2 rounded-full bg-[#FF9500]" />
                                  )}
                                </div>
                                <p className="mt-0.5 text-[11px] leading-snug text-[var(--qruchi-text-secondary)]">
                                  {n.description}
                                </p>
                              </Link>
                            </li>
                          ))
                        )}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {ENABLE_DEMO_CONTROLS && (
                <button
                  type="button"
                  onClick={toggleDemoPanel}
                  title="Open Development Demo Controls"
                  className="hidden md:inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#FF9500]/40 bg-[var(--qruchi-surface-accent)] px-3 text-xs font-bold text-[var(--qruchi-badge-accent-text)] hover:brightness-95 cursor-pointer"
                >
                  <FlaskConical className="h-3.5 w-3.5 text-[#FF9500]" aria-hidden="true" />
                  <span>Demo</span>
                </button>
              )}

              <ThemeToggle variant="icon" className="lg:hidden" />

              <div
                title={`${ownerProfile.name} (${ownerProfile.role})`}
                className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B4D2E] text-xs font-extrabold text-[#FAF6EF]"
              >
                {ownerProfile.initials}
              </div>
            </div>
          </div>

          {/* Subtle Frontend Demo Disclosure Strip */}
          <div className="border-t border-[var(--qruchi-border)]/70 bg-[var(--qruchi-surface-secondary)]/60 px-4 py-1 text-center text-[11px] font-medium text-[var(--qruchi-text-secondary)]">
            Frontend Demonstration Only • Local mock state in browser • No live backend or real payment processing
          </div>
        </header>

        {/* MAIN PAGE VIEWPORT */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-5 pb-24 sm:px-6 lg:pb-10">
          {children}
        </main>
      </div>

      {/* MOBILE COMPACT BOTTOM NAVIGATION */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[var(--qruchi-border)] bg-[var(--qruchi-nav)]/95 backdrop-blur-md lg:hidden pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-4 gap-1 px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const isActive = pageMeta.activeKey === item.key;
            const Icon = item.Icon;
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold transition-colors",
                  isActive
                    ? "bg-[#0B4D2E] text-[#FAF6EF] dark:bg-[#157347]"
                    : "text-[var(--qruchi-text-secondary)]"
                )}
              >
                <div className="relative">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  {item.key === "orders" && pendingOrdersCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF9500] px-1 text-[10px] font-extrabold text-[#062D1C]">
                      {pendingOrdersCount}
                    </span>
                  )}
                </div>
                <span>
                  {item.key === "dashboard"
                    ? "Dashboard"
                    : item.key === "orders"
                      ? "Orders"
                      : item.key === "menu"
                        ? "Menu"
                        : "Pay QR"}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      <DemoSimulationPanel />
      <ToastRegion />
    </div>
  );
}
