import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Minus,
  Plus,
  Bookmark,
  Send,
  ChevronDown,
  ChevronUp,
  Check,
} from 'lucide-react';
import {
  SERVICE_DEFINITIONS,
  DEFAULT_PRICING_CONFIG,
  createAllDefaultInputs,
  calculateServiceEstimate,
  formatCurrency,
  type PricingConfig,
  type ServiceDefinition,
  type ServiceId,
  type CalculatorInputState,
} from '../utils/pricing';
import {
  getPricingConfig,
  createQuote,
  subscribeDataChanges,
} from '../services/dataService';
import { sendQuoteNotificationToOwner } from '../services/emailService';
import { useAuth } from '../context/AuthContext';
import { ServiceIcon } from '../components/ServiceIcon';

export const CalculatorPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, openAuthModal, showToast } = useAuth();

  const [pricingConfig, setPricingConfig] = useState<PricingConfig>(DEFAULT_PRICING_CONFIG);
  const [inputsByService, setInputsByService] = useState<Record<ServiceId, CalculatorInputState>>(
    () => createAllDefaultInputs()
  );
  const [expandedBreakdowns, setExpandedBreakdowns] = useState<Record<string, boolean>>({});
  const [activeFilter, setActiveFilter] = useState<'All' | ServiceId>('All');
  const [highlightedService, setHighlightedService] = useState<ServiceId | null>(null);
  const [busyService, setBusyService] = useState<string | null>(null);

  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    let mounted = true;
    const loadPricing = async () => {
      try {
        const cfg = await getPricingConfig();
        if (mounted && cfg) setPricingConfig(cfg);
      } catch (err) {
        console.error('Could not load pricing config:', err);
      }
    };
    loadPricing();
    const unsub = subscribeDataChanges((scope: string) => {
      if (scope === 'pricing') loadPricing();
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, []);

  // Pre-select / scroll when coming from Home page "Get an Estimate" button
  useEffect(() => {
    const requested = searchParams.get('service') as ServiceId | null;
    if (requested && SERVICE_DEFINITIONS.some((s) => s.id === requested)) {
      setHighlightedService(requested);
      const timer = window.setTimeout(() => {
        const el = cardRefs.current[requested];
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [searchParams]);

  const updateSqFt = (serviceId: ServiceId, value: number) => {
    setInputsByService((prev) => ({
      ...prev,
      [serviceId]: { ...prev[serviceId], sqFt: value },
    }));
  };

  const updateStepper = (serviceId: ServiceId, key: string, delta: number, min: number, max: number) => {
    setInputsByService((prev) => {
      const current = prev[serviceId].steppers[key] ?? 0;
      const next = Math.max(min, Math.min(max, current + delta));
      return {
        ...prev,
        [serviceId]: {
          ...prev[serviceId],
          steppers: {
            ...prev[serviceId].steppers,
            [key]: next,
          },
        },
      };
    });
  };

  const toggleAddon = (serviceId: ServiceId, key: string) => {
    setInputsByService((prev) => ({
      ...prev,
      [serviceId]: {
        ...prev[serviceId],
        addons: {
          ...prev[serviceId].addons,
          [key]: !prev[serviceId].addons[key],
        },
      },
    }));
  };

  const persistQuote = async (
    serviceId: ServiceId,
    status: 'draft' | 'submitted',
    actor: { id?: string; name: string; email: string; address: string }
  ) => {
    setBusyService(`${serviceId}-${status}`);
    try {
      const estimate = calculateServiceEstimate(
        serviceId,
        inputsByService[serviceId],
        pricingConfig
      );
      const saved = await createQuote({
        userId: actor.id || 'guest',
        customerName: actor.name,
        customerEmail: actor.email,
        customerAddress: actor.address,
        serviceId: estimate.serviceId,
        serviceName: estimate.serviceName,
        total: estimate.total,
        summaryText: estimate.summaryText,
        breakdown: estimate.breakdown,
        status,
      });

      if (status === 'submitted') {
        const emailResult = await sendQuoteNotificationToOwner(saved);
        showToast(emailResult.message, 'success');
      } else {
        showToast(`${estimate.serviceName} quote saved to your profile.`, 'success');
      }
      return saved;
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not save quote.', 'error');
      return null;
    } finally {
      setBusyService(null);
    }
  };

  const handleSaveDraft = (serviceId: ServiceId) => {
    if (!isAuthenticated || !user) {
      openAuthModal((signedInUser: { id: string; name: string; email: string; address: string }) => {
        persistQuote(serviceId, 'draft', signedInUser);
      });
      return;
    }
    persistQuote(serviceId, 'draft', user);
  };

  const handleSendToOwner = (serviceId: ServiceId) => {
    if (!isAuthenticated || !user) {
      openAuthModal((signedInUser: { id: string; name: string; email: string; address: string }) => {
        persistQuote(serviceId, 'submitted', signedInUser);
      });
      return;
    }
    persistQuote(serviceId, 'submitted', user);
  };

  const visibleServices = useMemo(() => {
    if (activeFilter === 'All') return SERVICE_DEFINITIONS;
    return SERVICE_DEFINITIONS.filter((s) => s.id === activeFilter);
  }, [activeFilter]);

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-10 sm:px-6 lg:py-14">
      {/* Page Header */}
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-[#0284C7]">Instant Quote Generator</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl text-balance">
          Estimate your cleaning or organizing service in seconds
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#4B5563]">
          Customize square footage, room counts, and add-ons for any of our 7 services. Save drafts to your profile or send your estimate straight to our Syracuse team.
        </p>
      </div>

      {/* Interactive Service Filter Bar */}
      <div className="mt-8 w-full max-w-full overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label="Filter calculator services"
          className="flex min-w-max flex-nowrap items-center gap-2 sm:min-w-0 sm:flex-wrap"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'All'}
            onClick={() => setActiveFilter('All')}
            className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === 'All'
                ? 'bg-[#111827] text-white'
                : 'bg-white text-[#4B5563] border border-slate-200 hover:border-[#38B6FF] hover:text-[#111827]'
            }`}
          >
            All 7 Services
          </button>
          {SERVICE_DEFINITIONS.map((svc) => (
            <button
              key={svc.id}
              type="button"
              role="tab"
              aria-selected={activeFilter === svc.id}
              onClick={() => {
                setActiveFilter(svc.id);
                setHighlightedService(svc.id);
              }}
              className={`min-h-[40px] rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeFilter === svc.id
                  ? 'bg-[#38B6FF] text-[#0F172A]'
                  : 'bg-white text-[#4B5563] border border-slate-200 hover:border-[#38B6FF] hover:text-[#111827]'
              }`}
            >
              {svc.shortName}
            </button>
          ))}
        </div>
      </div>

      {/* Service Calculator Cards Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {visibleServices.map((svc: ServiceDefinition) => {
          const input = inputsByService[svc.id];
          const estimate = calculateServiceEstimate(svc.id, input, pricingConfig);
          const svcPricing = pricingConfig[svc.id] ?? DEFAULT_PRICING_CONFIG[svc.id];
          const isHighlighted = highlightedService === svc.id;
          const isBreakdownOpen = Boolean(expandedBreakdowns[svc.id]);

          const sliderVal = input.sqFt ?? svc.slider?.defaultValue ?? 1000;
          const sliderPercent = svc.slider
            ? ((sliderVal - svc.slider.min) / (svc.slider.max - svc.slider.min)) * 100
            : 0;

          return (
            <section
              key={svc.id}
              id={`calc-${svc.id}`}
              ref={(el) => {
                cardRefs.current[svc.id] = el;
              }}
              aria-labelledby={`calc-heading-${svc.id}`}
              className={`flex min-w-0 flex-col rounded-2xl bg-white p-4 sm:p-6 shadow-sm transition-shadow ${
                isHighlighted
                  ? 'ring-2 ring-[#38B6FF] shadow-md shadow-[#38B6FF]/15'
                  : 'border border-slate-200/80'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-start gap-4">
                <ServiceIcon name={svc.iconName} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#4B5563]">
                    {svc.category} · Base {formatCurrency(svcPricing.basePrice)}
                  </p>
                  <h2
                    id={`calc-heading-${svc.id}`}
                    className="mt-0.5 font-display text-xl font-bold text-[#111827]"
                  >
                    {svc.name}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-[#4B5563]">
                    {svc.description}
                  </p>
                </div>
              </div>

              {/* Controls Body */}
              <div className="mt-6 flex-1 space-y-6">
                {/* Square Feet Slider */}
                {svc.slider && (
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor={`slider-${svc.id}`}
                        className="text-sm font-semibold text-[#111827]"
                      >
                        {svc.slider.label}
                      </label>
                      <span className="font-display text-base font-bold text-[#0284C7] tabular-nums">
                        {sliderVal >= svc.slider.max
                          ? `${sliderVal.toLocaleString()}+ sq ft`
                          : `${sliderVal.toLocaleString()} sq ft`}
                      </span>
                    </div>
                    <input
                      id={`slider-${svc.id}`}
                      type="range"
                      min={svc.slider.min}
                      max={svc.slider.max}
                      step={svc.slider.step}
                      value={sliderVal}
                      onChange={(e) => updateSqFt(svc.id, Number(e.target.value))}
                      style={{
                        background: `linear-gradient(to right, #FF49B8 0%, #FF49B8 ${sliderPercent}%, #e2e8f0 ${sliderPercent}%, #e2e8f0 100%)`,
                      }}
                      className="ag-slider mt-3 w-full cursor-pointer"
                    />
                    <div className="mt-1.5 flex flex-wrap justify-between gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#4B5563] tabular-nums">
                      <span>{svc.slider.min.toLocaleString()} sq ft</span>
                      <span>
                        +{formatCurrency(svcPricing.sqFtTierPrice ?? 0)} / {svc.slider.tierSize} sq ft
                      </span>
                      <span>{svc.slider.max.toLocaleString()}+ sq ft</span>
                    </div>
                  </div>
                )}

                {/* +/- Steppers */}
                {svc.steppers.length > 0 && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {svc.steppers.map((st) => {
                      const val = input.steppers[st.key] ?? 0;
                      const rate = svcPricing.steppers[st.key] ?? 0;
                      return (
                        <div
                          key={st.key}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3 py-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold leading-tight text-[#111827]">
                              {st.label}
                            </p>
                            <p className="mt-0.5 text-xs text-[#4B5563] tabular-nums">
                              +{formatCurrency(rate)} each
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => updateStepper(svc.id, st.key, -1, st.min, st.max)}
                              disabled={val <= st.min}
                              aria-label={`Decrease ${st.label} for ${svc.name}`}
                              className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#FF49B8] text-white hover:bg-[#e838a5] disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer"
                            >
                              <Minus className="h-4 w-4" />
                            </button>
                            <span
                              aria-live="polite"
                              className="w-5 text-center text-sm font-bold text-[#111827] tabular-nums"
                            >
                              {val}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateStepper(svc.id, st.key, 1, st.min, st.max)}
                              disabled={val >= st.max}
                              aria-label={`Increase ${st.label} for ${svc.name}`}
                              className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-[#FF49B8] text-white hover:bg-[#e838a5] disabled:bg-slate-200 disabled:text-slate-400 transition-colors cursor-pointer"
                            >
                              <Plus className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Special Rooms / Add-ons Checkboxes */}
                {svc.addons.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-[#111827]">
                      {svc.category === 'Residential' ? 'Special Rooms & Add-ons' : 'Optional Add-ons'}
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {svc.addons.map((ad) => {
                        const checked = Boolean(input.addons[ad.key]);
                        const fee = svcPricing.addons[ad.key] ?? 0;
                        return (
                          <label
                            key={ad.key}
                            className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-sm transition-colors ${
                              checked
                                ? 'border-[#FF49B8] bg-[#FF49B8]/8 text-[#111827]'
                                : 'border-slate-200 bg-white text-[#4B5563] hover:border-slate-300'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 font-medium text-[#111827]">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleAddon(svc.id, ad.key)}
                                className="sr-only"
                              />
                              <span
                                aria-hidden="true"
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                  checked
                                    ? 'border-[#FF49B8] bg-[#FF49B8] text-white'
                                    : 'border-slate-300 bg-white'
                                }`}
                              >
                                {checked && <Check className="h-3.5 w-3.5" />}
                              </span>
                              <span>{ad.label}</span>
                            </span>
                            <span className="text-xs font-semibold text-[#4B5563] tabular-nums">
                              +{formatCurrency(fee)}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Price Summary & Actions Footer */}
              <div className="mt-6 border-t border-slate-200 pt-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#4B5563]">Total Estimated Price</p>
                    <p
                      data-testid={`estimate-total-${svc.id}`}
                      className="font-display text-3xl font-extrabold tracking-tight text-[#111827] tabular-nums"
                    >
                      {formatCurrency(estimate.total)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedBreakdowns((prev) => ({
                        ...prev,
                        [svc.id]: !prev[svc.id],
                      }))
                    }
                    aria-expanded={isBreakdownOpen}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#0284C7] hover:bg-[#38B6FF]/10 cursor-pointer"
                  >
                    {isBreakdownOpen ? 'Hide details' : 'View breakdown'}
                    {isBreakdownOpen ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {isBreakdownOpen && (
                  <ul className="mt-3 space-y-1.5 rounded-xl bg-[#F8FAFC] p-3.5 text-xs text-[#4B5563]">
                    {estimate.breakdown.map((item) => (
                      <li key={item.label} className="flex justify-between gap-4">
                        <span>{item.label}</span>
                        <span className="font-semibold text-[#111827] tabular-nums">
                          {formatCurrency(item.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={busyService === `${svc.id}-draft`}
                    onClick={() => handleSaveDraft(svc.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <Bookmark className="h-4 w-4 text-[#FF49B8]" aria-hidden="true" />
                    Save Quote
                  </button>
                  <button
                    type="button"
                    disabled={busyService === `${svc.id}-submitted`}
                    onClick={() => handleSendToOwner(svc.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors cursor-pointer"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                    Send Quote to Owner
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Helpful link to My Quotes if authenticated */}
      {isAuthenticated && (
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold text-[#111827]">
              Looking for your saved drafts?
            </h2>
            <p className="mt-1 text-sm text-[#4B5563]">
              Manage all saved and submitted quotes from your customer profile.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className="min-h-[44px] rounded-xl bg-[#111827] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open My Quotes
          </button>
        </div>
      )}
    </div>
  );
};
