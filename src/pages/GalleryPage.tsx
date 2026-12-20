import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, ChevronLeft, ChevronRight, ArrowRight, ZoomIn } from 'lucide-react';
import { getGalleryImages, subscribeDataChanges } from '../services/dataService';
import { SEED_GALLERY } from '../services/seedData';
import { SafeImage } from '../components/SafeImage';

interface GalleryItem {
  id: string;
  url: string;
  caption: string;
  category?: string;
  createdAt?: string;
}

export const GalleryPage: React.FC = () => {
  const [images, setImages] = useState<GalleryItem[]>(SEED_GALLERY);
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getGalleryImages();
        if (mounted && Array.isArray(data)) setImages(data);
      } catch (err) {
        console.error('Could not load gallery images:', err);
      }
    };
    load();
    const unsub = subscribeDataChanges((scope: string) => {
      if (scope === 'gallery') load();
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const img of images) {
      if (img.category) set.add(img.category);
    }
    return Array.from(set);
  }, [images]);

  const filteredImages = useMemo(() => {
    if (activeCategory === 'All') return images;
    return images.filter((img) => img.category === activeCategory);
  }, [images, activeCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredImages.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredImages.length) % filteredImages.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, filteredImages.length]);

  const activePhoto =
    lightboxIndex !== null && filteredImages[lightboxIndex]
      ? filteredImages[lightboxIndex]
      : null;

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 max-w-2xl">
          <p className="text-sm font-semibold text-[#0284C7]">Our Work Across Syracuse</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            Cleaning &amp; Organizing Gallery
          </h1>
          <p className="mt-2 text-base text-[#4B5563]">
            Browse recent residential deep cleans, pantry organizing systems, Airbnb turnovers, and commercial spaces. Click any photo to inspect full-screen.
          </p>
        </div>
        <Link
          to="/calculator"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors whitespace-nowrap shrink-0"
        >
          Book a Clean
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Category Filter Buttons */}
      <div className="mt-8 w-full max-w-full overflow-x-auto pb-1">
        <div
          className="flex min-w-max flex-nowrap gap-2 sm:min-w-0 sm:flex-wrap"
          role="tablist"
          aria-label="Filter gallery by service"
        >
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => {
                setActiveCategory(cat);
                setLightboxIndex(null);
              }}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#111827] text-white'
                  : 'border border-slate-200 bg-white text-[#4B5563] hover:border-[#38B6FF] hover:text-[#111827]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Responsive Photo Grid */}
      {filteredImages.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-[#4B5563]">
          No gallery photos in this category yet.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredImages.map((img, idx) => (
            <figure
              key={img.id}
              className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-shadow hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`Open full-screen photo: ${img.caption}`}
                className="relative block w-full overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38B6FF] cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <SafeImage
                    src={img.url}
                    alt={img.caption}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#111827] opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                >
                  <ZoomIn className="h-4 w-4" />
                </span>
              </button>
              <figcaption className="p-4">
                {img.category && (
                  <p className="text-xs font-semibold text-[#0284C7]">{img.category}</p>
                )}
                <p className="mt-1 text-sm font-medium leading-snug text-[#111827]">
                  {img.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Full-Screen Accessible Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex max-h-[92vh] w-full max-w-4xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between text-white">
              <p className="text-xs font-medium text-slate-300 tabular-nums">
                Photo {lightboxIndex + 1} of {filteredImages.length}
                {activePhoto.category ? ` · ${activePhoto.category}` : ''}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl bg-black/40">
              <SafeImage
                src={activePhoto.url}
                alt={activePhoto.caption}
                loading="eager"
                className="max-h-[72vh] w-auto max-w-full object-contain"
              />

              {filteredImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredImages.length) % filteredImages.length
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-md hover:bg-white cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredImages.length)
                    }
                    aria-label="Next photo"
                    className="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#111827] shadow-md hover:bg-white cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <p className="mt-4 text-center text-sm font-medium text-white">
              {activePhoto.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
