// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useState } from "react";
import { useLocation, Link } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { loadAuth, notifyAuthChanged } from "@/lib/auth";

export default function LoginAdmin() {
  const [, setLocation] = useLocation();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [noAdminYet, setNoAdminYet] = useState(false);

  React.useEffect(() => {
    void supabase.rpc("admin_exists").then(({ data }) => setNoAdminYet(data === false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: id.trim(), password });
      if (error) {
        toast.error("Invalid Admin Email or Password");
        return;
      }
      let state = await loadAuth();
      if (!state.isAdmin && noAdminYet) {
        const { data: claimed } = await supabase.rpc("claim_first_admin");
        if (claimed) state = await loadAuth();
      }
      if (!state.isAdmin) {
        await supabase.auth.signOut();
        toast.error("This account does not have admin access");
        return;
      }
      notifyAuthChanged();
      toast.success("Welcome, Admin");
      setLocation("/dashboard/admin");
    } finally {
      setBusy(false);
    }
  };

  const createFirstAdmin = async () => {
    if (!id.trim() || password.length < 8) {
      toast.error("Enter an email and a password of at least 8 characters");
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.auth.signUp({
      email: id.trim(), password,
      options: { emailRedirectTo: `${window.location.origin}/login/admin`, data: { name: "Admin" } },
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    if (!data.session) {
      toast.success("Check your email to confirm the account, then come back and log in.");
      return;
    }
    await supabase.rpc("claim_first_admin");
    notifyAuthChanged();
    setLocation("/dashboard/admin");
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-secondary via-secondary to-slate-900 flex justify-center">
      <div className="w-full max-w-[480px] flex flex-col">
        <div className="px-4 pt-4">
          <Link
            href="/post-news"
            className="inline-flex items-center gap-1 text-white/90 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-3xl p-3 shadow-2xl mb-6"
          >
            <Logo className="w-24 h-24" />
          </motion.div>

          <h1 className="text-white text-2xl font-bold mb-1">Admin Login</h1>
          <p className="text-white/80 text-sm mb-8">
            Manage approvals, reporters, and ads
          </p>

          <motion.form
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSubmit}
            className="w-full bg-white rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Admin Email
              </label>
              <input
                type="email"
                autoComplete="email"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="admin@example.com"
                className="mt-1 w-full border-2 border-border focus:border-secondary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="mt-1 w-full border-2 border-border focus:border-secondary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
                required
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-secondary text-secondary-foreground rounded-lg py-3 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <ShieldCheck className="w-4 h-4" /> Admin Login
            </button>
            <Link href="/forgot-password" className="block text-center text-xs text-muted-foreground underline pt-1">
              Forgot password?
            </Link>
            {noAdminYet && (
              <div className="border-t pt-3 text-center space-y-2">
                <p className="text-xs text-muted-foreground">No administrator exists yet. Create the first admin account with the email and password above.</p>
                <button type="button" disabled={busy} onClick={createFirstAdmin} className="w-full border-2 border-secondary text-secondary rounded-lg py-2 font-bold text-sm">
                  Create first admin account
                </button>
              </div>
            )}
          </motion.form>
        </div>
      </div>
    </div>
  );
}
