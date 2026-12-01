// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useState } from "react";
import { useLocation, Link } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { ArrowLeft, LogIn } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { loadAuth, notifyAuthChanged } from "@/lib/auth";
import { uploadPendingPhoto } from "@/lib/reporter-photo";

export default function LoginReporter() {
  const [, setLocation] = useLocation();
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: id.trim(), password });
      if (error) {
        toast.error(/confirm/i.test(error.message) ? "Please confirm your email first (check your inbox)" : "Invalid Email or Password");
        return;
      }
      await uploadPendingPhoto(id.trim());
      const state = await loadAuth();
      const match = state.reporter;
      if (!match) {
        await supabase.auth.signOut();
        toast.error("No reporter application found for this account");
        return;
      }
      if (match.status === "pending") {
        await supabase.auth.signOut();
        toast.error("Your account is waiting for admin approval");
        return;
      }
      if (match.status === "rejected") {
        await supabase.auth.signOut();
        toast.error("Your application was rejected. Please contact admin.");
        return;
      }
      if (!match.enabled) {
        await supabase.auth.signOut();
        toast.error("Your account is currently disabled. Contact admin.");
        return;
      }
      notifyAuthChanged();
      toast.success(`Welcome, ${match.name}!`);
      setLocation("/dashboard/reporter");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-primary via-primary to-secondary flex justify-center">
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

          <h1 className="text-white text-2xl font-bold mb-1">Reporter Login</h1>
          <p className="text-white/80 text-sm mb-8">
            Sign in to submit and manage news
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
                Email
              </label>
              <input
                type="email"
                autoComplete="email"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full border-2 border-border focus:border-primary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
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
                className="mt-1 w-full border-2 border-border focus:border-primary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
                required
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <LogIn className="w-4 h-4" /> Reporter Login
            </button>
            <Link href="/forgot-password" className="block text-center text-xs text-muted-foreground underline pt-1">
              Forgot password?
            </Link>
          </motion.form>

          <Link
            href="/register/reporter"
            className="mt-6 text-white/90 text-sm underline"
          >
            New here? Become a Reporter
          </Link>
        </div>
      </div>
    </div>
  );
}
