'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';
import { useRouter } from 'next/navigation';
import { Bolt, LayoutTemplate, ListChecks, PenLine, Download, RotateCcw, Eye, EyeOff, FileText } from 'lucide-react';

export default function Signup() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, confirmPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Registration failed');
        return;
      }

      await login(data.data.token, data.data);
      router.push('/dashboard');
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-on-background font-body antialiased">
      {/* Left Column (~65%): Same Split Visual as Login */}
      <section className="relative overflow-hidden lg:col-span-7 xl:col-span-8 bg-background p-12 xl:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-outline-variant">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 opacity-60" aria-hidden="true">
          <svg viewBox="0 0 900 320" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <circle cx="140" cy="110" r="88" fill="var(--primary-container)" fillOpacity="0.3"></circle>
            <circle cx="720" cy="95" r="110" fill="var(--primary-container)" fillOpacity="0.25"></circle>
            <path d="M0 245 C 165 170, 320 275, 495 215 C 655 160, 775 245, 900 185 L 900 320 L 0 320 Z" fill="var(--primary-container)" fillOpacity="0.4"></path>
            <path d="M0 268 C 190 210, 370 295, 575 235 C 710 195, 815 255, 900 220" stroke="var(--primary)" strokeOpacity="0.2" strokeWidth="2" strokeDasharray="5 7" strokeLinecap="round"></path>
            <circle cx="156" cy="216" r="22" fill="var(--primary-container)" fillOpacity="0.8"></circle>
            <circle cx="156" cy="216" r="8" fill="var(--primary)" fillOpacity="0.4"></circle>
            <circle cx="445" cy="228" r="14" fill="var(--primary-container)" fillOpacity="0.6"></circle>
            <circle cx="690" cy="192" r="28" fill="var(--primary-container)" fillOpacity="0.5"></circle>
            <circle cx="690" cy="192" r="10" fill="var(--primary)" fillOpacity="0.3"></circle>
            <circle cx="822" cy="238" r="12" fill="var(--primary)" fillOpacity="0.15"></circle>
          </svg>
        </div>

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-primary text-on-primary flex items-center justify-center shadow-sm">
            <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
          </div>
          <span data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface tracking-tight">Invoza</span>
        </div>

        <div className="relative z-10 max-w-2xl my-auto py-10 flex flex-col gap-10">
          <div className="flex flex-col gap-3">
            <h1 data-design-text-token="display-lg" className="font-display text-display-lg text-on-surface text-balance">
              Invoices that look as professional as your work.
            </h1>
            <p data-design-text-token="body-lg" className="font-body text-body-lg text-on-surface-variant">
              Create. Send. Get Paid.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-7">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <Bolt className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 data-design-text-token="title-md" className="font-title text-title-md text-on-surface">Create in minutes</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Build a professional invoice fast.</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <LayoutTemplate className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 data-design-text-token="title-md" className="font-title text-title-md text-on-surface">Beautiful templates</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Modern, Minimal and Bold designs.</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <ListChecks className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 data-design-text-token="title-md" className="font-title text-title-md text-on-surface">Track every status</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Draft, Published and Paid in one place.</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <PenLine className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 data-design-text-token="title-md" className="font-title text-title-md text-on-surface">Add your signature</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Type it or draw it, your choice.</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 data-design-text-token="title-md" className="font-title text-title-md text-on-surface">Download clean PDF</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Send a polished file to your client.</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
                <RotateCcw className="w-5 h-5 shrink-0" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <h2 data-design-text-token="title-md" className="font-title text-title-md text-on-surface">Restore from Trash</h2>
                <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Deleted an invoice? Bring it back.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 h-8" aria-hidden="true"></div>
      </section>

      {/* Right Column (~35%): Sign-Up Card */}
      <main className="lg:col-span-5 xl:col-span-4 bg-surface p-10 xl:p-14 flex items-center justify-center">
        <div className="w-full max-w-sm flex flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface">Create your account</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Send your first professional invoice today.</p>
          </div>

          {error && <div className="p-3 rounded-md bg-error-container text-on-error-container text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 w-full">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Full Name</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder="Enter your full name"
                className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <label className="flex flex-col gap-1.5 w-full">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change"
              />
            </label>

            <label className="flex flex-col gap-1.5 w-full">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Password</span>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5 shrink-0" aria-hidden="true" /> : <Eye className="w-5 h-5 shrink-0" aria-hidden="true" />}
                </button>
              </div>
            </label>

            <label className="flex flex-col gap-1.5 w-full">
              <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Confirm Password</span>
              <div className="relative flex items-center">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-md bg-surface border border-outline-variant text-body-md text-on-surface focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors duration-state-change"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label="Toggle confirm password visibility"
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer"
                >
                  {showConfirm ? <EyeOff className="w-5 h-5 shrink-0" aria-hidden="true" /> : <Eye className="w-5 h-5 shrink-0" aria-hidden="true" />}
                </button>
              </div>
            </label>

            <label className="inline-flex items-start gap-2.5 pt-1 cursor-pointer">
              <input type="checkbox" defaultChecked className="mt-0.5 w-4 h-4 rounded-sm border-outline-variant text-primary focus:ring-primary" />
              <span data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">
                I agree to the <a href="#" className="text-primary font-medium hover:underline">Terms of Service</a> and <a href="#" className="text-primary font-medium hover:underline">Privacy Policy</a>
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center px-5 py-3 rounded-md bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-colors duration-state-change shadow-sm cursor-pointer mt-1 disabled:opacity-50"
            >
              <span data-design-text-token="label-lg" className="font-label text-label-lg">{loading ? 'Creating account...' : 'Create Account'}</span>
            </button>
          </form>

          <p className="text-center text-body-md text-on-surface-variant">
            <span data-design-text-token="body-md">Already have an account?</span>
            <Link href="/login" data-design-text-token="label-lg" className="font-label text-label-lg text-primary hover:text-primary-hover ml-1">Log in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
