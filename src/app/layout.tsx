
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";

import "./globals.css";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import QueryProvider from "@/providers/QueryProvider";
import { Analytics } from "@vercel/analytics/next";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
});

const ameLeilaFont = localFont({
  src: [
    {
      path: "../../public/fonts/IranyekanX/IRANYekanX-Regular.3-a6bab62df99b.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/IranyekanX/IRANYekanX-Medium.3-5e66990e2ecd.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/fonts/IranyekanX/IRANYekanX-Bold.3-0691142bf3bf.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-ame-leila",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.ameleila.ir"),

  title: {
    default: "خرید آنلاین لباس زنانه، مردانه و بچگانه | عمه لیلا",
    template: "%s | عمه لیلا",
  },

  description:
    "در فروشگاه اینترنتی عمه لیلا، انواع لباس زنانه، مردانه و بچگانه، کیف، کفش، شال و روسری و اکسسوری را با تنوع بالا به‌صورت آنلاین خریداری کنید.",

  applicationName: "عمه لیلا",

  icons: {
    icon: [
      {
        url: "/images/Ame_Leila_Fashion_Icon.png",
        type: "image/png",
        sizes: "512x512",
      },
    ],
    shortcut: "/images/Ame_Leila_Fashion_Icon.png",
    apple: "/images/Ame_Leila_Fashion_Icon.png",
  },

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },

  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: "https://www.ameleila.ir",
    siteName: "عمه لیلا",
    title: "خرید آنلاین لباس | فروشگاه عمه لیلا",
    description:
      "خرید آنلاین لباس زنانه، مردانه و بچگانه، کیف، کفش و اکسسوری از فروشگاه عمه لیلا.",
  },

  twitter: {
    card: "summary_large_image",
    title: "فروشگاه اینترنتی عمه لیلا",
    description:
      "خرید آنلاین لباس زنانه، مردانه و بچگانه از عمه لیلا.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${ameLeilaFont.variable} ${geist.variable}`}
    >
      <body className={ameLeilaFont.className}>
        <QueryProvider>
          <Header />
          {children}
          <Footer />
        </QueryProvider>

        <Analytics />
      </body>
    </html>
  );
}
