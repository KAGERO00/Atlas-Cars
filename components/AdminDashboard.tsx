"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Plus,
  Pencil,
  Trash2,
  LogOut,
  Upload,
  X,
  Loader2,
  CheckCircle2,
  CircleSlash,
  Eye,
  EyeOff,
  MapPin,
} from "lucide-react";
import { Car, FUEL_OPTIONS, TRANSMISSION_OPTIONS, FuelType, TransmissionType } from "@/lib/types";
import { getDictionary, type Locale } from "@/lib/i18n";
import LanguageSwitcher from "./LanguageSwitcher";

type FormState = {
  title: string;
  year: string;
  price: string;
  fuel: FuelType;
  transmission: TransmissionType;
  mileage: string;
  note: string;
  location: string;
  status: "available" | "sold";
  images: string[];
};

const emptyForm: FormState = {
  title: "",
  year: String(new Date().getFullYear()),
  price: "",
  fuel: "بنزين",
  transmission: "أوتوماتيك",
  mileage: "",
  note: "",
  location: "مراكش",
  status: "available",
  images: [],
};

function formatNumber(n: number) {
  return new Intl.NumberFormat("fr-MA").format(n);
}

export default function AdminDashboard({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).admin;
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const storedPassword = () => (typeof window !== "undefined" ? sessionStorage.getItem("admin_password") || "" : "");

  useEffect(() => {
    const saved = sessionStorage.getItem("admin_password");
    if (saved) {
      setPassword(saved);
      fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: saved }),
      })
        .then((r) => {
          if (r.ok) {
            setAuthed(true);
          } else {
            sessionStorage.removeItem("admin_password");
          }
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const fetchCars = async () => {
    const res = await fetch("/api/cars", { cache: "no-store" });
    const data = await res.json();
    setCars(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    if (authed) fetchCars();
  }, [authed]);

  const showNotice = (type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 3000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      sessionStorage.setItem("admin_password", password);
      setAuthed(true);
    } else {
      setAuthError(t.wrongPassword);
    }
  };

  const logout = () => {
    sessionStorage.removeItem("admin_password");
    setAuthed(false);
    setPassword("");
    setCars([]);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setFormOpen(true);
  };

  const openEdit = (car: Car) => {
    setEditingId(car.id);
    setForm({
      title: car.title,
      year: String(car.year),
      price: String(car.price),
      fuel: car.fuel,
      transmission: car.transmission,
      mileage: String(car.mileage),
      note: car.note || "",
      location: car.location || "مراكش",
      status: car.status,
      images: car.images || [],
    });
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "x-admin-password": storedPassword() },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.noticeUploadErr);
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(data.urls || [])] }));
      showNotice("ok", t.noticeUploadOk);
    } catch (err: any) {
      showNotice("err", err.message || t.noticeUploadErr);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx: number) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      showNotice("err", t.noticeTitleRequired);
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      year: Number(form.year),
      price: Number(form.price),
      fuel: form.fuel,
      transmission: form.transmission,
      mileage: Number(form.mileage),
      note: form.note.trim(),
      location: form.location.trim() || "مراكش",
      status: form.status,
      images: form.images,
    };
    try {
      const url = editingId ? `/api/cars/${editingId}` : "/api/cars";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          "x-admin-password": storedPassword(),
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t.noticeSaveErr);
      await fetchCars();
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      showNotice("ok", editingId ? t.noticeUpdated : t.noticeAdded);
    } catch (err: any) {
      showNotice("err", err.message || t.noticeSaveErr);
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (car: Car) => {
    const nextStatus = car.status === "available" ? "sold" : "available";
    setCars((prev) => prev.map((c) => (c.id === car.id ? { ...c, status: nextStatus } : c)));
    const res = await fetch(`/api/cars/${car.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": storedPassword(),
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) {
      setCars((prev) => prev.map((c) => (c.id === car.id ? { ...c, status: car.status } : c)));
      showNotice("err", t.noticeStatusErr);
    }
  };

  const deleteCar = async (car: Car) => {
    const ok = window.confirm(t.confirmDelete(car.title));
    if (!ok) return;
    const res = await fetch(`/api/cars/${car.id}`, {
      method: "DELETE",
      headers: { "x-admin-password": storedPassword() },
    });
    if (res.ok) {
      setCars((prev) => prev.filter((c) => c.id !== car.id));
      showNotice("ok", t.noticeDeleted);
    } else {
      showNotice("err", t.noticeDeleteErr);
    }
  };

  const stats = useMemo(() => {
    const total = cars.length;
    const available = cars.filter((c) => c.status === "available").length;
    const sold = cars.filter((c) => c.status === "sold").length;
    return { total, available, sold };
  }, [cars]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#FAF6F1] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#6E655D]">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span>{t.loading}</span>
        </div>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="min-h-screen bg-[#FAF6F1] px-4 py-10">
        <div className="mx-auto max-w-md">
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#6E655D] hover:text-[#2A211C]">
              <ArrowRight className="h-4 w-4" />
              <span>{t.backToShowroom}</span>
            </Link>
            <LanguageSwitcher locale={locale} />
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-[0_8px_30px_rgba(42,33,28,0.06)] ring-1 ring-[#E8DDD0] sm:p-8">
            <div className="mb-6 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-[#FBF7F2] ring-1 ring-[#E8DDD0]">
              <Image
                src="/logo.png"
                alt=""
                width={56}
                height={56}
                priority
                className="h-full w-full object-contain"
              />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#2A211C]">{t.loginTitle}</h1>
            <p className="mt-2 text-sm leading-7 text-[#6E655D]">{t.loginText}</p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-[#3F3833]">{t.password}</label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3.5 text-sm text-[#2A211C] placeholder:text-[#B0A8A0] focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                    placeholder={t.passwordPlaceholder}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8A7F75] hover:text-[#2A211C]"
                    aria-label={showPass ? t.hidePassword : t.showPassword}
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              {authError && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{authError}</p>}
              <button
                type="submit"
                className="w-full rounded-2xl bg-[#9A3412] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#7C2D12]"
              >
                {t.login}
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF6F1] text-[#2A211C]">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="mb-3 inline-flex items-center gap-2 text-sm text-[#6E655D] hover:text-[#2A211C]">
              <ArrowRight className="h-4 w-4" />
              <span>{t.backToShowroom}</span>
            </Link>
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 rounded-xl object-contain ring-1 ring-[#E8DDD0]"
              />
              <h1 className="text-2xl font-extrabold tracking-tight text-[#2A211C] sm:text-3xl">{t.title}</h1>
            </div>
            <p className="mt-1 text-sm text-[#6E655D]">{t.subtitle}</p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            <LanguageSwitcher locale={locale} />
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 self-start rounded-full border border-[#E3DAD1] bg-white px-4 py-2.5 text-sm text-[#6E655D] transition hover:text-[#2A211C] sm:self-auto"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.logout}</span>
            </button>
          </div>
        </header>

        {notice && (
          <div
            className={`mb-5 rounded-2xl px-4 py-3 text-sm ${
              notice.type === "ok" ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200" : "bg-red-50 text-red-700 ring-1 ring-red-200"
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="mb-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-[#E8DDD0]">
            <p className="text-xs text-[#8A7F75]">{t.total}</p>
            <p className="mt-2 text-2xl font-extrabold text-[#2A211C]">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-[#E8DDD0]">
            <p className="text-xs text-[#8A7F75]">{t.available}</p>
            <p className="mt-2 text-2xl font-extrabold text-[#1F7A57]">{stats.available}</p>
          </div>
          <div className="rounded-2xl bg-white p-4 ring-1 ring-[#E8DDD0]">
            <p className="text-xs text-[#8A7F75]">{t.sold}</p>
            <p className="mt-2 text-2xl font-extrabold text-[#7A7068]">{stats.sold}</p>
          </div>
        </div>

        <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-[#2A211C] p-4 text-white sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className="text-base font-semibold">{t.inventory}</p>
            <p className="mt-1 text-sm text-white/75">{t.inventoryHint}</p>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#D97706] px-5 py-3 text-sm font-semibold text-[#2A211C] transition hover:bg-[#E3A008]"
          >
            <Plus className="h-4 w-4" />
            <span>{t.addNew}</span>
          </button>
        </div>

        {formOpen && (
          <div className="mb-8 rounded-3xl bg-white p-5 shadow-[0_8px_30px_rgba(42,33,28,0.06)] ring-1 ring-[#E8DDD0] sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#2A211C]">{editingId ? t.editCar : t.addNew}</h2>
                <p className="mt-1 text-sm text-[#6E655D]">{t.formHint}</p>
              </div>
              <button
                onClick={() => { setFormOpen(false); setEditingId(null); setForm(emptyForm); }}
                className="rounded-full p-2 text-[#7A7068] hover:bg-[#FBF6F1] hover:text-[#2A211C]"
                aria-label={t.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.name}</span>
                  <input
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                    placeholder={t.namePlaceholder}
                    required
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.year}</span>
                  <input
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                    placeholder="2024"
                    min="1990"
                    max="2099"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.price}</span>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                    placeholder="185000"
                    min="0"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.mileage}</span>
                  <input
                    type="number"
                    value={form.mileage}
                    onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                    placeholder="50000"
                    min="0"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.fuel}</span>
                  <select
                    value={form.fuel}
                    onChange={(e) => setForm({ ...form, fuel: e.target.value as FuelType })}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                  >
                    {FUEL_OPTIONS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.transmission}</span>
                  <select
                    value={form.transmission}
                    onChange={(e) => setForm({ ...form, transmission: e.target.value as TransmissionType })}
                    className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                  >
                    {TRANSMISSION_OPTIONS.map((tr) => (
                      <option key={tr} value={tr}>{tr}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.location}</span>
                <input
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                  placeholder={t.locationPlaceholder}
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.note}</span>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  rows={3}
                  className="w-full rounded-2xl border border-[#E3DAD1] bg-[#FBF7F2] px-4 py-3 text-sm focus:border-[#9A3412] focus:ring-2 focus:ring-[#9A3412]/10"
                  placeholder={t.notePlaceholder}
                />
              </label>

              <div>
                <span className="mb-2 block text-sm font-medium text-[#3F3833]">{t.images}</span>
                <div className="flex flex-wrap gap-3">
                  {form.images.map((img, idx) => (
                    <div key={idx} className="relative h-24 w-32 overflow-hidden rounded-xl bg-[#F3EEE8] ring-1 ring-[#E3DAD1]">
                      <Image src={img} alt={`${t.imageAlt} ${idx + 1}`} fill className="object-cover" sizes="128px" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute left-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                        aria-label={t.removeImage}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                  <label className="flex h-24 w-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#D8CCBF] bg-[#FBF7F2] text-[#6E655D] transition hover:border-[#9A3412] hover:text-[#2A211C]">
                    {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Upload className="h-5 w-5" />}
                    <span className="text-[11px] font-medium">{uploading ? t.uploading : t.uploadImages}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => handleUpload(e.target.files)}
                      disabled={uploading}
                    />
                  </label>
                </div>
                <p className="mt-2 text-xs text-[#8A7F75]">{t.uploadHint}</p>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#3F3833]">
                  <input
                    type="checkbox"
                    checked={form.status === "available"}
                    onChange={(e) => setForm({ ...form, status: e.target.checked ? "available" : "sold" })}
                    className="h-4 w-4 rounded border-[#D8CCBF] accent-[#9A3412]"
                  />
                  <span>{t.availableNow}</span>
                </label>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-[#EEE6DD] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => { setFormOpen(false); setEditingId(null); setForm(emptyForm); }}
                  className="rounded-2xl px-5 py-3 text-sm font-medium text-[#6E655D] hover:bg-[#FBF6F1]"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#9A3412] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#7C2D12] disabled:opacity-60"
                >
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{editingId ? t.saveChanges : t.addCar}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#2A211C]">{t.currentCars}</h2>
            <span className="text-sm text-[#8A7F75]">{cars.length} {getDictionary(locale).filters.carsCount}</span>
          </div>

          {cars.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DDD3C9] bg-white/70 px-6 py-14 text-center">
              <p className="text-base font-semibold text-[#2A211C]">{t.noCars}</p>
              <p className="mt-2 text-sm text-[#6E655D]">{t.noCarsHint}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cars.map((car) => (
                <div
                  key={car.id}
                  className="flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-[#E8DDD0] sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-[#EFE8E0]">
                      <Image
                        src={car.images[0] || "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=600&q=70"}
                        alt={car.title}
                        fill
                        className="object-cover"
                        sizes="112px"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-base font-bold text-[#2A211C]">{car.title}</h3>
                        <span className="text-xs text-[#8A7F75]">{car.year}</span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#5F564F]">{formatNumber(car.price)} {getDictionary(locale).detail.currency}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-[#7A7068]">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBF6F1] px-2 py-1 ring-1 ring-[#EFE4D8]"><MapPin className="h-3 w-3 text-[#9A3412]" />{car.location || "مراكش"}</span>
                        <span className="rounded-full bg-[#FBF6F1] px-2 py-1 ring-1 ring-[#EFE4D8]">{car.fuel}</span>
                        <span className="rounded-full bg-[#FBF6F1] px-2 py-1 ring-1 ring-[#EFE4D8]">{car.transmission}</span>
                        <span className="rounded-full bg-[#FBF6F1] px-2 py-1 ring-1 ring-[#EFE4D8]">{formatNumber(car.mileage)} km</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <button
                      onClick={() => toggleStatus(car)}
                      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                        car.status === "available"
                          ? "bg-[#EEF8F2] text-[#1F7A57] ring-1 ring-[#D3E8DB] hover:bg-[#E4F3EA]"
                          : "bg-[#F7F2ED] text-[#7A7068] ring-1 ring-[#E7DDD2] hover:bg-[#F1EAE3]"
                      }`}
                      title={t.statusToggle}
                    >
                      {car.status === "available" ? <CheckCircle2 className="h-4 w-4" /> : <CircleSlash className="h-4 w-4" />}
                      <span>{car.status === "available" ? t.available : t.sold}</span>
                    </button>
                    <Link
                      href={`/car/${car.id}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DAD1] bg-white px-3 py-2 text-xs font-medium text-[#6E655D] hover:text-[#2A211C]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t.view}</span>
                    </Link>
                    <button
                      onClick={() => openEdit(car)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DAD1] bg-white px-3 py-2 text-xs font-medium text-[#6E655D] hover:text-[#2A211C]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>{t.edit}</span>
                    </button>
                    <button
                      onClick={() => deleteCar(car)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{t.delete}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
