'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { FileText, DollarSign, Clock, Eye } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({
    totalInvoices: 0,
    thisMonthTotal: 'USD 0.00',
    pendingAmount: 'USD 0.00',
    recentInvoices: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await apiFetch('/dashboard');
        if (res.data) setData(res.data);
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Published':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-published-bg text-status-published-text">
            <span className="w-1.5 h-1.5 rounded-full bg-status-published-text"></span>
            <span data-design-text-token="label-sm" className="font-label text-label-sm">Published</span>
          </span>
        );
      case 'Paid':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-paid-bg text-status-paid-text">
            <span className="w-1.5 h-1.5 rounded-full bg-status-paid-text"></span>
            <span data-design-text-token="label-sm" className="font-label text-label-sm">Paid</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-draft-bg text-status-draft-text">
            <span className="w-1.5 h-1.5 rounded-full bg-status-draft-text"></span>
            <span data-design-text-token="label-sm" className="font-label text-label-sm">Draft</span>
          </span>
        );
    }
  };

  return (
    <Sidebar title="Dashboard">
      {/* Welcome Heading */}
      <section className="flex flex-col gap-1">
        <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface">
          Welcome back, {user?.fullName || 'Muhammad Hassaan Raza'}
        </h2>
        <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">
          Freelance Web Developer • Lahore, Pakistan
        </p>
      </section>

      {/* Three Stat Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-3">
          <header className="flex items-center justify-between">
            <h3 data-design-text-token="label-md" className="font-label text-label-md text-on-surface-variant">Total Invoices</h3>
            <span className="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
              <FileText className="w-5 h-5 shrink-0" aria-hidden="true" />
            </span>
          </header>
          <div>
            <p data-design-text-token="display-lg" className="font-display text-display-lg text-on-surface tabular-nums">{data.totalInvoices ?? 3}</p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-3">
          <header className="flex items-center justify-between">
            <h3 data-design-text-token="label-md" className="font-label text-label-md text-on-surface-variant">This Month</h3>
            <span className="w-9 h-9 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center">
              <DollarSign className="w-5 h-5 shrink-0" aria-hidden="true" />
            </span>
          </header>
          <div>
            <p data-design-text-token="display-lg" className="font-display text-display-lg text-on-surface tabular-nums">{typeof data.thisMonthTotal === 'number' ? `USD ${data.thisMonthTotal.toFixed(2)}` : (data.thisMonthTotal || 'USD 4,069.50')}</p>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-3">
          <header className="flex items-center justify-between">
            <h3 data-design-text-token="label-md" className="font-label text-label-md text-on-surface-variant">Pending Amount</h3>
            <span className="w-9 h-9 rounded-md bg-status-published-bg text-status-published-text flex items-center justify-center">
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
            </span>
          </header>
          <div>
            <p data-design-text-token="display-lg" className="font-display text-display-lg text-on-surface tabular-nums">{typeof data.pendingAmount === 'number' ? `USD ${data.pendingAmount.toFixed(2)}` : (data.pendingAmount || 'USD 2,719.50')}</p>
          </div>
        </article>
      </section>

      {/* Recent Invoices Table */}
      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface">Recent Invoices</h3>
          <Link href="/invoices" data-design-text-token="label-lg" className="font-label text-label-lg text-primary hover:text-primary-hover">View all</Link>
        </div>

        <div className="bg-surface border border-outline-variant rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-outline-variant">
                <th scope="col" className="px-6 py-3.5">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Invoice Number</span>
                </th>
                <th scope="col" className="px-6 py-3.5">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Client</span>
                </th>
                <th scope="col" className="px-6 py-3.5">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Amount</span>
                </th>
                <th scope="col" className="px-6 py-3.5">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</span>
                </th>
                <th scope="col" className="px-6 py-3.5 text-right">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Action</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">Loading real database data...</td>
                </tr>
              ) : data.recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">No invoices found in database</td>
                </tr>
              ) : (
                data.recentInvoices.map((inv) => (
                  <tr key={inv._id || inv.number} className="hover:bg-surface-subtle transition-colors duration-state-change">
                    <td className="px-6 py-4">
                      <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-surface tabular-nums">{inv.number}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span data-design-text-token="body-md" className="font-body text-body-md text-on-surface">{inv.clientName || 'Client'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-surface tabular-nums">USD {Number(inv.total || 0).toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(inv.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link href={`/invoices/${inv._id}`} aria-label={`Actions for ${inv.number}`} className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-muted hover:text-on-surface transition-colors duration-state-change">
                        <Eye className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </Sidebar>
  );
}
