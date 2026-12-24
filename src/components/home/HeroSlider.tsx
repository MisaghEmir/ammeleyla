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
    image: "/images/hero/h1.png",
    title: "کالکشن جدید عمه لیلا",
  },
  {
    image: "/images/hero/h2.png",
    title: "استایل زنانه عمه لیلا",
  },
  {
    image: "/images/hero/h3.png",
    title: "تخفیف ویژه عمه لیلا",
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

  return (
    <section
      className="w-full overflow-hidden bg-white"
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
            <CarouselItem
              key={slide.title}
              className="basis-full pl-0"
            >
              <div className="relative h-[220px] w-full overflow-hidden bg-[#f7f1eb] sm:h-[300px] lg:h-[560px]">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  quality={90}
                  className="object-cover object-center"
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* Navigation */}
        <div className="absolute bottom-4 right-4 z-30 flex items-center gap-2 sm:bottom-6 sm:right-8">
          <button
            type="button"
            onClick={() => api?.scrollPrev()}
            aria-label="اسلاید قبلی"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-[#e60a54] sm:h-10 sm:w-10"
          >
            <ChevronRight size={19} />
          </button>

          <button
            type="button"
            onClick={() => api?.scrollNext()}
            aria-label="اسلاید بعدی"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/35 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-[#e60a54] sm:h-10 sm:w-10"
          >
            <ChevronLeft size={19} />
          </button>
        </div>

        {/* Pagination */}
        <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`رفتن به اسلاید ${index + 1}`}
              aria-current={current === index ? "true" : undefined}
              onClick={() => api?.scrollTo(index)}
              className="flex h-6 w-6 items-center justify-center"
            >
              <span
                className={`
                  block rounded-full transition-all duration-300
                  ${
                    current === index
                      ? "h-2.5 w-8 bg-[#e60a54] shadow-md"
                      : "h-2.5 w-2.5 bg-white/70 hover:bg-[#e60a54]"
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