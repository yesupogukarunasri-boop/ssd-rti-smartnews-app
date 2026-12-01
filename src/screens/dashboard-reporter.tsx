// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useEffect, useState } from "react";
import { useLocation } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { Category, addNews, uploadNewsImage } from "@/lib/store";
import { useAuth, signOut } from "@/lib/auth";
import { LogOut, Send, Eye, Image as ImageIcon, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const CATEGORIES: Category[] = [
  "రాజకీయాలు", "టెక్నాలజీ", "క్రీడలు", "సినిమా", "వ్యాపారం",
  "నేరాలు", "వాతావరణం", "జాతీయ", "తెలంగాణ", "ఆంధ్రప్రదేశ్",
  "విద్య", "హెల్త్",
];

export default function DashboardReporter() {
  const [, setLocation] = useLocation();
  const auth = useAuth();
  const user = auth.isActiveReporter && auth.reporter
    ? { name: auth.reporter.name, reporterId: auth.reporter.reporter_code ?? "" }
    : null;
  const [showSuccess, setShowSuccess] = useState(false);
  const [preview, setPreview] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);


  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "రాజకీయాలు" as Category,
    image: "",
    state: "",
    district: "",
    mandal: "",
    village: "",
    location: "",
    reporterName: "",
  });

  useEffect(() => {
    if (auth.loading) return;
    if (!auth.isActiveReporter) {
      if (auth.reporter && auth.reporter.status !== "approved") toast.error("Your reporter account is waiting for admin approval");
      else if (auth.reporter && !auth.reporter.enabled) toast.error("Your account is currently disabled. Contact admin.");
      setLocation("/login/reporter");
      return;
    }
    setForm((f) => ({ ...f, reporterName: auth.reporter?.name || "" }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.loading, auth.isActiveReporter]);

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be smaller than 10MB");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () =>
      setForm((f) => ({ ...f, image: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!form.title || !form.description || !imageFile) {
      toast.error("Title, description and image are required");
      return;
    }
    setSubmitting(true);
    try {
      const imageUrl = await uploadNewsImage(imageFile);
      await addNews({
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        image: imageUrl,
        reporterName: form.reporterName,
        reporterId: user?.reporterId || "",
        location: [form.village, form.mandal, form.district, form.state]
          .filter(Boolean)
          .join(", ") || form.location || "Unknown",
      });
      setShowSuccess(true);
      setImageFile(null);
      setForm((f) => ({
        ...f,
        title: "",
        description: "",
        image: "",
        state: "",
        district: "",
        mandal: "",
        village: "",
        location: "",
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "News could not be submitted");
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => {
    void signOut().then(() => setLocation("/post-news"));
  };

  if (!user) return null;

  return (
    <div className="min-h-[100dvh] w-full bg-slate-50 flex justify-center">
      <div className="w-full max-w-[480px] bg-background flex flex-col">
        <header className="bg-primary text-primary-foreground p-4 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-3">
            <div className="bg-white rounded-lg p-1">
              <Logo className="w-9 h-9" />
            </div>
            <div>
              <h1 className="font-bold text-sm">Reporter Dashboard</h1>
              <p className="text-[10px] opacity-80">{user.name} • {(user?.reporterId ?? "")}</p>
            </div>
          </div>
          <button onClick={logout} className="p-2 active:scale-95">
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-4 space-y-3 pb-28">
          <h2 className="font-bold text-lg text-secondary">Upload News</h2>

          <Field label="News Title" required>
            <input
              value={form.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="Telugu news title..."
              required
              className="input"
            />
          </Field>

          <Field label="Full Description" required>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              rows={4}
              placeholder="Full news description..."
              required
              className="input resize-none"
            />
          </Field>

          <Field label="Category">
            <select
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
              className="input"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Upload Image" required>
            <label className="block border-2 border-dashed rounded-lg p-3 cursor-pointer hover:border-primary transition-colors">
              {form.image ? (
                <img
                  src={form.image}
                  alt="preview"
                  className="w-full h-40 object-cover rounded"
                />
              ) : (
                <div className="flex flex-col items-center justify-center py-6 text-muted-foreground text-sm">
                  <ImageIcon className="w-6 h-6 mb-1" /> Tap to choose image
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImage}
                className="hidden"
              />
            </label>
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field label="State">
              <input
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                className="input"
              />
            </Field>
            <Field label="District">
              <input
                value={form.district}
                onChange={(e) => update("district", e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Mandal">
              <input
                value={form.mandal}
                onChange={(e) => update("mandal", e.target.value)}
                className="input"
              />
            </Field>
            <Field label="Village">
              <input
                value={form.village}
                onChange={(e) => update("village", e.target.value)}
                className="input"
              />
            </Field>
          </div>

          <Field label="Location (free text)">
            <input
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              placeholder="Optional landmark..."
              className="input"
            />
          </Field>

          <Field label="Reporter Name">
            <input
              value={form.reporterName}
              onChange={(e) => update("reporterName", e.target.value)}
              className="input"
            />
          </Field>

          <Field label="Reporter ID (auto)">
            <input value={(user?.reporterId ?? "")} disabled className="input opacity-70" />
          </Field>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPreview(true)}
              className="border-2 border-secondary text-secondary rounded-lg py-3 font-bold text-sm flex items-center justify-center gap-2 active:scale-95"
            >
              <Eye className="w-4 h-4" /> Preview
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-primary text-primary-foreground rounded-lg py-3 font-bold text-sm flex items-center justify-center gap-2 active:scale-95"
            >
              <Send className="w-4 h-4" /> {submitting ? "Uploading..." : "Submit News"}
            </button>
          </div>
        </form>

        <AnimatePresence>
          {preview && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-3"
              onClick={() => setPreview(false)}
            >
              <motion.div
                initial={{ y: 50 }}
                animate={{ y: 0 }}
                exit={{ y: 50 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-2xl w-full max-w-[440px] overflow-hidden shadow-2xl"
              >
                <div className="p-3 border-b font-bold flex items-center justify-between">
                  <span>News Preview</span>
                  <button
                    onClick={() => setPreview(false)}
                    className="text-muted-foreground"
                  >
                    Close
                  </button>
                </div>
                {form.image && (
                  <img
                    src={form.image}
                    className="w-full h-56 object-cover"
                    alt=""
                  />
                )}
                <div className="p-4">
                  <span className="inline-block bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded mb-2">
                    {form.category}
                  </span>
                  <h3 className="font-bold text-lg leading-snug">
                    {form.title || "Title preview"}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2">
                    {form.description || "Description preview"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-3">
                    {form.reporterName} • {(user?.reporterId ?? "")}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}

          {showSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-white rounded-2xl p-8 text-center shadow-2xl max-w-[360px]"
              >
                <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold text-xl mb-2">News Submitted</h3>
                <p className="text-sm text-muted-foreground mb-5">
                  Your news has been submitted successfully and is awaiting
                  admin approval.
                </p>
                <button
                  onClick={() => setShowSuccess(false)}
                  className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-semibold text-sm"
                >
                  OK
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <style>{`
          .input {
            width: 100%;
            background: hsl(var(--card));
            border: 2px solid hsl(var(--border));
            border-radius: 0.5rem;
            padding: 0.625rem 0.75rem;
            font-size: 0.875rem;
            outline: none;
            transition: border-color 0.15s;
          }
          .input:focus { border-color: hsl(var(--primary)); }
        `}</style>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      <div className="mt-1">{children}</div>
    </div>
  );
}
