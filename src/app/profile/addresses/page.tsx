
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import Link from "next/link";

import {
  useUserStore,
  type Address,
} from "@/store/userStore";

import {
  addressesApi,
  type AddressInput,
} from "@/lib/api";

const emptyForm: AddressInput = {
  title: "خانه",
  recipientName: "",
  phone: "",
  province: "",
  city: "",
  address: "",
  postalCode: "",
  plaque: "",
  unit: "",
  description: "",
  isDefault: false,
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-900";

export default function AddressesPage() {
  const {
    addresses,
    setAddresses,
    addAddress,
    updateAddress,
    removeAddress,
    setDefaultAddress,
    initializeAuth,
  } = useUserStore();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressInput>(emptyForm);

  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadAddresses = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await addressesApi.getAll();

      setAddresses(response.addresses);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "دریافت آدرس‌ها انجام نشد",
      );
    } finally {
      setLoading(false);
    }
  }, [setAddresses]);

  useEffect(() => {
    initializeAuth();

    const savedToken = localStorage.getItem("accessToken");

    if (!savedToken) {
      setLoading(false);
      setError("برای مشاهده آدرس‌ها ابتدا وارد حساب کاربری شوید.");
      return;
    }

    void loadAddresses();
  }, [initializeAuth, loadAddresses]);

  const openCreateForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setSuccess("");
    setFormOpen(true);
  };

  const openEditForm = (address: Address) => {
    setEditingId(address._id);

    setForm({
      title: address.title,
      recipientName: address.recipientName,
      phone: address.phone,
      province: address.province,
      city: address.city,
      address: address.address,
      postalCode: address.postalCode,
      plaque: address.plaque || "",
      unit: address.unit || "",
      description: address.description || "",
      isDefault: address.isDefault,
    });

    setError("");
    setSuccess("");
    setFormOpen(true);
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!localStorage.getItem("accessToken")) {
      setError("لطفاً ابتدا وارد حساب کاربری شوید.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const payload: AddressInput = {
        ...form,
        title: form.title.trim(),
        recipientName: form.recipientName.trim(),
        phone: form.phone.trim(),
        province: form.province.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        postalCode: form.postalCode.trim(),
        plaque: form.plaque?.trim() || "",
        unit: form.unit?.trim() || "",
        description: form.description?.trim() || "",
      };

      if (editingId) {
        const response = await addressesApi.update(
          editingId,
          payload,
        );

        updateAddress(response.address);
        setSuccess("آدرس با موفقیت ویرایش شد.");
      } else {
        const response = await addressesApi.create(payload);

        addAddress(response.address);
        setSuccess("آدرس جدید با موفقیت ثبت شد.");
      }

      setFormOpen(false);
      setEditingId(null);

      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "ذخیره آدرس انجام نشد",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      setError("");
      setSuccess("");

      await addressesApi.setDefault(id);

      setDefaultAddress(id);
      setSuccess("آدرس پیش‌فرض تغییر کرد.");

      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "تغییر آدرس پیش‌فرض انجام نشد",
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setError("");
      setSuccess("");

      const response = await addressesApi.delete(deleteId);

      removeAddress(deleteId);

      if (response.newDefault) {
        updateAddress(response.newDefault);
      }

      setDeleteId(null);
      setSuccess("آدرس حذف شد.");

      await loadAddresses();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "حذف آدرس انجام نشد",
      );
    }
  };

  const updateField = (
    field: keyof AddressInput,
    value: string | boolean,
  ) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  return (
    <main dir="rtl" className="min-h-screen bg-gray-50 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">

        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 text-sm text-gray-500">
              <Link href="/profile" className="hover:text-black">
                حساب کاربری
              </Link>
              <span className="mx-2">/</span>
              <span>آدرس‌ها</span>
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              آدرس‌های من
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              آدرس‌های تحویل سفارش خود را مدیریت کنید.
            </p>
          </div>

          <button
            onClick={openCreateForm}
            className="rounded-xl bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            + افزودن آدرس جدید
          </button>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Address List */}
        {loading ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center text-gray-500">
            در حال دریافت آدرس‌ها...
          </div>
        ) : addresses.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-2xl">
              ⌖
            </div>

            <h2 className="text-lg font-semibold text-gray-900">
              هنوز آدرسی ثبت نکرده‌اید
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              برای ثبت سفارش، ابتدا یک آدرس تحویل اضافه کنید.
            </p>

            <button
              onClick={openCreateForm}
              className="mt-6 rounded-xl bg-black px-6 py-3 text-sm text-white hover:bg-gray-800"
            >
              ثبت اولین آدرس
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {addresses.map((item) => (
              <article
                key={item._id}
                className={`rounded-2xl border bg-white p-5 transition ${
                  item.isDefault
                    ? "border-black shadow-sm"
                    : "border-gray-200"
                }`}
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-lg">
                      {item.title === "محل کار" ? "▣" : "⌂"}
                    </span>

                    <div>
                      <h2 className="font-semibold text-gray-900">
                        {item.title}
                      </h2>
                      <p className="text-xs text-gray-500">
                        {item.isDefault
                          ? "آدرس پیش‌فرض"
                          : "آدرس ذخیره‌شده"}
                      </p>
                    </div>
                  </div>

                  {item.isDefault && (
                    <span className="rounded-full bg-black px-3 py-1 text-xs text-white">
                      پیش‌فرض
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-sm leading-7 text-gray-600">
                  <p>
                    <span className="text-gray-400">گیرنده: </span>
                    {item.recipientName}
                  </p>

                  <p>
                    <span className="text-gray-400">تلفن: </span>
                    <span dir="ltr" className="inline-block">
                      {item.phone}
                    </span>
                  </p>

                  <p>
                    <span className="text-gray-400">استان و شهر: </span>
                    {item.province}، {item.city}
                  </p>

                  <p>
                    <span className="text-gray-400">نشانی: </span>
                    {item.address}
                  </p>

                  {(item.plaque || item.unit) && (
                    <p>
                      {item.plaque && `پلاک ${item.plaque}`}
                      {item.plaque && item.unit && "، "}
                      {item.unit && `واحد ${item.unit}`}
                    </p>
                  )}

                  <p>
                    <span className="text-gray-400">کد پستی: </span>
                    {item.postalCode}
                  </p>

                  {item.description && (
                    <p>
                      <span className="text-gray-400">توضیحات: </span>
                      {item.description}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                  <button
                    onClick={() => openEditForm(item)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    ویرایش
                  </button>

                  {!item.isDefault && (
                    <button
                      onClick={() => handleSetDefault(item._id)}
                      className="rounded-lg border border-gray-200 px-3 py-2 text-xs text-gray-700 hover:bg-gray-50"
                    >
                      انتخاب پیش‌فرض
                    </button>
                  )}

                  <button
                    onClick={() => setDeleteId(item._id)}
                    className="mr-auto rounded-lg px-3 py-2 text-xs text-red-600 hover:bg-red-50"
                  >
                    حذف
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Create / Edit Modal */}
        {formOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-5 shadow-xl sm:p-7">

              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {editingId ? "ویرایش آدرس" : "افزودن آدرس جدید"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    اطلاعات محل تحویل سفارش را وارد کنید.
                  </p>
                </div>

                <button
                  onClick={() => setFormOpen(false)}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                  aria-label="بستن"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">

                  <Field label="عنوان آدرس">
                    <select
                      value={form.title}
                      onChange={(e) => updateField("title", e.target.value)}
                      className={inputClass}
                    >
                      <option value="خانه">خانه</option>
                      <option value="محل کار">محل کار</option>
                      <option value="سایر">سایر</option>
                    </select>
                  </Field>

                  <Field label="نام گیرنده">
                    <input
                      required
                      minLength={2}
                      value={form.recipientName}
                      onChange={(e) =>
                        updateField("recipientName", e.target.value)
                      }
                      className={inputClass}
                      placeholder="نام و نام خانوادگی"
                    />
                  </Field>

                  <Field label="شماره موبایل گیرنده">
                    <input
                      required
                      type="tel"
                      dir="ltr"
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      className={`${inputClass} text-left`}
                      placeholder="09123456789"
                    />
                  </Field>

                  <Field label="استان">
                    <input
                      required
                      value={form.province}
                      onChange={(e) => updateField("province", e.target.value)}
                      className={inputClass}
                      placeholder="مثلاً تهران"
                    />
                  </Field>

                  <Field label="شهر">
                    <input
                      required
                      value={form.city}
                      onChange={(e) => updateField("city", e.target.value)}
                      className={inputClass}
                      placeholder="مثلاً تهران"
                    />
                  </Field>

                  <Field label="کد پستی">
                    <input
                      required
                      dir="ltr"
                      maxLength={10}
                      minLength={10}
                      value={form.postalCode}
                      onChange={(e) =>
                        updateField("postalCode", e.target.value)
                      }
                      className={`${inputClass} text-left`}
                      placeholder="1234567890"
                    />
                  </Field>

                  <Field label="پلاک">
                    <input
                      value={form.plaque}
                      onChange={(e) => updateField("plaque", e.target.value)}
                      className={inputClass}
                      placeholder="شماره پلاک"
                    />
                  </Field>

                  <Field label="واحد">
                    <input
                      value={form.unit}
                      onChange={(e) => updateField("unit", e.target.value)}
                      className={inputClass}
                      placeholder="شماره واحد"
                    />
                  </Field>
                </div>

                <Field label="نشانی کامل">
                  <textarea
                    required
                    minLength={5}
                    rows={3}
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    className={`${inputClass} resize-none`}
                    placeholder="خیابان، کوچه، بن‌بست و..."
                  />
                </Field>

                <Field label="توضیحات تکمیلی (اختیاری)">
                  <textarea
                    rows={2}
                    value={form.description}
                    onChange={(e) =>
                      updateField("description", e.target.value)
                    }
                    className={`${inputClass} resize-none`}
                    placeholder="مثلاً زنگ واحد سمت راست است."
                  />
                </Field>

                <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) =>
                      updateField("isDefault", e.target.checked)
                    }
                    className="h-4 w-4 accent-black"
                  />
                  این آدرس به‌عنوان آدرس پیش‌فرض انتخاب شود.
                </label>

                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="rounded-xl border border-gray-200 px-5 py-3 text-sm text-gray-700 hover:bg-gray-50 sm:flex-1"
                  >
                    انصراف
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-black px-5 py-3 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
                  >
                    {saving
                      ? "در حال ذخیره..."
                      : editingId
                        ? "ذخیره تغییرات"
                        : "ثبت آدرس"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation */}
        {deleteId && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <h2 className="text-lg font-bold text-gray-900">
                حذف آدرس
              </h2>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                آیا از حذف این آدرس اطمینان دارید؟ این عملیات قابل بازگشت نیست.
              </p>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 rounded-xl border border-gray-200 py-3 text-sm"
                >
                  انصراف
                </button>

                <button
                  onClick={handleDelete}
                  className="flex-1 rounded-xl bg-red-600 py-3 text-sm text-white hover:bg-red-700"
                >
                  حذف آدرس
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}
