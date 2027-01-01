'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import { useTheme } from '@/components/ThemeProvider';
import { Eye, EyeOff, Check, Shield, Lock, User, Building, Info } from 'lucide-react';

const EMPTY_BUSINESS = {
  businessName: 'Invoza',
  businessEmail: '',
  address: '',
  city: 'Lahore',
  country: 'Pakistan',
  defaultCurrency: 'USD',
  defaultTaxRate: 5,
};

function SettingsContent() {
  const { user } = useAuth();
  const { setTheme, theme } = useTheme();
  const searchParams = useSearchParams();

  const [tab, setTab] = useState('profile');
  const [notice, setNotice] = useState(null);
  const [saving, setSaving] = useState(false);

  const [profile, setProfile] = useState({ fullName: '', email: '', phone: '', jobTitle: '' });
  const [business, setBusiness] = useState(EMPTY_BUSINESS);
  const [security, setSecurity] = useState({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [appearance, setAppearance] = useState({ theme: 'light' });

  // Sync tab with URL search params (e.g. ?tab=profile)
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && ['profile', 'business', 'security', 'appearance'].includes(t)) {
      setTab(t);
    }
  }, [searchParams]);

  const notify = (type, text) => {
    setNotice({ type, text });
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setNotice(null), 4000);
  };

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch('/settings');
        if (cancelled || !res.data) return;
        const p = res.data.profile || {};
        setProfile({
          fullName: p.fullName ?? user.fullName ?? '',
          email: p.email ?? user.email ?? '',
          phone: p.phone ?? '',
          jobTitle: p.jobTitle ?? '',
        });
        const b = res.data.business || {};
        setBusiness({
          businessName: b.businessName || 'Invoza',
          businessEmail: b.businessEmail ?? '',
          address: b.address ?? '',
          city: b.city || 'Lahore',
          country: b.country || 'Pakistan',
          defaultCurrency: b.defaultCurrency || 'USD',
          defaultTaxRate: typeof b.defaultTaxRate === 'number' ? b.defaultTaxRate : 5,
        });
        const a = res.data.appearance || {};
        setAppearance({ theme: a.theme || 'light' });
      } catch {
        setProfile({ fullName: user.fullName || '', email: user.email || '', phone: '', jobTitle: '' });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const initials = (profile.fullName || user?.fullName || 'MH')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const saveProfile = async () => {
    if (!profile.fullName.trim()) return notify('error', 'Full name is required');
    if (!profile.email.trim()) return notify('error', 'Email is required');
    setSaving(true);
    try {
      const res = await apiFetch('/settings/profile', {
        method: 'PUT',
        body: JSON.stringify(profile),
      });
      notify('success', res.message || 'Profile saved successfully');
    } catch (err) {
      notify('error', err.message || 'Could not save profile');
    } finally {
      setSaving(false);
    }
  };

  const saveBusiness = async () => {
    setSaving(true);
    try {
      const res = await apiFetch('/settings/business', {
        method: 'PUT',
        body: JSON.stringify(business),
      });
      notify('success', res.message || 'Business settings saved successfully');
    } catch (err) {
      notify('error', err.message || 'Could not save business settings');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!security.currentPassword || !security.newPassword || !security.confirmNewPassword)
      return notify('error', 'All three password fields are required');
    if (security.newPassword.length < 8)
      return notify('error', 'New password must be at least 8 characters');
    if (security.newPassword !== security.confirmNewPassword)
      return notify('error', 'New password and confirm password do not match');
    setSaving(true);
    try {
      const res = await apiFetch('/settings/security', {
        method: 'PUT',
        body: JSON.stringify(security),
      });
      setSecurity({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      notify('success', res.message || 'Password changed successfully');
    } catch (err) {
      notify('error', err.message || 'Could not change password');
    } finally {
      setSaving(false);
    }
  };

  const applyAppearance = async (th) => {
    setTheme(th);
    setSaving(true);
    try {
      const res = await apiFetch('/settings/appearance', {
        method: 'PUT',
        body: JSON.stringify({ theme: th }),
      });
      notify('success', res.message || 'Appearance saved successfully');
    } catch (err) {
      notify('error', err.message || 'Could not save appearance');
    } finally {
      setSaving(false);
    }
  };

  const pickTheme = (th) => {
    setAppearance({ theme: th });
    applyAppearance(th);
  };

  const resetAppearance = () => {
    setAppearance({ theme: 'light' });
    applyAppearance('light');
    notify('success', 'Reset to defaults: Light theme');
  };

  return (
    <Sidebar title="Settings">
      <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
        {/* Notice alert */}
        {notice && (
          <div className={`p-4 rounded-xl text-sm font-medium ${notice.type === 'error' ? 'bg-error-container text-on-error-container' : 'bg-primary-container text-on-primary-container'}`}>
            {notice.text}
          </div>
        )}

        {/* Tabs Header */}
        <div className="flex border-b border-outline-variant gap-8">
          {[
            { key: 'profile', label: 'Profile' },
            { key: 'business', label: 'Business' },
            { key: 'security', label: 'Security' },
            { key: 'appearance', label: 'Appearance' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setTab(item.key)}
              className={`pb-3 font-label text-label-lg transition-colors cursor-pointer border-b-2 -mb-px ${
                tab === item.key
                  ? 'border-primary text-primary font-semibold'
                  : 'border-transparent text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === 'profile' && (
          <div className="bg-surface border border-outline-variant rounded-2xl p-8 shadow-sm flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-outline-variant">
              <div>
                <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-1">Profile Information</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Manage your personal details, contact number, and role displayed on your account.</p>
              </div>
              <div className="bg-surface-subtle border border-outline-variant rounded-xl p-4 flex items-center gap-4 w-full sm:w-auto">
                <div className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center font-label text-label-lg font-bold shrink-0">
                  {initials}
                </div>
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-on-surface font-semibold truncate">{profile.fullName || user?.fullName || 'Muhammad Hassaan Raza'}</p>
                  <p className="font-body text-body-sm text-on-surface-variant truncate">{profile.jobTitle || 'Freelance Web Developer'} • Lahore, Pakistan</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Full Name</span>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => setProfile(p => ({ ...p, fullName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Email</span>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) => setProfile(p => ({ ...p, email: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Phone</span>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) => setProfile(p => ({ ...p, phone: e.target.value }))}
                  placeholder="+92 300 4128950"
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Job Title</span>
                <input
                  type="text"
                  value={profile.jobTitle}
                  onChange={(e) => setProfile(p => ({ ...p, jobTitle: e.target.value }))}
                  placeholder="Freelance Web Developer"
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-outline-variant">
              <span className="font-body text-body-sm text-on-surface-variant">Changes apply immediately across your account.</span>
              <button
                onClick={saveProfile}
                disabled={saving}
                className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        )}

        {tab === 'business' && (
          <div className="bg-surface border border-outline-variant rounded-2xl p-8 shadow-sm flex flex-col gap-8">
            <div className="pb-6 border-b border-outline-variant">
              <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-1">Business Details</h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Used as default sender information, billing address, currency, and tax rules on new invoices.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Business Name</span>
                <input
                  type="text"
                  value={business.businessName}
                  onChange={(e) => setBusiness(b => ({ ...b, businessName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Business Email</span>
                <input
                  type="email"
                  value={business.businessEmail}
                  onChange={(e) => setBusiness(b => ({ ...b, businessEmail: e.target.value }))}
                  placeholder="billing@invoza.app"
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <div className="sm:col-span-2">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Address</span>
                  <input
                    type="text"
                    value={business.address}
                    onChange={(e) => setBusiness(b => ({ ...b, address: e.target.value }))}
                    placeholder="Lahore, Pakistan"
                    className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">City</span>
                <input
                  type="text"
                  value={business.city}
                  onChange={(e) => setBusiness(b => ({ ...b, city: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Country</span>
                <input
                  type="text"
                  value={business.country}
                  onChange={(e) => setBusiness(b => ({ ...b, country: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Default Currency</span>
                <select
                  value={business.defaultCurrency}
                  onChange={(e) => setBusiness(b => ({ ...b, defaultCurrency: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="CAD">CAD</option>
                  <option value="AUD">AUD</option>
                  <option value="PKR">PKR</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Default Tax Rate (%)</span>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={business.defaultTaxRate}
                  onChange={(e) => setBusiness(b => ({ ...b, defaultTaxRate: Number(e.target.value) }))}
                  className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                />
              </label>
            </div>

            <div className="flex items-center justify-between pt-6 border-t border-outline-variant">
              <span className="font-body text-body-sm text-on-surface-variant">New invoices will pre-fill with these defaults.</span>
              <button
                onClick={saveBusiness}
                disabled={saving}
                className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Business Settings'}
              </button>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-surface border border-outline-variant rounded-2xl p-8 shadow-sm flex flex-col gap-6">
              <div className="pb-4 border-b border-outline-variant">
                <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-1">Change Password</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Keep your account secure with a strong, unique password.</p>
              </div>

              <div className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Current Password</span>
                  <div className="relative flex items-center">
                    <input
                      type={show.current ? 'text' : 'password'}
                      value={security.currentPassword}
                      onChange={(e) => setSecurity(s => ({ ...s, currentPassword: e.target.value }))}
                      autoComplete="current-password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(s => ({ ...s, current: !s.current }))}
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      {show.current ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">New Password</span>
                  <div className="relative flex items-center">
                    <input
                      type={show.next ? 'text' : 'password'}
                      value={security.newPassword}
                      onChange={(e) => setSecurity(s => ({ ...s, newPassword: e.target.value }))}
                      autoComplete="new-password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(s => ({ ...s, next: !s.next }))}
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      {show.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <span className="font-body text-body-xs text-on-surface-variant">Use at least 8 characters with a mix of letters, numbers, and symbols.</span>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Confirm New Password</span>
                  <div className="relative flex items-center">
                    <input
                      type={show.confirm ? 'text' : 'password'}
                      value={security.confirmNewPassword}
                      onChange={(e) => setSecurity(s => ({ ...s, confirmNewPassword: e.target.value }))}
                      autoComplete="new-password"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShow(s => ({ ...s, confirm: !s.confirm }))}
                      className="absolute right-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      {show.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </label>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-outline-variant">
                <span className="font-body text-body-sm text-on-surface-variant">You will stay signed in on this device.</span>
                <button
                  onClick={changePassword}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Updating...' : 'Change Password'}
                </button>
              </div>
            </div>

            {/* Password Tips Card */}
            <div className="lg:col-span-5 bg-surface border border-outline-variant rounded-2xl p-8 shadow-sm flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-title text-title-lg text-on-surface font-bold">Password tips</h3>
                  <p className="font-body text-body-sm text-on-surface-variant">Follow these practices to keep your invoices and client records safe.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-label text-label-md text-on-surface font-semibold">Use at least 8 characters</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Longer passwords or passphrases are much harder to guess.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-label text-label-md text-on-surface font-semibold">Mix letters, numbers & symbols</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Combine uppercase, lowercase, digits, and special characters.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0 mt-0.5">
                    <Lock className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-label text-label-md text-on-surface font-semibold">Avoid reusing passwords</p>
                    <p className="font-body text-body-sm text-on-surface-variant">Keep a unique password dedicated to your Invoza account.</p>
                  </div>
                </div>
              </div>

              <div className="mt-auto bg-surface-subtle border border-outline-variant rounded-xl p-4 flex items-center gap-3">
                <Info className="w-5 h-5 text-primary shrink-0" />
                <p className="font-body text-body-xs text-on-surface-variant">Your password is encrypted and never stored in plain text.</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'appearance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-surface border border-outline-variant rounded-2xl p-8 shadow-sm flex flex-col gap-8">
              <div>
                <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-1">Theme</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant mb-4">Select how Invoza looks on your device.</p>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { key: 'light', label: 'Light' },
                    { key: 'dark', label: 'Dark' },
                    { key: 'system', label: 'System' },
                  ].map((t) => (
                    <button
                      key={t.key}
                      onClick={() => pickTheme(t.key)}
                      className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between h-28 ${
                        appearance.theme === t.key
                          ? 'border-primary bg-primary-container/20 ring-2 ring-primary-container'
                          : 'border-outline-variant hover:border-primary/50'
                      }`}
                    >
                      <span className="font-label text-label-md text-on-surface font-semibold">{t.label}</span>
                      <div className="w-full h-8 bg-surface border border-outline-variant rounded flex items-center justify-end px-2">
                        {appearance.theme === t.key && <div className="w-3 h-3 rounded-full bg-primary"></div>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-6 border-t border-outline-variant">
                <button
                  onClick={resetAppearance}
                  className="px-5 py-2.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer"
                >
                  Reset to Defaults
                </button>
                <button
                  onClick={() => applyAppearance(appearance.theme)}
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Appearance'}
                </button>
              </div>
            </div>

            {/* Live Preview Card */}
            <div className="lg:col-span-5 self-start">
              <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-6">
                <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
                  <div>
                    <h3 className="font-title text-title-lg text-on-surface font-bold">Live Preview</h3>
                    <p className="font-body text-body-xs text-on-surface-variant capitalize">{appearance.theme} theme</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-primary-container text-primary font-label text-label-sm font-medium">Active</span>
                </div>

                <div className="bg-surface-subtle border border-outline-variant rounded-xl p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-primary-container text-primary font-label text-label-sm">Dashboard</span>
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                  </div>

                  <div className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-3 shadow-sm">
                    <p className="font-title text-title-md text-on-surface font-semibold">Sample Card Surface</p>
                    <p className="font-body text-body-xs text-on-surface-variant">Clean cards sit on a warm neutral canvas with primary actions.</p>
                    <div className="space-y-1.5">
                      <label className="font-label text-label-xs text-on-surface-variant">Focused Input</label>
                      <div className="px-3 py-2 rounded-md border border-primary bg-surface font-body text-body-sm text-on-surface ring-2 ring-primary-container">
                        Invoza Workspace
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button className="flex-1 py-2 rounded-md bg-primary text-on-primary font-label text-label-sm shadow-sm">Primary</button>
                      <button className="flex-1 py-2 rounded-md border border-outline-variant text-on-surface font-label text-label-sm">Secondary</button>
                    </div>
                  </div>
                </div>

                <p className="font-body text-body-xs text-on-surface-variant text-center">Preview updates automatically when you switch theme.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Sidebar>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<Sidebar title="Settings"><div className="p-8">Loading settings...</div></Sidebar>}>
      <SettingsContent />
    </Suspense>
  );
}
