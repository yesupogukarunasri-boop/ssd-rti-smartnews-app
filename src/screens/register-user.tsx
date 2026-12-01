// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useState } from "react";
import { useLocation, Link } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { ArrowLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function RegisterUser() {
  const [, setLocation] = useLocation();
  const [mobile, setMobile] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [email, setEmail] = useState("");
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password,
      options: { emailRedirectTo: `${window.location.origin}/home`, data: { name: username.trim(), mobile: mobile.trim() } },
    });
    if (error) { toast.error(error.message); return; }
    if (!data.session) {
      toast.success("Check your email to confirm your account.");
      return;
    }
    toast.success("Welcome! Registration successful.");
    setTimeout(() => setLocation("/home"), 600);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-secondary to-primary flex justify-center">
      <div className="w-full max-w-[480px] flex flex-col">
        <div className="px-4 pt-4">
          <Link
            href="/profile"
            className="inline-flex items-center gap-1 text-white/90 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
          <div className="bg-white rounded-3xl p-3 shadow-2xl mb-6">
            <Logo className="w-24 h-24" />
          </div>

          <h1 className="text-white text-2xl font-bold mb-1">
            నమోదు చేసుకోండి
          </h1>
          <p className="text-white/80 text-sm mb-8">Create your account</p>

          <form
            onSubmit={handleSubmit}
            className="w-full bg-white rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Mobile Number
              </label>
              <input
                type="tel"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="9876543210"
                required
                className="mt-1 w-full border-2 focus:border-primary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Username
              </label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="your_name"
                required
                className="mt-1 w-full border-2 focus:border-primary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-1 w-full border-2 focus:border-primary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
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
                required
                className="mt-1 w-full border-2 focus:border-primary rounded-lg px-4 py-3 text-sm outline-none transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform"
            >
              <UserPlus className="w-4 h-4" /> రిజిస్టర్
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
