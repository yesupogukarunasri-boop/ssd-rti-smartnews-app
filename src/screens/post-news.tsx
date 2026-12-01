// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React from "react";
import { Layout } from "@/components/Layout";
import { Link } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { UserPlus, LogIn, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

export default function PostNews() {
  return (
    <Layout showTopBar={false}>
      <div className="min-h-full flex flex-col p-6 bg-slate-50">
        <div className="pt-10 pb-8 flex justify-center">
          <Logo className="h-24 w-24" />
        </div>
        
        <div className="text-center mb-10">
          <h1 className="text-2xl font-bold text-secondary mb-2">Post News</h1>
          <p className="text-sm text-muted-foreground">Select your portal to continue</p>
        </div>

        <div className="space-y-4 flex-1">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link href="/login/reporter" className="w-full bg-primary text-primary-foreground rounded-xl p-4 flex items-center gap-4 shadow-md">
              <div className="bg-white/20 p-3 rounded-lg">
                <LogIn className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-bold text-lg">Reporter Login</div>
                <div className="text-xs opacity-80">Already a reporter? Login here</div>
              </div>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link href="/login/admin" className="w-full bg-secondary text-secondary-foreground rounded-xl p-4 flex items-center gap-4 shadow-md">
              <div className="bg-white/10 p-3 rounded-lg">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-bold text-lg">Admin Login</div>
                <div className="text-xs opacity-80">Manage portal & approvals</div>
              </div>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link href="/register/reporter" className="w-full bg-white border-2 border-primary text-primary rounded-xl p-4 flex items-center gap-4 shadow-sm">
              <div className="bg-primary/10 p-3 rounded-lg">
                <UserPlus className="w-6 h-6" />
              </div>
              <div className="text-left">
                <div className="font-bold text-lg">Become Reporter</div>
                <div className="text-xs opacity-80">Apply to join our news network</div>
              </div>
            </Link>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
}
