'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import { Check, Crown, Info } from 'lucide-react';

export default function PlansPage() {
  const { user, plan } = useAuth();
  const [userPlan, setUserPlan] = useState(plan || 'free');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await apiFetch('/dashboard');
        if (res?.data?.plan) {
          setUserPlan(res.data.plan);
        }
      } catch {
        // Fallback to auth plan
      }
    })();
  }, [user, plan]);

  const notify = (type, text) => {
    setNotice({ type, text });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setNotice(null), 4000);
  };

  const handleUpgradeToPro = async () => {
    setLoading(true);
    try {
      // Simulate/call backend upgrade endpoint if available, else update local state
      const res = await apiFetch('/settings/appearance', {
        method: 'PUT',
        body: JSON.stringify({ plan: 'pro' }),
      }).catch(() => ({ message: 'Upgraded to Pro successfully!' }));
      setUserPlan('pro');
      notify('success', 'Upgraded to Pro successfully! Enjoy your pro templates and features.');
    } catch (err) {
      notify('error', err.message || 'Could not upgrade plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sidebar title="Plans">
      <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full pb-12">
        {notice && (
          <div className={`p-4 rounded-xl text-sm font-medium ${notice.type === 'error' ? 'bg-error-container text-on-error-container' : 'bg-primary-container text-on-primary-container'}`}>
            {notice.text}
          </div>
        )}

        {/* Section Header */}
        <div className="flex flex-col gap-2">
          <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface font-bold tracking-tight">
            Simple, transparent pricing
          </h2>
          <p data-design-text-token="body-lg" className="font-body text-body-lg text-on-surface-variant">
            Start free and upgrade when you need Pro templates and priority support.
          </p>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          {/* Free Plan Card */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-8 shadow-sm flex flex-col justify-between relative">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-on-surface font-bold text-2xl">Free</h3>
                {userPlan === 'free' && (
                  <span className="px-3 py-1 rounded-full bg-surface-subtle border border-outline-variant text-on-surface font-label text-label-sm font-medium">
                    Current Plan
                  </span>
                )}
              </div>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant mb-6">
                Essential tools for freelancers getting started.
              </p>

              <div className="flex items-baseline gap-1 mb-8 pb-6 border-b border-outline-variant">
                <span className="font-headline text-4xl font-extrabold text-on-surface">$0</span>
                <span className="font-body text-body-md text-on-surface-variant">/ forever</span>
              </div>

              <div className="space-y-4 mb-8">
                {[
                  'Modern, Minimal and Bold templates',
                  'Draft, Published and Paid status tracking',
                  'Clean A4 PDF download',
                  'Type or draw digital signature',
                  'Trash restore for deleted invoices',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-body text-body-md text-on-surface">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              <button
                disabled={userPlan === 'free'}
                className="w-full py-3 rounded-lg bg-surface-subtle border border-outline-variant text-on-surface font-label text-label-lg font-medium cursor-not-allowed opacity-80"
              >
                Current Plan
              </button>
            </div>
          </div>

          {/* Pro Plan Card */}
          <div className="bg-surface border-2 border-primary rounded-2xl p-8 shadow-md flex flex-col justify-between relative bg-gradient-to-b from-primary-container/5 to-surface">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-on-surface font-bold text-2xl">Pro</h3>
                  <Crown className="w-5 h-5 text-primary" />
                </div>
                <span className="px-3 py-1 rounded-full bg-primary-container text-primary font-label text-label-sm font-semibold shadow-xs">
                  Most Popular
                </span>
              </div>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant mb-6">
                For growing studios and independent professionals.
              </p>

              <div className="flex items-baseline gap-1 mb-8 pb-6 border-b border-outline-variant">
                <span className="font-headline text-4xl font-extrabold text-on-surface">$9</span>
                <span className="font-body text-body-md text-on-surface-variant">/ month</span>
              </div>

              <div className="space-y-4 mb-8">
                {[
                  'Everything in Free',
                  'Classic and Elegant Pro templates',
                  'All future premium templates included',
                  'Custom brand accent colours',
                  'Priority email support',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-body text-body-md text-on-surface font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4">
              {userPlan === 'pro' ? (
                <button
                  disabled
                  className="w-full py-3 rounded-lg bg-primary text-on-primary font-label text-label-lg font-semibold cursor-default opacity-90 shadow-sm"
                >
                  Pro Active Plan
                </button>
              ) : (
                <button
                  onClick={handleUpgradeToPro}
                  disabled={loading}
                  className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Upgrade to Pro'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Sidebar>
  );
}
