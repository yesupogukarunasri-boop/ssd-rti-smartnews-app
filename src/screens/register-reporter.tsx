// @ts-nocheck -- original screen ported from the previous app; data access is typed in src/lib.
import React, { useState } from "react";
import { useLocation, Link } from "@/lib/router-compat";
import { Logo } from "@/components/Logo";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  UserPlus,
  CheckCircle2,
  Camera,
  X,
  LogIn,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { stashPhoto, uploadPendingPhoto } from "@/lib/reporter-photo";

type ReporterApp = {
  id: string;
  name: string;
  mobile: string;
  email: string;
  address: string;
  districtState: string;
  experience: string;
  photo: string;
  reason: string;
  submittedAt: number;
  status: "pending" | "approved" | "rejected";
  reporterId?: string;
  username?: string;
  password?: string;
  approvedAt?: number;
  disabled?: boolean;
};

const EMPTY = {
  name: "",
  mobile: "",
  email: "",
  address: "",
  districtState: "",
  password: "",
  confirm: "",
  experience: "",
  photo: "",
  reason: "",
};

export default function RegisterReporter() {
  const [, setLocation] = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ ...EMPTY });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [photoPreview, setPhotoPreview] = useState<string>("");

  const update = (k: string, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => {
      if (!er[k]) return er;
      const next = { ...er };
      delete next[k];
      return next;
    });
  };

  const validate = (): Record<string, string> => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Enter Full Name";
    if (!form.mobile.trim()) e.mobile = "Enter Mobile Number";
    else if (!/^\d{10}$/.test(form.mobile.trim()))
      e.mobile = "Enter valid 10-digit Mobile Number";
    if (!form.email.trim()) e.email = "Enter Email";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()))
      e.email = "Enter a valid Email";
    if (!form.address.trim()) e.address = "Enter Address";
    if (!form.districtState.trim())
      e.districtState = "Enter District / State";
    if (!form.reason.trim()) e.reason = "Tell us why you want to join";
    if (form.password.length < 8) e.password = "Password must be at least 8 characters";
    else if (form.password !== form.confirm) e.confirm = "Passwords do not match";
    return e;
  };

  const handlePhoto = (file: File | null) => {
    if (!file) return;
    if (!/^image\/(jpeg|jpg|png|webp)$/.test(file.type)) {
      toast.error("Photo must be JPG / PNG / WebP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo too large. Max 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        const MAX = 480;
        let { width, height } = img;
        if (width > MAX || height > MAX) {
          if (width > height) {
            height = Math.round((height * MAX) / width);
            width = MAX;
          } else {
            width = Math.round((width * MAX) / height);
            height = MAX;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setPhotoPreview(dataUrl);
          update("photo", dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        setPhotoPreview(compressed);
        update("photo", compressed);
      };
      img.onerror = () => {
        setPhotoPreview(dataUrl);
        update("photo", dataUrl);
      };
      img.src = dataUrl;
    };
    reader.onerror = () => toast.error("Could not read photo. Try again.");
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error(Object.values(errs)[0]);
      return;
    }
    setSubmitting(true);
    try {
      const email = form.email.trim();
      const { data, error } = await supabase.auth.signUp({
        email,
        password: form.password,
        options: {
          emailRedirectTo: `${window.location.origin}/login/reporter`,
          data: {
            account_type: "reporter",
            name: form.name.trim(),
            mobile: form.mobile.trim(),
            address: form.address.trim(),
            district_state: form.districtState.trim(),
            experience: form.experience.trim(),
            reason: form.reason.trim(),
          },
        },
      });
      if (error) throw error;
      if (data.user && (data.user.identities?.length ?? 0) === 0) {
        throw new Error("This email is already registered");
      }
      stashPhoto(email, form.photo);
      if (data.session) {
        await uploadPendingPhoto(email);
        await supabase.auth.signOut();
      }
      setSubmitting(false);
      setSuccess(true);
      setForm({ ...EMPTY });
      setPhotoPreview("");
    } catch (err: any) {
      setSubmitting(false);
      toast.error(err?.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-slate-50 flex justify-center">
      <div className="w-full max-w-[480px] flex flex-col">
        <div className="bg-primary text-primary-foreground px-4 py-3 flex items-center gap-3">
          <Link href="/post-news" className="text-white">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-bold">Become a Reporter</h1>
        </div>

        <div className="flex justify-center pt-6 pb-4 bg-white border-b">
          <Logo className="w-20 h-20" />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-4 space-y-3 pb-24"
        >
          <PhotoUpload
            preview={photoPreview}
            onChange={handlePhoto}
            onClear={() => {
              setPhotoPreview("");
              update("photo", "");
            }}
          />

          <Field
            field={{ k: "name", label: "Full Name", required: true }}
            value={form.name}
            error={errors.name}
            onChange={(v) => update("name", v)}
          />
          <Field
            field={{
              k: "mobile",
              label: "Mobile Number",
              type: "tel",
              inputMode: "numeric",
              maxLength: 10,
              required: true,
            }}
            value={form.mobile}
            error={errors.mobile}
            onChange={(v) => update("mobile", v)}
          />
          <Field
            field={{
              k: "email",
              label: "Email",
              type: "email",
              required: true,
            }}
            value={form.email}
            error={errors.email}
            onChange={(v) => update("email", v)}
          />
          <Field
            field={{
              k: "address",
              label: "Address",
              required: true,
              multiline: true,
            }}
            value={form.address}
            error={errors.address}
            onChange={(v) => update("address", v)}
          />
          <Field
            field={{
              k: "districtState",
              label: "District / State",
              required: true,
            }}
            value={form.districtState}
            error={errors.districtState}
            onChange={(v) => update("districtState", v)}
          />
          <Field
            field={{ k: "password", label: "Create Password (min 8 characters)", type: "password", required: true }}
            value={form.password}
            error={errors.password}
            onChange={(v) => update("password", v)}
          />
          <Field
            field={{ k: "confirm", label: "Confirm Password", type: "password", required: true }}
            value={form.confirm}
            error={errors.confirm}
            onChange={(v) => update("confirm", v)}
          />
          <Field
            field={{
              k: "experience",
              label: "Experience (optional)",
              multiline: true,
            }}
            value={form.experience}
            error={errors.experience}
            onChange={(v) => update("experience", v)}
          />
          <Field
            field={{
              k: "reason",
              label: "Reason to Join",
              required: true,
              multiline: true,
            }}
            value={form.reason}
            error={errors.reason}
            onChange={(v) => update("reason", v)}
          />

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-[11px] text-secondary leading-relaxed">
            <strong className="block mb-1">How approval works</strong>
            Confirm your email, then the admin reviews your application. Once
            approved you get a <strong>Reporter ID</strong> and can log in with
            your <strong>email and password</strong> to post news.
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-primary text-primary-foreground rounded-lg py-3 font-bold text-sm flex items-center justify-center gap-2 active:scale-95 transition-transform mt-4 disabled:opacity-60"
          >
            <UserPlus className="w-4 h-4" />{" "}
            {submitting ? "Submitting..." : "Submit Application"}
          </button>
        </form>
      </div>

      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 30 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 22 }}
              className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl"
            >
              <div className="bg-gradient-to-br from-primary to-secondary p-6 text-center text-white">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.15, type: "spring" }}
                  className="bg-white/20 backdrop-blur w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3"
                >
                  <CheckCircle2 className="w-9 h-9 text-white" />
                </motion.div>
                <h2 className="text-xl font-bold">
                  Application Submitted Successfully
                </h2>
                <p className="text-xs opacity-90 mt-1">
                  Waiting for admin approval
                </p>
              </div>

              <div className="p-5 space-y-3">
                <p className="text-xs text-center text-muted-foreground leading-relaxed">
                  Please confirm your email using the link we sent. Once the admin
                  approves your application, log in with your email and password.
                </p>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[11px] text-amber-900 leading-relaxed text-center">
                  Your Reporter ID will be assigned when the admin approves you.
                </div>

                <button
                  onClick={() => {
                    setSuccess(false);
                    setLocation("/home");
                  }}
                  className="w-full bg-primary text-primary-foreground rounded-lg py-2.5 font-bold text-sm flex items-center justify-center gap-2 active:scale-95"
                >
                  Back to Home
                </button>
                <button
                  onClick={() => {
                    setSuccess(false);
                    setLocation("/login/reporter");
                  }}
                  className="w-full border-2 border-secondary text-secondary rounded-lg py-2.5 font-semibold text-sm flex items-center justify-center gap-2 active:scale-95"
                >
                  <LogIn className="w-4 h-4" /> Reporter Login
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PhotoUpload({
  preview,
  onChange,
  onClear,
}: {
  preview: string;
  onChange: (file: File | null) => void;
  onClear: () => void;
}) {
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground">
        Upload Photo
      </label>
      <div className="mt-1 flex items-center gap-3">
        <label className="relative w-20 h-20 rounded-xl bg-slate-100 border-2 border-dashed border-border flex items-center justify-center overflow-hidden cursor-pointer shrink-0 active:scale-95">
          {preview ? (
            <img
              src={preview}
              alt="Photo"
              className="w-full h-full object-cover"
            />
          ) : (
            <Camera className="w-6 h-6 text-muted-foreground" />
          )}
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 opacity-0 cursor-pointer"
            onChange={(e) => onChange(e.target.files?.[0] || null)}
          />
        </label>
        <div className="flex-1 text-[11px] text-muted-foreground leading-relaxed">
          Tap to upload your photo. JPG / PNG / WebP, max 2MB.
          {preview && (
            <button
              type="button"
              onClick={onClear}
              className="block mt-1 text-red-600 font-semibold flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  field,
  value,
  error,
  onChange,
}: {
  field: {
    k: string;
    label: string;
    type?: string;
    inputMode?: "numeric" | "text";
    maxLength?: number;
    required?: boolean;
    multiline?: boolean;
  };
  value: string;
  error?: string;
  onChange: (v: string) => void;
}) {
  const cls = `mt-1 w-full bg-card border-2 rounded-lg px-3 py-2.5 text-sm outline-none transition-colors ${
    error
      ? "border-red-400 focus:border-red-500 bg-red-50"
      : "border-border focus:border-primary"
  }`;
  return (
    <div>
      <label className="text-xs font-semibold text-muted-foreground">
        {field.label}{" "}
        {field.required && <span className="text-primary">*</span>}
      </label>
      {field.multiline ? (
        <textarea
          value={value}
          rows={3}
          onChange={(e) => onChange(e.target.value)}
          className={cls + " resize-none"}
        />
      ) : (
        <input
          type={field.type || "text"}
          inputMode={field.inputMode}
          maxLength={field.maxLength}
          value={value}
          onChange={(e) => {
            let v = e.target.value;
            if (field.inputMode === "numeric") v = v.replace(/\D/g, "");
            onChange(v);
          }}
          className={cls}
        />
      )}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}
