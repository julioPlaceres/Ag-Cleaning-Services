import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  Star,
  Check,
} from 'lucide-react';
import { SERVICE_DEFINITIONS } from '../utils/pricing';
import {
  BUSINESS_INFO,
  HERO_IMAGE_PATH,
  SEED_GALLERY,
  SEED_REVIEWS,
} from '../services/seedData';
import { getReviews, subscribeDataChanges } from '../services/dataService';
import { ServiceIcon } from '../components/ServiceIcon';
import { SafeImage } from '../components/SafeImage';

interface ReviewItem {
  id: string;
  author: string;
  location?: string;
  rating: number;
  service?: string;
  comment: string;
  date: string;
}

export const HomePage: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>(SEED_REVIEWS);
  const [reviewPage, setReviewPage] = useState(0);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const data = await getReviews();
        if (mounted && Array.isArray(data)) {
          setReviews(data);
          setReviewPage(0);
        }
      } catch (err) {
        console.error('Could not load reviews:', err);
      }
    };
    load();
    const unsub = subscribeDataChanges((scope: string) => {
      if (scope === 'reviews') load();
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  const perPage = 3;
  const totalPages = Math.max(1, Math.ceil(reviews.length / perPage));
  const safePage = Math.min(reviewPage, totalPages - 1);
  const visibleReviews = reviews.slice(safePage * perPage, safePage * perPage + perPage);

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="w-full max-w-full overflow-x-clip">
      {/* 1. Hero Section */}
      <section className="bg-white border-b border-slate-200/80">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex min-w-0 flex-col justify-center lg:col-span-6">
              <p className="text-sm font-semibold text-[#0284C7]">
                Syracuse &amp; Upstate New York · Family-Owned
              </p>
              <h1
                className="mt-3 font-display font-extrabold tracking-tight text-[#111827] text-balance"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', lineHeight: 1.08 }}
              >
                What&apos;s better than a fresh scent of a clean house
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4B5563] sm:text-lg">
                AG Organizing &amp; Cleaning Services LLC brings calm, spotless spaces to homes, rentals, and commercial offices across Greater Syracuse—with transparent upfront quotes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/calculator"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-6 py-3 text-sm sm:text-base font-bold text-[#0F172A] shadow-sm hover:bg-[#22a8f5] transition-colors whitespace-nowrap shrink-0"
                >
                  Get an Estimate
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={scrollToServices}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-xl border-2 border-[#FF49B8] bg-white px-6 py-3 text-sm sm:text-base font-bold text-[#111827] hover:bg-[#FF49B8]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  See Our Services
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-200 pt-6 text-xs sm:text-sm text-[#4B5563]">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#111827] hover:text-[#0284C7] whitespace-nowrap"
                >
                  <Phone className="h-4 w-4 text-[#FF49B8]" aria-hidden="true" />
                  {BUSINESS_INFO.phone}
                </a>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span>Residential, Airbnb &amp; Commercial</span>
                <span aria-hidden="true" className="hidden xl:inline text-slate-300">·</span>
                <span>Insured Local Team</span>
              </div>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <div className="h-full overflow-hidden rounded-3xl bg-slate-100 shadow-lg shadow-slate-900/8">
                <SafeImage
                  src={HERO_IMAGE_PATH}
                  alt="Sunlit, freshly cleaned Syracuse home living room and kitchen"
                  loading="eager"
                  className="h-full min-h-[280px] w-full object-cover lg:min-h-[440px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. About Section ("Who are we?") */}
      <section aria-labelledby="about-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="min-w-0 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl bg-white shadow-md shadow-slate-900/6">
              <SafeImage
                src={SEED_GALLERY[1].url}
                alt="Organized walk-in pantry with glass jars and labeled woven baskets"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
          <div className="min-w-0 lg:col-span-7">
            <p className="text-sm font-semibold text-[#0284C7]">Who are we?</p>
            <h2
              id="about-heading"
              className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl text-balance"
            >
              A family-owned Syracuse team built on detail and trust
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#4B5563]">
              At AG Organizing &amp; Cleaning Services LLC, we believe walking into a clean, thoughtfully organized space should be the easiest part of your week. Serving families, hosts, and small businesses across Syracuse and Upstate New York, our hands-on crew shows up on time, follows room-by-room checklists, and treats every home as if it were our own.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                'Consistent family-owned local crew',
                'Custom de-cluttering & storage resets',
                'Upfront, transparent quote calculator',
                'Flexible weekday & Saturday hours',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-medium text-[#111827]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#38B6FF]/20 text-[#0284C7]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 3. Services Section ("What we do?") */}
      <section
        id="services"
        aria-labelledby="services-heading"
        className="bg-white border-y border-slate-200/80 py-16 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#0284C7]">What we do?</p>
              <h2
                id="services-heading"
                className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl text-balance"
              >
                Seven tailored cleaning &amp; organizing services
              </h2>
              <p className="mt-3 text-base text-[#4B5563]">
                Choose a service below to open our calculator pre-selected with live Syracuse pricing.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0284C7] hover:underline whitespace-nowrap shrink-0"
            >
              See recent work
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_DEFINITIONS.map((svc, idx) => (
              <article
                key={svc.id}
                className={`flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-[#F8FAFC] p-6 transition-shadow hover:shadow-md ${
                  idx === 6 ? 'sm:col-span-2 lg:col-span-3 lg:flex-row lg:items-center lg:gap-8' : ''
                }`}
              >
                <div className={idx === 6 ? 'lg:flex lg:items-center lg:gap-5' : ''}>
                  <ServiceIcon name={svc.iconName} />
                  <div className={idx === 6 ? 'mt-4 lg:mt-0' : 'mt-5'}>
                    <p className="text-xs font-medium text-[#4B5563]">{svc.category}</p>
                    <h3 className="mt-1 font-display text-xl font-bold text-[#111827]">
                      {svc.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4B5563] max-w-xl">
                      {svc.description}
                    </p>
                  </div>
                </div>

                <div className={idx === 6 ? 'mt-6 lg:mt-0 shrink-0' : 'mt-6'}>
                  <Link
                    to={`/calculator?service=${svc.id}`}
                    className="inline-flex min-h-[44px] w-full lg:w-auto items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors whitespace-nowrap"
                  >
                    Get an Estimate
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Full-Width Sky-Blue Service Areas Banner */}
      <section aria-labelledby="areas-banner-heading" className="bg-[#38B6FF]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:py-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#0F172A]">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Syracuse &amp; Surrounding Communities
            </div>
            <h2
              id="areas-banner-heading"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] sm:text-4xl text-balance"
            >
              Serving Liverpool, Manlius, Cazenovia, Camillus, Cicero, Clay &amp; more
            </h2>
            <p className="mt-3 text-base text-[#0F172A]/85">
              Explore our interactive Upstate New York service map to confirm coverage in your neighborhood.
            </p>
          </div>
          <Link
            to="/locations"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm sm:text-base font-bold text-[#111827] shadow-sm hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            View Service Areas Map
            <ArrowRight className="h-4 w-4 text-[#FF49B8]" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 5. Reviews Section ("What they say?") */}
      <section aria-labelledby="reviews-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-[#0284C7]">What they say?</p>
            <h2
              id="reviews-heading"
              className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl"
            >
              Trusted by Upstate NY homeowners &amp; businesses
            </h2>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReviewPage((p) => (p - 1 + totalPages) % totalPages)}
                aria-label="Previous reviews"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#111827] hover:border-[#38B6FF] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="min-w-[48px] text-center text-xs font-semibold text-[#4B5563] tabular-nums">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setReviewPage((p) => (p + 1) % totalPages)}
                aria-label="Next reviews"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#111827] hover:border-[#38B6FF] transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-[#4B5563]">
            Customer reviews will appear here once published.
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {visibleReviews.map((review) => (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs"
              >
                <div>
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < review.rating
                            ? 'fill-[#FF49B8] text-[#FF49B8]'
                            : 'text-slate-200'
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#111827]">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <p className="font-display text-sm font-bold text-[#111827]">
                    {review.author}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4B5563]">
                    {[review.location, review.service, review.date].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
