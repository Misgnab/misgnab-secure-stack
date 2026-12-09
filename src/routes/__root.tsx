import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { AccountContext } from "@/components/account-context";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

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

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Misgnab Gebru — Full Stack & DevSecOps Engineer" },
      {
        name: "description",
        content:
          "Portfolio of Misgnab Gebru, Full Stack & DevSecOps Engineer and Adigrat University graduate (GPA 3.61).",
      },
      { name: "author", content: "Misgnab Gebru" },
      { property: "og:title", content: "Misgnab Gebru — Full Stack & DevSecOps Engineer" },
      {
        property: "og:description",
        content:
          "Full Stack Engineering, Cloud Infrastructure, and DevSecOps security automation by Misgnab Gebru.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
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
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  useEffect(() => {
    let active = true;
    if (new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery') setRecovery(true);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED' && event !== 'PASSWORD_RECOVERY') return;
      setUser(session?.user ?? null);
      setLoading(false);
      if (event === 'SIGNED_OUT') setRecovery(false);
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setLoading(false); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, [queryClient, router]);
  async function signOut() {
    setSigningOut(true);
    try {
      await queryClient.cancelQueries();
      queryClient.clear();
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      await router.navigate({ to: '/auth', replace: true });
    } catch { toast.error('Could not sign out. Please try again.'); }
    finally { setSigningOut(false); }
  }

  return (
    <QueryClientProvider client={queryClient}>
      <AccountContext.Provider value={{ user, loading, recovery }}>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <Link to="/" className="flex items-center gap-2.5 font-display text-base font-semibold tracking-tight">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
              <span>Misgnab Gebru</span>
            </Link>
            <nav className="hidden items-center gap-7 text-sm text-muted-foreground lg:flex">
              <a href="/#expertise" className="transition-colors hover:text-foreground">Expertise</a>
              <a href="/#projects" className="transition-colors hover:text-foreground">Projects</a>
              <a href="/#education" className="transition-colors hover:text-foreground">Education</a>
              <a href="/#contact" className="transition-colors hover:text-foreground">Contact</a>
            </nav>
            {user ? <div className="flex items-center gap-2"><Button asChild variant="outline" size="sm"><Link to="/manage-projects">Projects</Link></Button><Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" disabled={signingOut} onClick={() => void signOut()}><LogOut /></Button></div> : <a
              href="/#contact"
              className="rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              Hire Me
            </a>}
          </div>
        </header>
        <main className="flex-1">
          <Outlet />
        </main>
        <footer className="border-t border-border/70 bg-surface py-8">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-muted-foreground sm:flex-row sm:px-6">
            <p>© {new Date().getFullYear()} Misgnab Gebru · Full Stack & DevSecOps Engineer</p>
            <p className="font-mono text-xs">Adigrat University ’24 · GPA 3.61 / 4.00</p>
            <Button asChild variant="link" size="sm"><Link to={user ? '/manage-projects' : '/auth'}>{user ? 'Manage projects' : 'Owner access'}</Link></Button>
          </div>
        </footer>
      </div>
      <Toaster />
      </AccountContext.Provider>
    </QueryClientProvider>
  );
}
