import React, { useState } from "react";
import { Link } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/reset-password` });
    if (error) toast.error(error.message);
    else setSent(true);
  };
  return (
    <div className="min-h-[100dvh] w-full bg-gradient-to-br from-primary to-secondary flex justify-center">
      <div className="w-full max-w-[480px] flex flex-col px-6 py-6">
        <Link href="/post-news" className="inline-flex items-center gap-1 text-white/90 text-sm"><ArrowLeft className="w-4 h-4" /> Back</Link>
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="bg-white rounded-3xl p-3 shadow-2xl mb-6"><Logo className="w-24 h-24" /></div>
          <h1 className="text-white text-2xl font-bold mb-6">Forgot Password</h1>
          <form onSubmit={submit} className="w-full bg-white rounded-2xl p-6 shadow-xl space-y-4">
            {sent ? (
              <p className="text-sm text-center">If an account exists for that email, a reset link has been sent.</p>
            ) : (
              <>
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide" htmlFor="fp-email">Email</label>
                <input id="fp-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border-2 focus:border-primary rounded-lg px-4 py-3 text-sm outline-none" />
                <button type="submit" className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-bold text-sm">Send reset link</button>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
