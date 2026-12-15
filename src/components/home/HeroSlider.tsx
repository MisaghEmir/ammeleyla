
"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { CarouselApi } from "@/components/ui/carousel";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

import { ChevronLeft, ChevronRight } from "lucide-react";

const slides = [
  {
    image: "/images/hero/hero-1.png",
    smallText: "کالکشن جدید",
    title: "خرید آنلاین لباس",
    highlight: "زنانه، مردانه و بچگانه",
    description: "جدیدترین مدل‌های پوشاک و استایل را در عمه لیلا پیدا کن.",
    button: "مشاهده محصولات",
  },
  {
    image: "/images/hero/hero-2.webp",
    smallText: "استایل زنانه",
    title: "زیبایی را",
    highlight: "متفاوت تجربه کن",
    description: "جدیدترین مدل‌های زنانه عمه لیلا",
    button: "مشاهده محصولات",
  },
  {
    image: "/images/hero/hero-3.webp",
    smallText: "تخفیف ویژه",
    title: "انتخابی برای",
    highlight: "استایل تو",
    description: "محصولات منتخب با قیمت ویژه",
    button: "مشاهده تخفیف‌ها",
  },
];

export default function HeroSlider() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const onSelect = useCallback((carouselApi: CarouselApi) => {
    if (!carouselApi) return;
    setCurrent(carouselApi.selectedScrollSnap());
  }, []);

  useEffect(() => {
    if (!api) return;

    onSelect(api);
    api.on("select", onSelect);

    return () => {
      api.off("select", onSelect);
    };
  }, [api, onSelect]);

  const goToSlide = (index: number) => {
    api?.scrollTo(index);
  };

  return (
    <section
      className="w-full bg-white"
      aria-label="معرفی فروشگاه عمه لیلا"
    >
      <Carousel
        setApi={setApi}
        opts={{
          loop: true,
          direction: "rtl",
        }}
        className="relative w-full"
      >
        <CarouselContent className="ml-0">
          {slides.map((slide, index) => (
            <CarouselItem key={slide.title} className="pl-0">
              <div className="relative h-[330px] w-full overflow-hidden sm:h-[500px] lg:h-[390px]">
                <Image
                  src={slide.image}
                  alt={`کالکشن پوشاک عمه لیلا - ${slide.smallText}`}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-l from-black/65 via-black/25 to-transparent" />

                <div className="absolute inset-0 z-10">
                  <div className="mx-auto flex h-full max-w-7xl items-center px-6 sm:px-10 lg:px-16">
                    <div className="mr-auto max-w-[460px] text-right text-white">
                      <span className="text-xs font-bold text-pink-300 sm:text-sm">
                        {slide.smallText}
                      </span>

                      {index === 0 ? (
                        <h1 className="mt-4 text-2xl font-black leading-relaxed sm:text-4xl lg:text-5xl">
                          {slide.title}
                          <span className="block text-pink-300">
                            {slide.highlight}
                          </span>
                        </h1>
                      ) : (
                        <h2 className="mt-4 text-2xl font-black leading-relaxed sm:text-4xl lg:text-5xl">
                          {slide.title}
                          <span className="block text-pink-300">
                            {slide.highlight}
                          </span>
                        </h2>
                      )}

                      <p className="mt-4 text-sm leading-7 text-white/90 sm:text-base">
                        {slide.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation */}
        <div className="absolute bottom-5 right-5 z-30 flex items-center gap-2 sm:bottom-7 sm:right-8">
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            aria-label="اسلاید قبلی"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-[#e60a54]"
          >
            <ChevronRight size={20} strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => api?.scrollNext()}
            aria-label="اسلاید بعدی"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-[#e60a54]"
          >
            <ChevronLeft size={20} strokeWidth={2} />
          </button>
        </div>

        {/* Pagination */}
        <div className="absolute bottom-7 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`رفتن به اسلاید ${index + 1}`}
              aria-current={current === index ? "true" : undefined}
              onClick={() => goToSlide(index)}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={`
                  block rounded-full transition-all duration-300
                  ${
                    current === index
                      ? "h-2.5 w-8 bg-white shadow-md"
                      : "h-2.5 w-2.5 bg-white/60 hover:bg-white"
                  }
                `}
              />
            </button>
          ))}
        </div>
      </Carousel>
    </section>
  );
}
