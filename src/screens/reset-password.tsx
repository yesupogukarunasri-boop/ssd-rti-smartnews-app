import React, { useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function ResetPassword() {
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated. Please log in.");
    await supabase.auth.signOut();
    setLocation("/post-news");
  };
  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-primary to-secondary flex justify-center">
      <div className="w-full max-w-[480px] flex flex-col items-center justify-center px-6">
        <div className="bg-white rounded-3xl p-3 shadow-2xl mb-6"><Logo className="w-24 h-24" /></div>
        <h1 className="text-white text-2xl font-bold mb-6">Set New Password</h1>
        <form onSubmit={submit} className="w-full bg-white rounded-2xl p-6 shadow-xl space-y-4">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide" htmlFor="rp-pw">New Password</label>
          <input id="rp-pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border-2 focus:border-primary rounded-lg px-4 py-3 text-sm outline-none" />
          <button type="submit" className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-bold text-sm">Update password</button>
        </form>
      </div>
    </div>
  );
}
