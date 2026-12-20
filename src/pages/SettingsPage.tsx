import React, { useEffect, useState } from 'react';
import {
  ClipboardList,
  DollarSign,
  MapPin,
  Images,
  Star,
  Users,
  CheckCircle2,
  Trash2,
  Plus,
  Search,
  RotateCcw,
  Save,
  ShieldAlert,
  Upload,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OWNER_BOOTSTRAP_EMAIL } from '../config/firebase';
import {
  getAllQuotes,
  updateQuoteStatus,
  deleteQuote,
  getPricingConfig,
  savePricingConfig,
  resetPricingConfig,
  getLocations,
  addLocation,
  deleteLocation,
  lookupCityCoordinates,
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage,
  getReviews,
  addReview,
  deleteReview,
  getCustomers,
  addCustomerRecord,
  deleteCustomerRecord,
  seedDefaultCatalog,
} from '../services/dataService';
import {
  SERVICE_DEFINITIONS,
  DEFAULT_PRICING_CONFIG,
  formatCurrency,
  validateLocationInput,
  validateCustomerProfile,
  type PricingConfig,
  type ServiceId,
} from '../utils/pricing';
import { SafeImage } from '../components/SafeImage';

type TabId = 'quotes' | 'pricing' | 'locations' | 'gallery' | 'reviews' | 'customers';

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'quotes', label: 'Quote Requests', icon: ClipboardList },
  { id: 'pricing', label: 'Calculator Pricing', icon: DollarSign },
  { id: 'locations', label: 'Locations', icon: MapPin },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'customers', label: 'Customers', icon: Users },
];

