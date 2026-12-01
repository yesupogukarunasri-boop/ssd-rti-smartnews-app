import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type ReporterRow = {
  id: string; user_id: string; reporter_code: string | null; name: string; mobile: string; email: string;
  address: string; district_state: string; experience: string; photo_url: string; reason: string;
  status: "pending" | "approved" | "rejected"; enabled: boolean; approved_at: string | null; created_at: string;
};

export type AuthState = {
  loading: boolean;
  user: User | null;
  roles: string[];
  reporter: ReporterRow | null;
  isAdmin: boolean;
  isActiveReporter: boolean;
};

const EMPTY: AuthState = { loading: true, user: null, roles: [], reporter: null, isAdmin: false, isActiveReporter: false };
const authEvent = "smart-news:auth";

export async function loadAuth(): Promise<AuthState> {
  const { data } = await supabase.auth.getUser();
  const user = data.user;
  if (!user) return { ...EMPTY, loading: false };
  const [{ data: roles }, { data: rep }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("reporters").select("*").eq("user_id", user.id).maybeSingle(),
  ]);
  const r = (roles ?? []).map((x) => x.role as string);
  const reporter = (rep as ReporterRow | null) ?? null;
  return {
    loading: false, user, roles: r, reporter,
    isAdmin: r.includes("admin"),
    isActiveReporter: !!reporter && reporter.status === "approved" && reporter.enabled,
  };
}

export function notifyAuthChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(authEvent));
}

export function useAuth() {
  const [state, setState] = useState<AuthState>(EMPTY);
  useEffect(() => {
    let alive = true;
    const run = () => void loadAuth().then((s) => alive && setState(s)).catch(() => alive && setState({ ...EMPTY, loading: false }));
    run();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") run();
    });
    window.addEventListener(authEvent, run);
    return () => { alive = false; sub.subscription.unsubscribe(); window.removeEventListener(authEvent, run); };
  }, []);
  return state;
}

export async function signOut() {
  await supabase.auth.signOut();
  notifyAuthChanged();
}

/** Starts a sign-in email change; the backend emails a confirmation link before it takes effect. */
export async function changeEmail(newEmail: string) {
  const { error } = await supabase.auth.updateUser(
    { email: newEmail.trim() },
    { emailRedirectTo: `${window.location.origin}/profile` },
  );
  if (error) throw error;
}
