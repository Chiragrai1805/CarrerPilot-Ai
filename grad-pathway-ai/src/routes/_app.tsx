import { createFileRoute, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import { SidebarProvider, SidebarTrigger } from "../components/ui/sidebar";
import { AppSidebar } from "../components/AppSidebarResume";
import { AppSidebar as AppSidebarStarter } from "../components/AppSidebarStarter";
import { Bell, Search } from "lucide-react";
import { Input } from "../components/ui/input";
import { getUserState, getUserInitial, getUserDisplayName } from "@/lib/userState";
import { useState, useEffect } from "react";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

function AppLayout() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [user, setUser]       = useState(() => getUserState());
  const [initial, setInitial] = useState(() => getUserInitial());
  const [displayName, setDisplayName] = useState(() => getUserDisplayName());

  // Re-sync on any state change (mode change OR name change from settings)
  useEffect(() => {
    const sync = () => {
      setUser(getUserState());
      setInitial(getUserInitial());
      setDisplayName(getUserDisplayName());
    };
    window.addEventListener("userStateChanged", sync);
    window.addEventListener("storage", sync);
    // Also sync when profile is saved (custom event from settings page)
    window.addEventListener("profileSaved", sync);
    return () => {
      window.removeEventListener("userStateChanged", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("profileSaved", sync);
    };
  }, []);

  // Route guard
  useEffect(() => {
    if (!user.modeChosen && pathname !== "/dashboard") {
      navigate({ to: "/dashboard" });
    }
    if (user.modeChosen && !user.hasResume) {
      const allowed = ["/dashboard", "/coach", "/roadmap","/coding"];
      const ok = allowed.some((p) => pathname.startsWith(p));
      if (!ok) navigate({ to: "/coach" });
    }
  }, [pathname, user.modeChosen, user.hasResume]);

  // Onboarding — no sidebar, no topbar
  if (!user.modeChosen) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Outlet />
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">

        {user.hasResume ? <AppSidebar /> : <AppSidebarStarter />}

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 sticky top-0 z-30 flex items-center gap-3 border-b
            border-border bg-background/70 backdrop-blur px-4">
            <SidebarTrigger />

            <div className="relative max-w-md w-full hidden md:block">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search anything..." className="pl-9 bg-card/60" />
            </div>

            <div className="ml-auto flex items-center gap-3">
              <button className="h-9 w-9 grid place-items-center rounded-lg hover:bg-card transition">
                <Bell className="h-4 w-4" />
              </button>

              {/* ── Avatar — shows first letter of name ── */}
              <div
                className="h-9 w-9 rounded-full gradient-bg grid place-items-center
                  text-primary-foreground text-sm font-semibold cursor-pointer
                  hover:opacity-90 transition-opacity"
                title={displayName}
              >
                {initial}
              </div>
            </div>
          </header>

          <main className="flex-1 p-6 md:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}