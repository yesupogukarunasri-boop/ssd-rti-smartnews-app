// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React from "react";
import { Layout } from "@/components/Layout";
import { Logo } from "@/components/Logo";
import { Link, useLocation } from "@/lib/router-compat";
import { useStore } from "@/lib/store";
import { signOut, changeEmail, useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { 
  User, MapPin, Bookmark, CheckCircle2, List, 
  Gift, FileText, Settings, Info, Phone, LogIn, LogOut, Shield
} from "lucide-react";

export default function Profile() {
  const { user } = useStore();
  const [, setLocation] = useLocation();
  const auth = useAuth();
  const [newEmail, setNewEmail] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const submitEmail = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await changeEmail(newEmail);
      toast.success("Check your inbox to confirm the new email");
      setNewEmail("");
    } catch (err) {
      toast.error(err?.message || "Could not change email");
    } finally { setBusy(false); }
  };

  const handleLogout = () => {
    void signOut().then(() => setLocation('/home'));
  };

  const menuItems = [
    { icon: User, label: "Edit Profile", path: "#" },
    { icon: MapPin, label: "Change Location", path: "#" },
    { icon: Bookmark, label: "Saved News", path: "/saved" },
    { icon: CheckCircle2, label: "Fact Check", path: "#" },
    { icon: List, label: "Categories", path: "#" },
    { icon: Gift, label: "Refer & Earn", path: "#" },
    { icon: FileText, label: "Digital Newspaper", path: "#" },
    { icon: Settings, label: "Settings", path: "#" },
    { icon: Info, label: "About", path: "#" },
    { icon: Phone, label: "Contact", path: "#" },
  ];

  return (
    <Layout>
      <div className="bg-primary text-primary-foreground pt-12 pb-6 px-6 flex flex-col items-center justify-center shadow-md">
        <Logo variant="white-bg" className="w-20 h-20 mb-4 rounded-xl shadow-lg" />
        <h2 className="text-xl font-bold">{user ? `Hello, ${user.id}` : "Guest User"}</h2>
        {user?.role && (
          <span className="text-xs bg-white/20 px-3 py-1 rounded-full mt-2 capitalize font-medium">
            {user.role}
          </span>
        )}
      </div>

      <div className="py-4 pb-24">
        {user?.role === 'reporter' && (
          <div className="px-4 mb-2">
            <Link href="/dashboard/reporter" className="flex items-center gap-3 p-3 bg-blue-50 text-blue-700 rounded-lg font-medium">
              <User className="w-5 h-5" />
              <span>Reporter Dashboard</span>
            </Link>
          </div>
        )}
        {user?.role === 'admin' && (
          <div className="px-4 mb-2">
            <Link href="/dashboard/admin" className="flex items-center gap-3 p-3 bg-purple-50 text-purple-700 rounded-lg font-medium">
              <Shield className="w-5 h-5" />
              <span>Admin Dashboard</span>
            </Link>
          </div>
        )}

        <div className="bg-card border-y">
          {menuItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <Link key={i} href={item.path} className="flex items-center gap-4 p-4 border-b last:border-0 active:bg-muted transition-colors">
                <div className="text-muted-foreground"><Icon className="w-5 h-5" /></div>
                <span className="flex-1 font-medium">{item.label}</span>
                <div className="text-muted-foreground">›</div>
              </Link>
            );
          })}
        </div>

        {auth.user && (
          <form onSubmit={submitEmail} className="mt-6 bg-card border-y p-4 space-y-2">
            <p className="text-sm font-medium">Login email: <span className="text-muted-foreground">{auth.user.email}</span></p>
            <label className="block text-xs font-semibold text-muted-foreground uppercase">New login email</label>
            <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="new@example.com" className="w-full border-2 border-border rounded-lg px-3 py-2 text-sm" />
            <button type="submit" disabled={busy} className="w-full bg-primary text-primary-foreground rounded-lg py-2 font-bold text-sm">Change Email</button>
          </form>
        )}

        <div className="mt-6 bg-card border-y">
          {!user ? (
            <>
              <Link href="/register/reporter" className="flex items-center gap-4 p-4 border-b active:bg-muted transition-colors">
                <div className="text-primary"><User className="w-5 h-5" /></div>
                <span className="flex-1 font-medium text-primary">Register Reporter</span>
              </Link>
              <Link href="/post-news" className="flex items-center gap-4 p-4 active:bg-muted transition-colors">
                <div className="text-primary"><LogIn className="w-5 h-5" /></div>
                <span className="flex-1 font-medium text-primary">Login</span>
              </Link>
            </>
          ) : (
            <button onClick={handleLogout} className="flex w-full items-center gap-4 p-4 active:bg-muted transition-colors">
              <div className="text-destructive"><LogOut className="w-5 h-5" /></div>
              <span className="flex-1 text-left font-medium text-destructive">Logout</span>
            </button>
          )}
        </div>
      </div>
    </Layout>
  );
}
