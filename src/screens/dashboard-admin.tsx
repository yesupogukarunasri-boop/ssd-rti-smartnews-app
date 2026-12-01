// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useEffect, useMemo, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { useStore, NewsItem, updateNews, deleteNews } from "@/lib/store";
import {
  LogOut, CheckCircle2, XCircle, Trash2, Users, Megaphone,
  Clock, FileCheck, FileX, Plus, Search, Copy, KeyRound,
  Power, MapPin, Phone, Mail, IdCard, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { resolveImages } from "@/lib/media";
import { getAds, addAd as addAdRow, deleteAd as deleteAdRow } from "@/lib/ads";
import { signOut } from "@/lib/auth";
import { formatDistanceToNow } from "date-fns";

type Tab = "pending" | "approved" | "rejected" | "reporters" | "ads";

export default function DashboardAdmin() {
  const [, setLocation] = useLocation();
  const { news, auth } = useStore();
  const user = auth.isAdmin ? { name: auth.user?.email ?? "Admin" } : null;
  const [tab, setTab] = useState<Tab>("pending");
  const [reporterReqs, setReporterReqs] = useState<any[]>([]);
  const [ads, setAds] = useState<any[]>([]);
  const [newAd, setNewAd] = useState({
    title: "",
    image: "",
    type: "Banner",
  });

  const loadReporters = async () => {
    const { data } = await supabase.from("reporters").select("*").order("created_at", { ascending: false });
    const rows = data ?? [];
    const urls = await resolveImages(rows.map((r) => r.photo_url));
    setReporterReqs(rows.map((r) => ({
      id: r.id, userId: r.user_id, name: r.name, mobile: r.mobile, email: r.email, address: r.address,
      districtState: r.district_state, experience: r.experience, photo: urls.get(r.photo_url) ?? "",
      reason: r.reason, submittedAt: new Date(r.created_at).getTime(), status: r.status,
      reporterId: r.reporter_code ?? "", username: r.email, password: "Reporter's own password (set at registration)",
      disabled: !r.enabled, approvedAt: r.approved_at ? new Date(r.approved_at).getTime() : undefined,
    })));
  };
  const loadAds = async () => setAds(await getAds());

  useEffect(() => {
    if (auth.loading) return;
    if (!auth.isAdmin) {
      setLocation("/login/admin");
      return;
    }
    void loadReporters();
    void loadAds();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.loading, auth.isAdmin]);

  const grouped = useMemo(
    () => ({
      pending: news.filter((n) => n.status === "pending"),
      approved: news.filter((n) => n.status === "approved"),
      rejected: news.filter((n) => n.status === "rejected"),
    }),
    [news],
  );

  const update = async (id: string, status: NewsItem["status"]) => {
    try {
      await updateNews(id, status);
      toast.success(`News ${status}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "News could not be updated");
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this news permanently?")) return;
    try {
      await deleteNews(id);
      toast.success("News deleted");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "News could not be deleted");
    }
  };

  const [reporterSearch, setReporterSearch] = useState("");
  const [credentialsPopup, setCredentialsPopup] = useState<any | null>(null);

  const approveReporter = async (id: string) => {
    const target = reporterReqs.find((r) => r.id === id);
    if (!target) return;
    const { data: code, error } = await supabase.rpc("approve_reporter", { _id: id });
    if (error) { toast.error("Could not approve reporter"); return; }
    await loadReporters();
    setCredentialsPopup({ name: target.name, reporterId: code, username: target.email, password: "Reporter's own password (set at registration)" });
    toast.success("Reporter approved");
  };

  const setReporter = async (id: string, patch: { status?: string; enabled?: boolean }, msg: string) => {
    const { error } = await supabase.from("reporters").update(patch).eq("id", id);
    if (error) { toast.error("Update failed"); return; }
    await loadReporters();
    toast.success(msg);
  };

  const rejectReporter = (id: string) => void setReporter(id, { status: "rejected" }, "Reporter rejected");

  const deleteReporter = async (id: string) => {
    if (!window.confirm("Remove this reporter record?")) return;
    const { error } = await supabase.from("reporters").delete().eq("id", id);
    if (error) { toast.error("Delete failed"); return; }
    await loadReporters();
    toast.success("Reporter removed");
  };

  const resetReporterPassword = async (id: string) => {
    const target = reporterReqs.find((r) => r.id === id);
    if (!target?.email) return;
    const { error } = await supabase.auth.resetPasswordForEmail(target.email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) toast.error("Could not send reset email");
    else toast.success(`Password reset link sent to ${target.email}`);
  };

  const toggleReporterDisabled = (id: string) => {
    const target = reporterReqs.find((r) => r.id === id);
    if (!target) return;
    const willDisable = !target.disabled;
    void setReporter(id, { enabled: !willDisable }, willDisable ? "Reporter disabled" : "Reporter enabled");
  };

  const reporterPostCount = (name: string) =>
    news.filter(
      (n) => (n.reporterName || "").toLowerCase() === name.toLowerCase(),
    ).length;

  const addAd = async () => {
    if (!newAd.title) {
      toast.error("Ad title required");
      return;
    }
    try {
      await addAdRow(newAd);
      setNewAd({ title: "", image: "", type: "Banner" });
      await loadAds();
      toast.success("Ad added");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Ad could not be added");
    }
  };

  const deleteAd = async (id: string) => {
    try { await deleteAdRow(id); await loadAds(); } catch (e) { toast.error(e instanceof Error ? e.message : "Delete failed"); }
  };

  const logout = async () => {
    await signOut();
    setLocation("/post-news");
  };

  if (!user) return null;

  const tabs: { id: Tab; label: string; icon: any; count?: number }[] = [
    { id: "pending", label: "Pending", icon: Clock, count: grouped.pending.length },
    { id: "approved", label: "Approved", icon: FileCheck, count: grouped.approved.length },
    { id: "rejected", label: "Rejected", icon: FileX, count: grouped.rejected.length },
    { id: "reporters", label: "Reporters", icon: Users, count: reporterReqs.filter(r => r.status === "pending").length },
    { id: "ads", label: "Ads", icon: Megaphone, count: ads.length },
  ];

  return (
    <div className="min-h-[100dvh] w-full bg-slate-50 flex justify-center">
      <div className="w-full max-w-[480px] bg-background flex flex-col">
        <header className="bg-secondary text-secondary-foreground p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-lg p-1">
              <Logo className="w-9 h-9" />
            </div>
            <div>
              <h1 className="font-bold text-sm">Admin Dashboard</h1>
              <p className="text-[10px] opacity-80">{user.name}</p>
            </div>
          </div>
          <button onClick={logout} className="p-2 active:scale-95">
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        <div className="grid grid-cols-4 gap-2 p-3 bg-gradient-to-br from-slate-50 to-slate-100 border-b">
          <StatCard
            label="Total"
            value={news.length}
            color="text-secondary"
            bg="bg-blue-50"
          />
          <StatCard
            label="Pending"
            value={grouped.pending.length}
            color="text-amber-600"
            bg="bg-amber-50"
          />
          <StatCard
            label="Approved"
            value={grouped.approved.length}
            color="text-emerald-600"
            bg="bg-emerald-50"
          />
          <StatCard
            label="Reporters"
            value={
              reporterReqs.filter((r) => r.status === "approved").length
            }
            color="text-primary"
            bg="bg-red-50"
          />
        </div>

        <div className="flex bg-card border-b overflow-x-auto no-scrollbar sticky top-0 z-10">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex-1 min-w-[80px] flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold relative transition-colors",
                  tab === t.id
                    ? "text-primary"
                    : "text-muted-foreground",
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="flex items-center gap-1">
                  {t.label}
                  {t.count !== undefined && t.count > 0 && (
                    <span className="bg-primary text-primary-foreground text-[9px] px-1.5 py-0.5 rounded-full">
                      {t.count}
                    </span>
                  )}
                </span>
                {tab === t.id && (
                  <motion.div
                    layoutId="adminTab"
                    className="absolute bottom-0 inset-x-2 h-0.5 bg-primary rounded-full"
                  />
                )}
              </button>
            );
          })}
        </div>

        <div className="flex-1 p-3 space-y-3 pb-20">
          {tab === "pending" && (
            <NewsList
              items={grouped.pending}
              actions={(n) => (
                <>
                  <ActionBtn
                    onClick={() => update(n.id, "approved")}
                    className="bg-green-600 text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </ActionBtn>
                  <ActionBtn
                    onClick={() => update(n.id, "rejected")}
                    className="bg-orange-500 text-white"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </ActionBtn>
                  <ActionBtn
                    onClick={() => remove(n.id)}
                    className="bg-destructive text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </ActionBtn>
                </>
              )}
              empty="No pending news"
            />
          )}

          {tab === "approved" && (
            <NewsList
              items={grouped.approved}
              actions={(n) => (
                <>
                  <ActionBtn
                    onClick={() => update(n.id, "rejected")}
                    className="bg-orange-500 text-white"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Unpublish
                  </ActionBtn>
                  <ActionBtn
                    onClick={() => remove(n.id)}
                    className="bg-destructive text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </ActionBtn>
                </>
              )}
              empty="No approved news"
            />
          )}

          {tab === "rejected" && (
            <NewsList
              items={grouped.rejected}
              actions={(n) => (
                <>
                  <ActionBtn
                    onClick={() => update(n.id, "approved")}
                    className="bg-green-600 text-white"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                  </ActionBtn>
                  <ActionBtn
                    onClick={() => remove(n.id)}
                    className="bg-destructive text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </ActionBtn>
                </>
              )}
              empty="No rejected news"
            />
          )}

          {tab === "reporters" && (
            <ReportersSection
              reporters={reporterReqs}
              search={reporterSearch}
              setSearch={setReporterSearch}
              onApprove={approveReporter}
              onReject={rejectReporter}
              onDelete={deleteReporter}
              onResetPassword={resetReporterPassword}
              onToggleDisabled={toggleReporterDisabled}
              postCount={reporterPostCount}
              showCredentialsAgain={(r) =>
                setCredentialsPopup({
                  name: r.name,
                  reporterId: r.reporterId,
                  username: r.username,
                  password: r.password,
                  title: "Reporter Credentials",
                })
              }
            />
          )}

          {tab === "ads" && (
            <div className="space-y-3">
              <div className="bg-card border rounded-xl p-4 shadow-sm space-y-2">
                <h3 className="font-bold">Add Advertisement</h3>
                <input
                  value={newAd.title}
                  onChange={(e) =>
                    setNewAd({ ...newAd, title: e.target.value })
                  }
                  placeholder="Ad title"
                  className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none"
                />
                <input
                  value={newAd.image}
                  onChange={(e) =>
                    setNewAd({ ...newAd, image: e.target.value })
                  }
                  placeholder="Image URL (optional)"
                  className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none"
                />
                <select
                  value={newAd.type}
                  onChange={(e) =>
                    setNewAd({ ...newAd, type: e.target.value })
                  }
                  className="w-full border-2 rounded-lg px-3 py-2 text-sm focus:border-primary outline-none"
                >
                  <option>Banner</option>
                  <option>Poster</option>
                  <option>Category</option>
                </select>
                <button
                  onClick={addAd}
                  className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Add Ad
                </button>
              </div>

              {ads.length === 0 ? (
                <Empty msg="No ads yet" />
              ) : (
                ads.map((a) => (
                  <div
                    key={a.id}
                    className="bg-card border rounded-xl p-3 flex items-center gap-3 shadow-sm"
                  >
                    {a.image ? (
                      <img
                        src={a.image}
                        className="w-12 h-12 object-cover rounded"
                        alt=""
                      />
                    ) : (
                      <div className="w-12 h-12 bg-muted rounded flex items-center justify-center">
                        <Megaphone className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="font-semibold text-sm">{a.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {a.type}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteAd(a.id)}
                      className="text-destructive p-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {credentialsPopup && (
          <CredentialsPopup
            data={credentialsPopup}
            onClose={() => setCredentialsPopup(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function NewsList({
  items,
  actions,
  empty,
}: {
  items: NewsItem[];
  actions: (n: NewsItem) => React.ReactNode;
  empty: string;
}) {
  if (items.length === 0) return <Empty msg={empty} />;
  return (
    <>
      {items.map((n) => (
        <motion.div
          key={n.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border rounded-xl overflow-hidden shadow-sm"
        >
          <div className="flex">
            <img
              src={n.image}
              className="w-24 h-24 object-cover shrink-0"
              alt=""
            />
            <div className="p-3 flex-1 min-w-0">
              <span className="inline-block bg-primary text-primary-foreground text-[10px] px-1.5 py-0.5 rounded mb-1">
                {n.category}
              </span>
              <h3 className="font-bold text-sm leading-tight line-clamp-2">
                {n.title}
              </h3>
              <p className="text-[10px] text-muted-foreground mt-1">
                {n.reporterName} •{" "}
                {formatDistanceToNow(n.timestamp, { addSuffix: true })}
              </p>
            </div>
          </div>
          <div className="flex gap-1.5 p-2 border-t bg-muted/30">
            {actions(n)}
          </div>
        </motion.div>
      ))}
    </>
  );
}

function ActionBtn({
  onClick,
  className,
  children,
}: {
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 rounded-md px-2 py-1.5 text-xs font-bold flex items-center justify-center gap-1 active:scale-95 transition-transform",
        className,
      )}
    >
      {children}
    </button>
  );
}

function Empty({ msg }: { msg: string }) {
  return (
    <div className="text-center py-12 text-muted-foreground text-sm">
      {msg}
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
  bg,
}: {
  label: string;
  value: number;
  color: string;
  bg: string;
}) {
  return (
    <div className={`${bg} rounded-xl p-2.5 text-center border`}>
      <div className={`text-2xl font-bold ${color} leading-tight`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide font-semibold text-muted-foreground mt-0.5">
        {label}
      </div>
    </div>
  );
}

function ReportersSection({
  reporters,
  search,
  setSearch,
  onApprove,
  onReject,
  onDelete,
  onResetPassword,
  onToggleDisabled,
  postCount,
  showCredentialsAgain,
}: {
  reporters: any[];
  search: string;
  setSearch: (s: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onDelete: (id: string) => void;
  onResetPassword: (id: string) => void;
  onToggleDisabled: (id: string) => void;
  postCount: (name: string) => number;
  showCredentialsAgain: (r: any) => void;
}) {
  const pending = reporters.filter((r) => r.status === "pending");
  const approved = reporters
    .filter((r) => r.status === "approved")
    .filter((r) => {
      if (!search.trim()) return true;
      const q = search.trim().toLowerCase();
      return (
        (r.name || "").toLowerCase().includes(q) ||
        (r.reporterId || "").toLowerCase().includes(q) ||
        (r.username || "").toLowerCase().includes(q) ||
        (r.mobile || "").toLowerCase().includes(q) ||
        (r.email || r.gmail || "").toLowerCase().includes(q)
      );
    });
  const rejected = reporters.filter((r) => r.status === "rejected");

  return (
    <div className="space-y-5">
      <section>
        <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" /> Pending Applications
          <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
            {pending.length}
          </span>
        </h2>
        {pending.length === 0 ? (
          <Empty msg="No pending applications" />
        ) : (
          <div className="space-y-3">
            {pending.map((r) => (
              <PendingApplicationCard
                key={r.id}
                r={r}
                onApprove={() => onApprove(r.id)}
                onReject={() => onReject(r.id)}
                onDelete={() => onDelete(r.id)}
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" /> Approved Reporters
          <span className="bg-emerald-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
            {reporters.filter((r) => r.status === "approved").length}
          </span>
        </h2>
        <div className="relative mb-3">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, ID, mobile…"
            className="w-full bg-card border-2 border-border focus:border-primary rounded-lg pl-9 pr-3 py-2 text-sm outline-none"
          />
        </div>
        {approved.length === 0 ? (
          <Empty
            msg={
              search
                ? "No reporters match your search"
                : "No approved reporters yet"
            }
          />
        ) : (
          <div className="space-y-3">
            {approved.map((r) => (
              <ApprovedReporterCard
                key={r.id}
                r={r}
                postCount={postCount(r.name)}
                onResetPassword={() => onResetPassword(r.id)}
                onToggleDisabled={() => onToggleDisabled(r.id)}
                onDelete={() => onDelete(r.id)}
                onShowCredentials={() => showCredentialsAgain(r)}
              />
            ))}
          </div>
        )}
      </section>

      {rejected.length > 0 && (
        <section>
          <h2 className="text-xs font-bold uppercase tracking-wide text-muted-foreground mb-2 flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" /> Rejected
            <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
              {rejected.length}
            </span>
          </h2>
          <div className="space-y-2">
            {rejected.map((r) => (
              <div
                key={r.id}
                className="bg-card border rounded-lg p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{r.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {r.mobile} • {r.email || r.gmail}
                  </p>
                </div>
                <button
                  onClick={() => onDelete(r.id)}
                  className="text-red-600 p-2 active:scale-95"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PendingApplicationCard({
  r,
  onApprove,
  onReject,
  onDelete,
}: {
  r: any;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="bg-card border rounded-xl p-4 shadow-sm">
      <div className="flex gap-3">
        {r.photo ? (
          <img
            src={r.photo}
            alt={r.name}
            className="w-14 h-14 rounded-lg object-cover border"
          />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center text-muted-foreground border">
            <Users className="w-6 h-6" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-sm truncate">{r.name}</h3>
          <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
            <Phone className="w-3 h-3" /> {r.mobile}
          </p>
          <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
            <Mail className="w-3 h-3" /> {r.email || r.gmail}
          </p>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold uppercase bg-yellow-100 text-yellow-700 h-fit">
          Pending
        </span>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-1 text-[11px] text-muted-foreground bg-slate-50 rounded-lg p-2.5 border">
        {r.address && (
          <div className="flex items-start gap-1.5">
            <MapPin className="w-3 h-3 mt-0.5 shrink-0" />
            <span>{r.address}</span>
          </div>
        )}
        {r.districtState && <div>📍 {r.districtState}</div>}
        {r.experience && <div>💼 {r.experience}</div>}
        {r.reason && <div className="italic">"{r.reason}"</div>}
        <div className="text-[10px] mt-1">
          Applied {formatDistanceToNow(r.submittedAt, { addSuffix: true })}
        </div>
      </div>

      <div className="flex gap-2 mt-3">
        <ActionBtn onClick={onApprove} className="bg-green-600 text-white">
          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
        </ActionBtn>
        <ActionBtn onClick={onReject} className="bg-destructive text-white">
          <XCircle className="w-3.5 h-3.5" /> Reject
        </ActionBtn>
        <button
          onClick={onDelete}
          className="bg-slate-100 text-slate-600 px-3 rounded-md flex items-center justify-center active:scale-95"
          title="Delete"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function ApprovedReporterCard({
  r,
  postCount,
  onResetPassword,
  onToggleDisabled,
  onDelete,
  onShowCredentials,
}: {
  r: any;
  postCount: number;
  onResetPassword: () => void;
  onToggleDisabled: () => void;
  onDelete: () => void;
  onShowCredentials: () => void;
}) {
  const disabled = !!r.disabled;
  return (
    <div
      className={cn(
        "bg-card border rounded-xl p-4 shadow-sm",
        disabled && "opacity-70",
      )}
    >
      <div className="flex gap-3 items-center">
        {r.photo ? (
          <img
            src={r.photo}
            alt={r.name}
            className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 border-2 border-emerald-500 font-bold">
            {(r.name || "?").charAt(0).toUpperCase()}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-sm truncate">{r.name}</h3>
            {disabled && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase bg-red-100 text-red-700">
                Disabled
              </span>
            )}
          </div>
          <p className="text-[11px] text-muted-foreground truncate">
            <span className="font-mono font-bold text-primary">
              {r.reporterId}
            </span>
            {" • "}
            <span className="font-mono">{r.username}</span>
          </p>
          <p className="text-[10px] text-muted-foreground truncate">
            {r.mobile} • {r.districtState || r.email || r.gmail}
          </p>
        </div>
        <div className="text-center">
          <div className="text-base font-bold text-secondary leading-none">
            {postCount}
          </div>
          <div className="text-[9px] text-muted-foreground uppercase tracking-wide">
            posts
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 mt-3">
        <SmallBtn
          onClick={onShowCredentials}
          className="bg-blue-50 text-secondary border border-blue-200"
          icon={<Copy className="w-3 h-3" />}
          label="View"
        />
        <SmallBtn
          onClick={onResetPassword}
          className="bg-amber-50 text-amber-700 border border-amber-200"
          icon={<KeyRound className="w-3 h-3" />}
          label="Reset"
        />
        <SmallBtn
          onClick={onToggleDisabled}
          className={cn(
            "border",
            disabled
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-slate-50 text-slate-700 border-slate-200",
          )}
          icon={<Power className="w-3 h-3" />}
          label={disabled ? "Enable" : "Disable"}
        />
        <SmallBtn
          onClick={onDelete}
          className="bg-red-50 text-red-700 border border-red-200"
          icon={<Trash2 className="w-3 h-3" />}
          label="Delete"
        />
      </div>
    </div>
  );
}

function SmallBtn({
  onClick,
  className,
  icon,
  label,
}: {
  onClick: () => void;
  className: string;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md py-1.5 text-[10px] font-bold flex flex-col items-center gap-0.5 active:scale-95",
        className,
      )}
    >
      {icon}
      {label}
    </button>
  );
}

function CredentialsPopup({
  data,
  onClose,
}: {
  data: {
    name: string;
    reporterId: string;
    username: string;
    password: string;
    title?: string;
  };
  onClose: () => void;
}) {
  const shareMessage = `Congratulations! Your reporter application has been approved.

Reporter ID: ${data.reporterId}
Username: ${data.username}
Password: ${data.password}

Login here: ${window.location.origin}/login/reporter`;

  const copyAll = () => {
    navigator.clipboard.writeText(shareMessage);
    toast.success("Login message copied — share with the reporter");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: "spring", damping: 22 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
      >
        <div className="bg-gradient-to-br from-primary to-secondary p-5 text-center text-white relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.15, type: "spring" }}
            className="bg-white/20 backdrop-blur w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2"
          >
            <CheckCircle2 className="w-8 h-8 text-white" />
          </motion.div>
          <h2 className="text-lg font-bold">
            {data.title || "Reporter Approved Successfully"}
          </h2>
          <p className="text-xs opacity-90 mt-0.5">{data.name}</p>
        </div>

        <div className="p-4 space-y-2.5">
          <CredRow label="Reporter ID" value={data.reporterId} accent="text-primary" />
          <CredRow label="Username" value={data.username} accent="text-secondary" />
          <CredRow label="Password" value={data.password} accent="text-emerald-700" />

          <div className="bg-slate-50 border rounded-lg p-3 text-[11px] text-slate-700 leading-relaxed whitespace-pre-line max-h-40 overflow-y-auto">
            {shareMessage}
          </div>

          <button
            onClick={copyAll}
            className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-bold text-sm flex items-center justify-center gap-2 active:scale-95"
          >
            <Copy className="w-4 h-4" /> Copy Login Message
          </button>
          <button
            onClick={onClose}
            className="w-full border-2 border-border text-foreground rounded-lg py-2 font-semibold text-sm active:scale-95"
          >
            Close
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function CredRow({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="border-2 border-dashed border-border rounded-lg p-2.5 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">
          {label}
        </div>
        <div className={cn("font-mono font-bold text-sm truncate", accent)}>
          {value}
        </div>
      </div>
      <button
        onClick={() => {
          navigator.clipboard.writeText(value);
          toast.success(`${label} copied`);
        }}
        className="bg-slate-100 hover:bg-slate-200 active:scale-95 p-1.5 rounded-md text-muted-foreground"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
