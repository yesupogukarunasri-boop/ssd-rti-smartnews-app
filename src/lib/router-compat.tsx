// Small adapter so the original screens (written for "wouter") run on TanStack Router.
import { Link as TLink, useNavigate, useRouterState } from "@tanstack/react-router";
import type { AnchorHTMLAttributes, ReactNode } from "react";

type LinkProps = { href: string; children?: ReactNode } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

export function Link({ href, children, ...rest }: LinkProps) {
  if (href.startsWith("#") || /^https?:/.test(href)) {
    return <a href={href} {...rest}>{children}</a>;
  }
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <TLink to={href as any} {...(rest as any)}>
      {children}
    </TLink>
  );
}

export function useLocation(): [string, (to: string) => void] {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return [pathname, (to: string) => void navigate({ to: to as any })];
}

export function useRoute(pattern: string): [boolean, Record<string, string>] {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const keys: string[] = [];
  const re = new RegExp(
    "^" + pattern.replace(/:([A-Za-z_]+)/g, (_m, k: string) => { keys.push(k); return "([^/]+)"; }) + "/?$",
  );
  const m = pathname.match(re);
  if (!m) return [false, {}];
  const params: Record<string, string> = {};
  keys.forEach((k, i) => { params[k] = decodeURIComponent(m[i + 1] ?? ""); });
  return [true, params];
}
