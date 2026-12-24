
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useUserStore, type User } from "@/store/userStore";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

type RegisterResponse = {
  success?: boolean;
  message?: string;
  token?: string;
  user?: User;
};

export default function RegisterPage() {
  const router = useRouter();

  const setAuth = useUserStore((state) => state.setAuth);

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const verifiedPhone = sessionStorage.getItem("verified_phone");
    const registrationToken = sessionStorage.getItem("registration_token");

    if (!verifiedPhone || !registrationToken) {
      const loginPhone = sessionStorage.getItem("login_phone");

      router.replace(loginPhone ? "/login/verify" : "/login");
      return;
    }

    setPhone(verifiedPhone);
    setChecking(false);
  }, [router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const registrationToken = sessionStorage.getItem("registration_token");

    if (!registrationToken) {
      setError("اعتبار ثبت‌نام شما منقضی شده است. لطفاً دوباره وارد شوید.");
      return;
    }

    if (name.trim().length < 2) {
      setError("نام و نام خانوادگی باید حداقل ۲ حرف باشد.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/complete-profile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${registrationToken}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
        }),
      });

      const data: RegisterResponse = await response
        .json()
        .catch(() => ({}));

      if (!response.ok || !data.token || !data.user) {
        throw new Error(
          data.message || "ثبت‌نام انجام نشد. لطفاً دوباره تلاش کنید."
        );
      }

      // ذخیره اطلاعات کاربر در Zustand و localStorage
      setAuth(data.token, data.user);

      window.dispatchEvent(new Event("auth-changed"));

      const redirectTo =
        sessionStorage.getItem("login_redirect") === "/cart"
          ? "/cart"
          : "/profile";

      // پاک کردن اطلاعات موقت ثبت‌نام
      sessionStorage.removeItem("login_phone");
      sessionStorage.removeItem("verified_phone");
      sessionStorage.removeItem("registration_token");
      sessionStorage.removeItem("verification_token");
      sessionStorage.removeItem("login_redirect");

      router.replace(redirectTo);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطایی هنگام ثبت‌نام رخ داد."
      );
    } finally {
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#faf8f7]"
      >
        <div className="text-sm text-gray-500">
          در حال بارگذاری...
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="flex min-h-screen items-center justify-center bg-[#faf8f7] px-4 py-10"
    >
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-block text-3xl font-bold tracking-wide text-[#e60a54]"
          >
            عمه لیلا
          </Link>

          <p className="mt-3 text-sm text-gray-500">
            به خانواده عمه لیلا خوش آمدید
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-7">
            <h1 className="text-xl font-bold text-gray-900">
              تکمیل اطلاعات حساب
            </h1>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              برای ساخت حساب کاربری، اطلاعات زیر را وارد کنید.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                شماره موبایل تأییدشده
              </label>

              <input
                type="tel"
                value={phone}
                readOnly
                dir="ltr"
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-left text-gray-500 outline-none"
              />

              <p className="mt-2 text-xs text-gray-400">
                شماره موبایل شما با کد پیامکی تأیید شده است.
              </p>
            </div>

            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                نام و نام خانوادگی
              </label>

              <input
                id="name"
                type="text"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="نام و نام خانوادگی خود را وارد کنید"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#e60a54] focus:ring-2 focus:ring-[#e60a54]/10"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                ایمیل
                <span className="mr-1 text-xs font-normal text-gray-400">
                  (اختیاری)
                </span>
              </label>

              <input
                id="email"
                type="email"
                autoComplete="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-sm outline-none transition placeholder:text-gray-400 focus:border-[#e60a54] focus:ring-2 focus:ring-[#e60a54]/10"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm leading-6 text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-[#e60a54] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#c90849] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "در حال ساخت حساب..." : "ساخت حساب کاربری"}
            </button>
          </form>

          <div className="mt-6 border-t border-gray-100 pt-5 text-center">
            <Link
              href="/"
              className="text-sm text-gray-500 transition hover:text-[#e60a54]"
            >
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          فروشگاه پوشاک عمه لیلا
        </p>
      </div>
    </main>
  );
}