export const SettingsPage: React.FC = () => {
  const {
    user,
    loading,
    authReady,
    isAuthenticated,
    isOwner,
    signInWithGoogle,
    showToast,
  } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('quotes');
  const [signingIn, setSigningIn] = useState(false);
  const [seedingCatalog, setSeedingCatalog] = useState(false);

  // Tab 1: Quotes
  const [quotes, setQuotes] = useState<Array<{
    id: string;
    customerName: string;
    customerEmail: string;
    customerAddress: string;
    serviceName: string;
    summaryText: string;
    total: number;
    status: 'draft' | 'submitted' | 'reviewed';
    createdAt: string;
  }>>([]);
  const [quoteFilter, setQuoteFilter] = useState<'all' | 'submitted' | 'reviewed' | 'draft'>('all');

  // Tab 2: Pricing
  const [pricing, setPricing] = useState<PricingConfig>(DEFAULT_PRICING_CONFIG);
  const [savingPricing, setSavingPricing] = useState(false);

  // Tab 3: Locations
  const [locations, setLocations] = useState<Array<{
    id: string;
    name: string;
    county?: string;
    zip?: string;
    lat: number;
    lng: number;
    notes?: string;
  }>>([]);
  const [locName, setLocName] = useState('');
  const [locCounty, setLocCounty] = useState('Onondaga County');
  const [locZip, setLocZip] = useState('');
  const [locLat, setLocLat] = useState('');
  const [locLng, setLocLng] = useState('');
  const [locNotes, setLocNotes] = useState('');
  const [locError, setLocError] = useState('');
  const [lookingUpCoords, setLookingUpCoords] = useState(false);

  // Tab 4: Gallery
  const [gallery, setGallery] = useState<Array<{
    id: string;
    url: string;
    caption: string;
    category?: string;
  }>>([]);
  const [galleryFile, setGalleryFile] = useState<File | null>(null);
  const [galleryUrl, setGalleryUrl] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryCategory, setGalleryCategory] = useState('Deep Cleaning');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Tab 5: Reviews
  const [reviews, setReviews] = useState<Array<{
    id: string;
    author: string;
    location?: string;
    rating: number;
    service?: string;
    comment: string;
    date: string;
  }>>([]);
  const [revAuthor, setRevAuthor] = useState('');
  const [revLocation, setRevLocation] = useState('Syracuse, NY');
  const [revRating, setRevRating] = useState(5);
  const [revService, setRevService] = useState('Deep Cleaning');
  const [revDate, setRevDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [revComment, setRevComment] = useState('');

  // Tab 6: Customers
  const [customers, setCustomers] = useState<Array<{
    id: string;
    name: string;
    email: string;
    address: string;
  }>>([]);
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [custAddress, setCustAddress] = useState('');
  const [custError, setCustError] = useState('');

  const loadAll = async () => {
    try {
      const [q, p, l, g, r, c] = await Promise.all([
        getAllQuotes(),
        getPricingConfig(),
        getLocations(),
        getGalleryImages(),
        getReviews(),
        getCustomers(),
      ]);
      setQuotes(q);
      setPricing(p);
      setLocations(l);
      setGallery(g);
      setReviews(r);
      setCustomers(c);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : 'Unable to load owner dashboard data.',
        'error'
      );
    }
  };

  useEffect(() => {
    if (authReady && isOwner) {
      loadAll();
    }
  }, [authReady, isOwner]);

  if (!authReady || loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-[#4B5563] shadow-xs">
          Verifying owner access...
        </div>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FF49B8]/15 text-[#BE185D]">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#111827]">
            Owner Access Only
          </h1>
          <p className="mt-2 break-words text-sm leading-relaxed text-[#4B5563]">
            {isAuthenticated
              ? `You are signed in as ${user?.email}. This dashboard is restricted to the authorized AG Organizing & Cleaning owner account (${OWNER_BOOTSTRAP_EMAIL}).`
              : 'This dashboard is restricted to the AG Organizing & Cleaning Services LLC owner account. Sign in with the authorized owner Google account to manage pricing, quotes, locations, gallery photos, reviews, and customers.'}
          </p>
          {!isAuthenticated && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                disabled={signingIn}
                onClick={async () => {
                  setSigningIn(true);
                  try {
                    await signInWithGoogle();
                  } catch (err: unknown) {
                    showToast(
                      err instanceof Error ? err.message : 'Unable to sign in with Google.',
                      'error'
                    );
                  } finally {
                    setSigningIn(false);
                  }
                }}
                className="min-h-[44px] rounded-xl bg-[#38B6FF] px-6 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Owner Sign In with Google'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ---- Pricing field update helpers ----
  const updatePricingNumber = (
    serviceId: ServiceId,
    section: 'basePrice' | 'sqFtTierPrice' | 'steppers' | 'addons',
    key: string | null,
    val: string
  ) => {
    const num = Math.max(0, Number(val) || 0);
    setPricing((prev) => {
      const next = structuredClone(prev);
      if (section === 'basePrice') {
        next[serviceId].basePrice = num;
      } else if (section === 'sqFtTierPrice') {
        next[serviceId].sqFtTierPrice = num;
      } else if (section === 'steppers' && key) {
        next[serviceId].steppers[key] = num;
      } else if (section === 'addons' && key) {
        next[serviceId].addons[key] = num;
      }
      return next;
    });
  };

  const handleSavePricing = async () => {
    setSavingPricing(true);
    try {
      await savePricingConfig(pricing);
      showToast('Calculator pricing updated live.', 'success');
    } catch {
      showToast('Could not save pricing configuration.', 'error');
    } finally {
      setSavingPricing(false);
    }
  };

  const handleResetPricing = async () => {
    try {
      const fresh = await resetPricingConfig();
      setPricing(fresh);
      showToast('Pricing restored to default Syracuse rates.', 'info');
    } catch {
      showToast('Could not reset pricing defaults.', 'error');
    }
  };

  const handleSeedCatalog = async () => {
    setSeedingCatalog(true);
    try {
      await seedDefaultCatalog();
      await loadAll();
      showToast('Default Syracuse pricing, locations, gallery & reviews synced to Firestore.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to seed catalog data.', 'error');
    } finally {
      setSeedingCatalog(false);
    }
  };

  // ---- Locations handlers ----
  const handleLookupCoords = async () => {
    if (!locName.trim()) {
      setLocError('Enter a city name first to look up coordinates.');
      return;
    }
    setLocError('');
    setLookingUpCoords(true);
    try {
      const result = await lookupCityCoordinates(locName);
      setLocLat(String(result.lat));
      setLocLng(String(result.lng));
      showToast(`Found coordinates for ${locName}`, 'success');
    } catch (err: unknown) {
      setLocError(err instanceof Error ? err.message : 'Coordinate lookup failed.');
    } finally {
      setLookingUpCoords(false);
    }
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocError('');
    const check = validateLocationInput({ name: locName, lat: locLat, lng: locLng });
    if (!check.valid) {
      setLocError(check.error || 'Invalid location details.');
      return;
    }
    try {
      const created = await addLocation({
        name: locName,
        county: locCounty,
        zip: locZip,
        lat: check.lat,
        lng: check.lng,
        notes: locNotes,
      });
      setLocations((prev) => [...prev, created]);
      setLocName('');
      setLocZip('');
      setLocLat('');
      setLocLng('');
      setLocNotes('');
      showToast(`Added ${created.name} to service areas.`, 'success');
    } catch (err: unknown) {
      setLocError(err instanceof Error ? err.message : 'Could not add location.');
    }
  };

  // ---- Gallery handlers ----
  const handleAddGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galleryFile && !galleryUrl.trim()) {
      showToast('Upload an image file or enter an image URL.', 'error');
      return;
    }
    setUploadingPhoto(true);
    try {
      const created = await addGalleryImage({
        file: galleryFile,
        url: galleryUrl.trim(),
        caption: galleryCaption,
        category: galleryCategory,
      });
      setGallery((prev) => [created, ...prev]);
      setGalleryFile(null);
      setGalleryUrl('');
      setGalleryCaption('');
      showToast('Photo added to gallery.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // ---- Reviews handlers ----
  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    try {
      const created = await addReview({
        author: revAuthor,
        location: revLocation,
        rating: revRating,
        service: revService,
        date: revDate,
        comment: revComment,
      });
      setReviews((prev) => [created, ...prev]);
      setRevAuthor('');
      setRevComment('');
      showToast('Customer review published.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not publish review.', 'error');
    }
  };

  // ---- Customers handlers ----
  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCustError('');
    const check = validateCustomerProfile({
      name: custName,
      email: custEmail,
      address: custAddress,
    });
    if (!check.valid) {
      setCustError(check.error || 'Please fill in all fields.');
      return;
    }
    try {
      const created = await addCustomerRecord({
        name: custName,
        email: custEmail,
        address: custAddress,
      });
      setCustomers((prev) => [created, ...prev]);
      setCustName('');
      setCustEmail('');
      setCustAddress('');
      showToast(`Added customer ${created.name}.`, 'success');
    } catch (err: unknown) {
      setCustError(err instanceof Error ? err.message : 'Could not add customer.');
    }
  };

  const filteredQuotes =
    quoteFilter === 'all' ? quotes : quotes.filter((q) => q.status === quoteFilter);

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0284C7]">Owner Administration</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#111827]">
            Owner Settings Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#4B5563]">
            Manage incoming quote requests, live calculator pricing, Syracuse service areas, gallery photos, reviews, and customer records.
          </p>
        </div>
        <button
          type="button"
          disabled={seedingCatalog}
          onClick={handleSeedCatalog}
          className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-[#111827] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
        >
          <Database className="h-4 w-4 shrink-0 text-[#0284C7]" aria-hidden="true" />
          {seedingCatalog ? 'Syncing Defaults...' : 'Seed Default Syracuse Data'}
        </button>
      </div>

      {/* 6-Tab Navigation (Contained horizontal scroll on mobile so viewport never widens) */}
      <div className="mt-8 w-full max-w-full overflow-x-auto border-b border-slate-200 pb-3">
        <div
          role="tablist"
          aria-label="Owner dashboard sections"
          className="flex min-w-max flex-nowrap items-center gap-2 whitespace-nowrap"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#38B6FF] text-[#0F172A]'
                    : 'border border-slate-200 bg-white text-[#4B5563] hover:border-[#38B6FF] hover:text-[#111827]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: QUOTE REQUESTS */}
      {activeTab === 'quotes' && (
        <section aria-label="Quote Requests" className="mt-8 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Customer Quote Requests ({filteredQuotes.length})
            </h2>
            <div className="max-w-full overflow-x-auto">
              <div className="inline-flex min-w-max rounded-xl border border-slate-200 bg-white p-1">
                {(['all', 'submitted', 'reviewed', 'draft'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setQuoteFilter(status)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                      quoteFilter === status
                        ? 'bg-[#111827] text-white'
                        : 'text-[#4B5563] hover:text-[#111827]'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredQuotes.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center text-sm text-[#4B5563]">
              No quotes match this filter.
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredQuotes.map((q) => (
                <article
                  key={q.id}
                  className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-semibold text-[#4B5563]">
                        <span
                          className={
                            q.status === 'reviewed'
                              ? 'text-emerald-700'
                              : q.status === 'submitted'
                              ? 'text-[#0284C7]'
                              : 'text-[#BE185D]'
                          }
                        >
                          {q.status === 'reviewed'
                            ? 'Reviewed'
                            : q.status === 'submitted'
                            ? 'Submitted'
                            : 'Draft'}
                        </span>{' '}
                        · {new Date(q.createdAt).toLocaleDateString()}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#111827] break-words">
                        {q.serviceName} — {q.customerName}
                      </h3>
                      <p className="text-sm text-[#4B5563] break-words">
                        {q.customerEmail || 'No email'} · {q.customerAddress || 'No address'}
                      </p>
                      <p className="text-sm font-medium text-[#111827] break-words">{q.summaryText}</p>
                    </div>
                    <p className="font-display text-2xl font-extrabold text-[#111827] tabular-nums shrink-0">
                      {formatCurrency(q.total)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4">
                    {q.status !== 'reviewed' && (
                      <button
                        type="button"
                        onClick={async () => {
                          await updateQuoteStatus(q.id, 'reviewed');
                          setQuotes((prev) =>
                            prev.map((item) =>
                              item.id === q.id ? { ...item, status: 'reviewed' } : item
                            )
                          );
                          showToast('Quote marked as Reviewed.', 'success');
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#38B6FF] px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-[#22a8f5] cursor-pointer"
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Mark Reviewed
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteQuote(q.id);
                        setQuotes((prev) => prev.filter((item) => item.id !== q.id));
                        showToast('Quote deleted.', 'info');
                      }}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: CALCULATOR PRICING */}
      {activeTab === 'pricing' && (
        <section aria-label="Calculator Pricing" className="mt-8 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#111827]">
                Live Calculator Pricing (All 7 Services)
              </h2>
              <p className="mt-1 text-sm text-[#4B5563]">
                Changes immediately update the public Quote Calculator.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleResetPricing}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#111827] hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset Defaults
              </button>
              <button
                type="button"
                disabled={savingPricing}
                onClick={handleSavePricing}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] cursor-pointer"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                {savingPricing ? 'Saving...' : 'Save Pricing Changes'}
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-6">
            {SERVICE_DEFINITIONS.map((svc) => {
              const cfg = pricing[svc.id] ?? DEFAULT_PRICING_CONFIG[svc.id];
              return (
                <div
                  key={svc.id}
                  className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6 shadow-xs"
                >
                  <h3 className="font-display text-lg font-bold text-[#111827]">
                    {svc.name}
                  </h3>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label
                        htmlFor={`price-${svc.id}-base`}
                        className="block text-xs font-semibold text-[#4B5563]"
                      >
                        Base Price ($)
                      </label>
                      <input
                        id={`price-${svc.id}-base`}
                        type="number"
                        min={0}
                        value={cfg.basePrice}
                        onChange={(e) =>
                          updatePricingNumber(svc.id, 'basePrice', null, e.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#111827] tabular-nums focus:border-[#38B6FF] focus:outline-none"
                      />
                    </div>

                    {svc.slider && (
                      <div>
                        <label
                          htmlFor={`price-${svc.id}-sqft`}
                          className="block text-xs font-semibold text-[#4B5563]"
                        >
                          Per {svc.slider.tierSize} Sq Ft Tier ($)
                        </label>
                        <input
                          id={`price-${svc.id}-sqft`}
                          type="number"
                          min={0}
                          value={cfg.sqFtTierPrice ?? 0}
                          onChange={(e) =>
                            updatePricingNumber(svc.id, 'sqFtTierPrice', null, e.target.value)
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#111827] tabular-nums focus:border-[#38B6FF] focus:outline-none"
                        />
                      </div>
                    )}

                    {svc.steppers.map((st) => (
                      <div key={st.key}>
                        <label
                          htmlFor={`price-${svc.id}-st-${st.key}`}
                          className="block text-xs font-semibold text-[#4B5563]"
                        >
                          Per {st.label} ($)
                        </label>
                        <input
                          id={`price-${svc.id}-st-${st.key}`}
                          type="number"
                          min={0}
                          value={cfg.steppers[st.key] ?? 0}
                          onChange={(e) =>
                            updatePricingNumber(svc.id, 'steppers', st.key, e.target.value)
                          }
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#111827] tabular-nums focus:border-[#38B6FF] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  {svc.addons.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <p className="text-xs font-semibold text-[#4B5563]">Add-on Fees ($)</p>
                      <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        {svc.addons.map((ad) => (
                          <div key={ad.key}>
                            <label
                              htmlFor={`price-${svc.id}-ad-${ad.key}`}
                              className="block text-xs text-[#4B5563]"
                            >
                              {ad.label}
                            </label>
                            <input
                              id={`price-${svc.id}-ad-${ad.key}`}
                              type="number"
                              min={0}
                              value={cfg.addons[ad.key] ?? 0}
                              onChange={(e) =>
                                updatePricingNumber(svc.id, 'addons', ad.key, e.target.value)
                              }
                              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-[#111827] tabular-nums focus:border-[#38B6FF] focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: LOCATIONS */}
      {activeTab === 'locations' && (
        <section aria-label="Manage Locations" className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddLocation}
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-5 h-fit space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Add Service Location
            </h2>

            <div>
              <label htmlFor="loc-name" className="block text-sm font-medium text-[#111827]">
                City / Town Name
              </label>
              <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                <input
                  id="loc-name"
                  type="text"
                  required
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  placeholder="e.g., Baldwinsville"
                  className="w-full min-w-0 sm:flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
                <button
                  type="button"
                  disabled={lookingUpCoords}
                  onClick={handleLookupCoords}
                  className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-[#FF49B8] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e838a5] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {lookingUpCoords ? 'Looking up...' : 'Lookup Coordinates'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="loc-lat" className="block text-sm font-medium text-[#111827]">
                  Latitude
                </label>
                <input
                  id="loc-lat"
                  type="number"
                  step="any"
                  required
                  value={locLat}
                  onChange={(e) => setLocLat(e.target.value)}
                  placeholder="43.1587"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="loc-lng" className="block text-sm font-medium text-[#111827]">
                  Longitude
                </label>
                <input
                  id="loc-lng"
                  type="number"
                  step="any"
                  required
                  value={locLng}
                  onChange={(e) => setLocLng(e.target.value)}
                  placeholder="-76.3327"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="loc-county" className="block text-sm font-medium text-[#111827]">
                  County
                </label>
                <input
                  id="loc-county"
                  type="text"
                  value={locCounty}
                  onChange={(e) => setLocCounty(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="loc-zip" className="block text-sm font-medium text-[#111827]">
                  ZIP Code(s)
                </label>
                <input
                  id="loc-zip"
                  type="text"
                  value={locZip}
                  onChange={(e) => setLocZip(e.target.value)}
                  placeholder="13027"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="loc-notes" className="block text-sm font-medium text-[#111827]">
                Service Notes
              </label>
              <input
                id="loc-notes"
                type="text"
                value={locNotes}
                onChange={(e) => setLocNotes(e.target.value)}
                placeholder="Residential & commercial availability..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#38B6FF] focus:outline-none"
              />
            </div>

            {locError && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {locError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Location
            </button>
          </form>

          <div className="min-w-0 lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Active Service Areas ({locations.length})
            </h2>
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-bold text-[#111827] break-words">
                    {loc.name}, NY
                  </p>
                  <p className="text-xs text-[#4B5563] tabular-nums break-words">
                    {[loc.county, loc.zip].filter(Boolean).join(' · ')} · ({loc.lat}, {loc.lng})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteLocation(loc.id);
                    setLocations((prev) => prev.filter((item) => item.id !== loc.id));
                    showToast(`Removed ${loc.name}.`, 'info');
                  }}
                  aria-label={`Remove ${loc.name}`}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: GALLERY */}
      {activeTab === 'gallery' && (
        <section aria-label="Manage Gallery" className="mt-8 min-w-0 space-y-8">
          <form
            onSubmit={handleAddGallery}
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs"
          >
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Add Work Photo
            </h2>
            <p className="mt-1 text-xs text-[#4B5563]">
              Upload an image file (when Firebase Storage is enabled) or paste a hosted image URL.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="gal-file" className="block text-sm font-medium text-[#111827]">
                  Image File (Optional)
                </label>
                <input
                  id="gal-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setGalleryFile(e.target.files?.[0] || null)}
                  className="mt-1 block w-full max-w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs text-[#4B5563] file:mr-3 file:rounded-lg file:border-0 file:bg-[#38B6FF] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#0F172A]"
                />
              </div>
              <div>
                <label htmlFor="gal-url" className="block text-sm font-medium text-[#111827]">
                  Or Image URL
                </label>
                <input
                  id="gal-url"
                  type="url"
                  value={galleryUrl}
                  onChange={(e) => setGalleryUrl(e.target.value)}
                  placeholder="https://example.com/clean-kitchen.jpg"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="gal-caption" className="block text-sm font-medium text-[#111827]">
                  Caption
                </label>
                <input
                  id="gal-caption"
                  type="text"
                  required
                  value={galleryCaption}
                  onChange={(e) => setGalleryCaption(e.target.value)}
                  placeholder="Spotless kitchen deep clean — Liverpool, NY"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="gal-cat" className="block text-sm font-medium text-[#111827]">
                  Service Category
                </label>
                <select
                  id="gal-cat"
                  value={galleryCategory}
                  onChange={(e) => setGalleryCategory(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
                >
                  <option value="Regular Cleaning">Regular Cleaning</option>
                  <option value="Deep Cleaning">Deep Cleaning</option>
                  <option value="De-Clutter & Organizing">De-Clutter &amp; Organizing</option>
                  <option value="Move In/Out Cleaning">Move In/Out Cleaning</option>
                  <option value="After Construction">After Construction</option>
                  <option value="Airbnb">Airbnb</option>
                  <option value="Commercial Cleaning">Commercial Cleaning</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={uploadingPhoto}
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {uploadingPhoto ? 'Uploading...' : 'Add Photo to Gallery'}
            </button>
          </form>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((img) => (
              <div
                key={img.id}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs"
              >
                <div className="aspect-[4/3] bg-slate-100">
                  <SafeImage src={img.url} alt={img.caption} className="h-full w-full object-cover" />
                </div>
                <div className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#0284C7]">{img.category}</p>
                    <p className="mt-0.5 text-sm font-medium text-[#111827]">{img.caption}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteGalleryImage(img.id);
                      setGallery((prev) => prev.filter((item) => item.id !== img.id));
                      showToast('Photo removed from gallery.', 'info');
                    }}
                    aria-label={`Delete photo ${img.caption}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: REVIEWS */}
      {activeTab === 'reviews' && (
        <section aria-label="Manage Reviews" className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddReview}
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-5 h-fit space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Add Customer Review
            </h2>

            <div>
              <label htmlFor="rev-author" className="block text-sm font-medium text-[#111827]">
                Author Name
              </label>
              <input
                id="rev-author"
                type="text"
                required
                value={revAuthor}
                onChange={(e) => setRevAuthor(e.target.value)}
                placeholder="Lauren Brooks"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="rev-rating" className="block text-sm font-medium text-[#111827]">
                  Star Rating (1–5)
                </label>
                <select
                  id="rev-rating"
                  value={revRating}
                  onChange={(e) => setRevRating(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0">
                <label htmlFor="rev-date" className="block text-sm font-medium text-[#111827]">
                  Date
                </label>
                <input
                  id="rev-date"
                  type="date"
                  value={revDate}
                  onChange={(e) => setRevDate(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="rev-loc" className="block text-sm font-medium text-[#111827]">
                  Town
                </label>
                <input
                  id="rev-loc"
                  type="text"
                  value={revLocation}
                  onChange={(e) => setRevLocation(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="rev-svc" className="block text-sm font-medium text-[#111827]">
                  Service
                </label>
                <input
                  id="rev-svc"
                  type="text"
                  value={revService}
                  onChange={(e) => setRevService(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-[#38B6FF] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rev-comment" className="block text-sm font-medium text-[#111827]">
                Comment
              </label>
              <textarea
                id="rev-comment"
                rows={4}
                required
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                placeholder="Write the customer testimonial..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Publish Review
            </button>
          </form>

          <div className="min-w-0 lg:col-span-7 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Published Reviews ({reviews.length})
            </h2>
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating ? 'fill-[#FF49B8] text-[#FF49B8]' : 'text-slate-200'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ml-2 text-xs text-[#4B5563]">{rev.date}</span>
                    </div>
                    <p className="mt-1.5 font-display text-base font-bold text-[#111827] break-words">
                      {rev.author}
                    </p>
                    <p className="mt-1 text-sm text-[#4B5563] break-words">&ldquo;{rev.comment}&rdquo;</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteReview(rev.id);
                      setReviews((prev) => prev.filter((item) => item.id !== rev.id));
                      showToast('Review deleted.', 'info');
                    }}
                    aria-label={`Delete review by ${rev.author}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 6: CUSTOMERS */}
      {activeTab === 'customers' && (
        <section aria-label="Manage Customers" className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleAddCustomer}
            className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-5 h-fit space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Add Customer Record
            </h2>

            <div>
              <label htmlFor="cust-name" className="block text-sm font-medium text-[#111827]">
                Full Name
              </label>
              <input
                id="cust-name"
                type="text"
                required
                value={custName}
                onChange={(e) => setCustName(e.target.value)}
                placeholder="Maya Lin"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cust-email" className="block text-sm font-medium text-[#111827]">
                Email Address
              </label>
              <input
                id="cust-email"
                type="email"
                required
                value={custEmail}
                onChange={(e) => setCustEmail(e.target.value)}
                placeholder="maya@example.com"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="cust-address" className="block text-sm font-medium text-[#111827]">
                Physical Address
              </label>
              <input
                id="cust-address"
                type="text"
                required
                value={custAddress}
                onChange={(e) => setCustAddress(e.target.value)}
                placeholder="305 Fayette St, Manlius, NY 13104"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#38B6FF] focus:outline-none"
              />
            </div>

            {custError && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {custError}
              </p>
            )}

            <button
              type="submit"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-4 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Customer
            </button>
          </form>

          <div className="min-w-0 lg:col-span-7 space-y-3">
            <h2 className="font-display text-xl font-bold text-[#111827]">
              Registered Customers ({customers.length})
            </h2>
            {customers.map((cust) => (
              <div
                key={cust.id}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-base font-bold text-[#111827] break-words">
                    {cust.name}
                  </p>
                  <p className="text-xs text-[#4B5563] break-words">
                    {cust.email} · {cust.address}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteCustomerRecord(cust.id);
                    setCustomers((prev) => prev.filter((item) => item.id !== cust.id));
                    showToast(`Removed ${cust.name}.`, 'info');
                  }}
                  aria-label={`Remove customer ${cust.name}`}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
