import React, { lazy, Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "@/components/ErrorBoundary";
import Button from "@/components/ui/Button";
import Logo from "@/components/ui/Logo";
import Sheet from "@/components/ui/Sheet";
import Spinner from "@/components/ui/Spinner";
import { useDueReminders } from "@/hooks/useDueReminders";
import ProfileMenu from "./components/ProfileMenu";
import SidebarMenu from "./components/SidebarMenu";

// Apart from the main download because of its calendar, and fetched before anything is due, because after
// a release the old file is gone.
const ReminderAlerts = lazy(() => import("@/components/reminders/ReminderAlerts"));

const COLLAPSED_KEY = "leadhive.menuCollapsed";

const DefaultLayout = () => {
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === "true");

  const reminders = useDueReminders();

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);

  const toggleCollapsed = () => {
    localStorage.setItem(COLLAPSED_KEY, String(!collapsed));
    setCollapsed(!collapsed);
  };

  return (
    <div className={`min-h-dvh transition-[padding] duration-200 ${collapsed ? "md:pl-[4.25rem]" : "md:pl-60"}`}>
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-line bg-surface transition-[width] duration-200 md:flex ${
          collapsed ? "w-[4.25rem]" : "w-60"
        }`}
      >
        <div className="flex h-16 items-center overflow-hidden px-[1.125rem]">
          <Logo markOnly={collapsed} />
        </div>
        <SidebarMenu collapsed={collapsed} reminders={reminders} />
        <div className="px-3 pb-3">
          <Button
            variant="ghost"
            icon={collapsed ? "lucide:panel-left-open" : "lucide:panel-left-close"}
            onClick={toggleCollapsed}
            aria-label={collapsed ? "Open the menu" : "Collapse the menu"}
            className="w-full !justify-start !gap-3 overflow-hidden !px-3 !font-medium"
          >
            {!collapsed && "Collapse"}
          </Button>
        </div>
        <ProfileMenu collapsed={collapsed} />
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-surface px-4 md:hidden">
        <Logo />
        <Button
          variant="ghost"
          size="icon"
          icon="lucide:menu"
          aria-label="Open the menu"
          onClick={() => setMenuOpen(true)}
          className="-mr-2"
        />
      </header>

      <Sheet
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        label="Menu"
        side="left"
        className="w-72 max-w-[85vw]"
      >
        <div className="flex h-14 items-center justify-between px-4">
          <Logo />
          <Button
            variant="ghost"
            size="icon"
            icon="lucide:x"
            aria-label="Close the menu"
            onClick={() => setMenuOpen(false)}
          />
        </div>
        <SidebarMenu reminders={reminders} />
        <ProfileMenu />
      </Sheet>

      <main className="mx-auto max-w-[90rem] px-4 py-6 md:px-8 md:py-8">
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<Spinner message="Loading..." />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      {reminders && (
        <ErrorBoundary>
          <Suspense fallback={null}>
            <ReminderAlerts due={reminders.due} />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
};

export default DefaultLayout;
