import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { KeyRound, LogOut, UserPen } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { authApi } from "@/services/api/auth.api";
import { toast } from "sonner";
import { env } from "@/lib/env";
import { logoutDestination } from "@/lib/auth/logout";

function resolveDefaultSsoBaseUrl(): string {
  const configured = String(import.meta.env.VITE_SSO_BASE_URL ?? "").trim();
  if (configured) return configured.replace(/\/+$/, "");
  if (typeof window !== "undefined" && window.location.hostname.endsWith("bp3kpsumatera2.com")) {
    return "https://sso.bp3kpsumatera2.com";
  }
  return "http://localhost:8082";
}

export function UserMenu() {
  const { user, role, signOut } = useAuth();
  const qc = useQueryClient();
  const t = useT();
  if (!user) return null;
  const initials = user.fullName
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  function openCentralPage(path: "/lengkapi-data" | "/profile") {
    const returnTo = encodeURIComponent(window.location.href);
    window.location.assign(`${resolveDefaultSsoBaseUrl()}${path}?return_to=${returnTo}`);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={user.fullName}
        className="flex items-center gap-2 rounded-full p-1 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Avatar className="size-8">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col">
          <span className="text-sm font-medium">{user.fullName}</span>
          <span className="text-xs text-muted-foreground">{user.email}</span>
          <span className="mt-1 text-xs uppercase text-muted-foreground">{role}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => openCentralPage("/lengkapi-data")}>
          <UserPen className="mr-2 size-4" /> {t("action.editPersonalData")}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => openCentralPage("/profile")}>
          <KeyRound className="mr-2 size-4" /> {t("action.editEmailPassword")}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={async () => {
            await qc.cancelQueries().catch(() => undefined);
            let serverLogoutFailed = false;
            let centralLogoutRequired = false;

            try {
              const result = await authApi.logout();
              centralLogoutRequired = result.centralLogoutRequired;
              if (centralLogoutRequired) {
                qc.clear();
                signOut();
                const currentPath =
                  typeof window !== "undefined"
                    ? window.location.pathname + window.location.search
                    : "";
                window.location.assign(logoutDestination(result, env.apiBaseUrl, currentPath));
                return;
              }
            } catch {
              serverLogoutFailed = true;
            }

            qc.clear();
            signOut();

            if (serverLogoutFailed) {
              toast.warning(t("auth.logoutServerWarning"));
            }

            window.location.assign(logoutDestination({ centralLogoutRequired }, env.apiBaseUrl));
          }}
        >
          <LogOut className="mr-2 size-4" /> {t("action.signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
