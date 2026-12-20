import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Send,
  Trash2,
  CheckCircle2,
  Clock,
  FileEdit,
  Save,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  getQuotesForUser,
  updateQuoteStatus,
  deleteQuote,
  subscribeDataChanges,
} from '../services/dataService';
import { sendQuoteNotificationToOwner } from '../services/emailService';
import { formatCurrency, validateCustomerProfile } from '../utils/pricing';

interface QuoteRecord {
  id: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerAddress: string;
  serviceId: string;
  serviceName: string;
  total: number;
  summaryText: string;
  status: 'draft' | 'submitted' | 'reviewed';
  createdAt: string;
}

const StatusLabel: React.FC<{ status: QuoteRecord['status'] }> = ({ status }) => {
  if (status === 'reviewed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Reviewed
      </span>
    );
  }
  if (status === 'submitted') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284C7]">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Submitted
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#BE185D]">
      <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
      Draft
    </span>
  );
};

export const ProfilePage: React.FC = () => {
  const {
    user,
    loading,
    authReady,
    isAuthenticated,
    signInWithGoogle,
    updateCurrentUserProfile,
    showToast,
  } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [address, setAddress] = useState(user?.address || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [sendingId, setSendingId] = useState<string | null>(null);

  useEffect(() => {
    setName(user?.name || '');
    setAddress(user?.address || '');
    setEmail(user?.email || '');
  }, [user]);

  useEffect(() => {
    if (!authReady || !user?.id) {
      setQuotes([]);
      return;
    }
    let mounted = true;
    const load = async () => {
      setLoadingQuotes(true);
      try {
        const list = await getQuotesForUser(user.id);
        if (mounted) setQuotes(list);
      } catch (err: unknown) {
        if (mounted) {
          showToast(
            err instanceof Error ? err.message : 'Unable to load your saved quotes.',
            'error'
          );
        }
      } finally {
        if (mounted) setLoadingQuotes(false);
      }
    };
    load();
    const unsub = subscribeDataChanges((scope: string) => {
      if (scope === 'quotes') load();
    });
    return () => {
      mounted = false;
      unsub();
    };
  }, [authReady, user?.id, showToast]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError('');
    const validation = validateCustomerProfile({ name, email, address });
    if (!validation.valid) {
      setProfileError(validation.error || 'Please check your profile fields.');
      return;
    }
    setSavingProfile(true);
    try {
      await updateCurrentUserProfile({ name, email, address });
    } catch (err: unknown) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSendDraft = async (quote: QuoteRecord) => {
    setSendingId(quote.id);
    try {
      const updated = await updateQuoteStatus(quote.id, 'submitted');
      const emailResult = await sendQuoteNotificationToOwner({
        ...quote,
        customerName: name || quote.customerName,
        customerEmail: email || quote.customerEmail,
        customerAddress: address || quote.customerAddress,
        status: 'submitted',
      });
      if (updated) {
        setQuotes((prev) =>
          prev.map((q) => (q.id === quote.id ? { ...q, status: 'submitted' } : q))
        );
      }
      showToast(emailResult.message, 'success');
    } catch {
      showToast('Could not submit quote right now.', 'error');
    } finally {
      setSendingId(null);
    }
  };

  const handleDeleteQuote = async (quoteId: string) => {
    try {
      await deleteQuote(quoteId);
      setQuotes((prev) => prev.filter((q) => q.id !== quoteId));
      showToast('Quote removed', 'info');
    } catch {
      showToast('Could not delete quote.', 'error');
    }
  };

  if (!authReady || loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-[#4B5563] shadow-xs">
          Checking your sign-in status...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#38B6FF]/15 text-[#0284C7] ring-2 ring-[#FF49B8]">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-[#111827]">
            Sign in to view your profile &amp; quotes
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
            Manage your Syracuse service address, save quote drafts from the calculator, and send estimates directly to AG Organizing &amp; Cleaning.
          </p>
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
              className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-xl bg-[#38B6FF] px-6 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign In with Google'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl min-w-0 px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0284C7]">Customer Portal</p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-[#111827]">
            My Profile &amp; Quotes
          </h1>
        </div>
        <Link
          to="/calculator"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add New Quote
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Profile Details Form */}
        <section
          aria-labelledby="profile-details-heading"
          className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs lg:col-span-5 h-fit"
        >
          <h2 id="profile-details-heading" className="font-display text-xl font-bold text-[#111827]">
            Profile Details
          </h2>
          <p className="mt-1 text-sm text-[#4B5563]">
            Used automatically whenever you send a cleaning quote to our team.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-[#111827]">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#38B6FF] focus:outline-none focus:ring-2 focus:ring-[#38B6FF]/30"
              />
            </div>

            <div>
              <label htmlFor="profile-address" className="block text-sm font-medium text-[#111827]">
                Physical Address
              </label>
              <input
                id="profile-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, City, NY ZIP"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#38B6FF] focus:outline-none focus:ring-2 focus:ring-[#38B6FF]/30"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-sm font-medium text-[#111827]">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#38B6FF] focus:outline-none focus:ring-2 focus:ring-[#38B6FF]/30"
              />
            </div>

            {profileError && (
              <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {profileError}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="h-4 w-4 text-[#38B6FF]" aria-hidden="true" />
              {savingProfile ? 'Saving...' : 'Save Profile'}
            </button>
          </form>
        </section>

        {/* My Quotes List */}
        <section aria-labelledby="my-quotes-heading" className="min-w-0 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <h2 id="my-quotes-heading" className="font-display text-xl font-bold text-[#111827]">
              My Quotes ({quotes.length})
            </h2>
          </div>

          {loadingQuotes ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-[#4B5563]">
              Loading your saved quotes...
            </div>
          ) : quotes.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center">
              <p className="font-display text-lg font-bold text-[#111827]">No saved quotes yet</p>
              <p className="mt-1 text-sm text-[#4B5563]">
                Use our interactive calculator to build an estimate and save it here as a draft or send it to our team.
              </p>
              <Link
                to="/calculator"
                className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Calculate Your First Quote
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {quotes.map((quote) => (
                <article
                  key={quote.id}
                  data-testid={`quote-card-${quote.id}`}
                  className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#4B5563]">
                        <StatusLabel status={quote.status} />
                        <span aria-hidden="true">·</span>
                        <span>{new Date(quote.createdAt).toLocaleDateString()}</span>
                      </div>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#111827] break-words">
                        {quote.serviceName}
                      </h3>
                      <p className="mt-1 text-sm text-[#4B5563] break-words">{quote.summaryText}</p>
                    </div>
                    <p className="font-display text-2xl font-extrabold text-[#111827] tabular-nums shrink-0">
                      {formatCurrency(quote.total)}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                    {quote.status === 'draft' && (
                      <button
                        type="button"
                        disabled={sendingId === quote.id}
                        onClick={() => handleSendDraft(quote)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#38B6FF] px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors cursor-pointer"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        {sendingId === quote.id ? 'Sending...' : 'Send Quote to Owner'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteQuote(quote.id)}
                      aria-label={`Delete ${quote.serviceName} quote`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Delete Quote
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
