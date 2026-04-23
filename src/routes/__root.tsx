import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "../hooks/useAuth";
import { Toaster, toast } from "sonner";
import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { SupabaseDiagnostic } from "../components/SupabaseDiagnostic";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Arena Bola da Vez - Gestão" },
      { name: "description", content: "Sistema de gestão de comandas Arena Bola da Vez" },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Arena Bola da Vez - Gestão" },
      { property: "og:description", content: "Sistema de gestão de comandas Arena Bola da Vez" },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Arena Bola da Vez - Gestão" },
      { name: "twitter:description", content: "Sistema de gestão de comandas Arena Bola da Vez" },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/cf5fd5b9-c286-4748-a7cb-f90733dc1d5f/id-preview-f224dd19--b1ad673b-2ae0-40bd-8944-24aa33fd83c6.lovable.app-1776919132224.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/cf5fd5b9-c286-4748-a7cb-f90733dc1d5f/id-preview-f224dd19--b1ad673b-2ae0-40bd-8944-24aa33fd83c6.lovable.app-1776919132224.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  // A validação detalhada agora é feita pelo SupabaseDiagnostic
  return (
    <AuthProvider>
      {/* <SupabaseDiagnostic /> */}
      <Outlet />
      <Toaster position="top-center" richColors />
    </AuthProvider>
  );
}
