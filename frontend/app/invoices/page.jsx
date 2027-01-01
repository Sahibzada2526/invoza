'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import Link from 'next/link';
import { Plus, Search, Eye, Download, ArrowRightLeft, Trash2 } from 'lucide-react';

export default function Invoices() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        let url = '/invoices';
        if (statusFilter) {
          url += `?status=${statusFilter}`;
        }
        const result = await apiFetch(url);
        setInvoices(result.data || []);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [user, statusFilter]);

  const changeStatus = async (id, newStatus) => {
    try {
      const result = await apiFetch(`/invoices/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setInvoices(prev => prev.map(inv => inv._id === (result.data?._id || id) ? (result.data || { ...inv, status: newStatus }) : inv));
    } catch (err) {
      alert(err.message);
    }
  };

  const moveToTrash = async (id) => {
    try {
      await apiFetch(`/invoices/${id}/trash`, {
        method: 'POST',
      });
      setInvoices(prev => prev.filter(inv => inv._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredInvoices = invoices.filter(inv => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      (inv.number && inv.number.toLowerCase().includes(q)) ||
      (inv.clientName && inv.clientName.toLowerCase().includes(q))
    );
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Published':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-published-bg text-status-published-text">
            <span className="w-1.5 h-1.5 rounded-full bg-status-published-text"></span>
            <span className="font-label text-label-sm">Published</span>
          </span>
        );
      case 'Paid':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-paid-bg text-status-paid-text">
            <span className="w-1.5 h-1.5 rounded-full bg-status-paid-text"></span>
            <span className="font-label text-label-sm">Paid</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-draft-bg text-status-draft-text">
            <span className="w-1.5 h-1.5 rounded-full bg-status-draft-text"></span>
            <span className="font-label text-label-sm">Draft</span>
          </span>
        );
    }
  };

  return (
    <Sidebar title="Invoices" actionButton={
      <Link
        href="/create-invoice"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer"
      >
        <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>Create Invoice</span>
      </Link>
    }>
      <div className="flex flex-col gap-6">
        {error && <div className="p-3 rounded-md bg-error-container text-on-error-container text-sm">{error}</div>}

        {/* Filter Tabs & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          {/* Status Filter Pills */}
          <div className="inline-flex items-center bg-surface border border-outline-variant rounded-lg p-1 gap-1">
            {['All', 'Draft', 'Published', 'Paid'].map((tab) => {
              const active = (tab === 'All' && !statusFilter) || statusFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab === 'All' ? '' : tab)}
                  className={`px-4 py-1.5 rounded-md font-label text-label-md transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-subtle'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search invoices or clients..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface border border-outline-variant text-body-md text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-surface border border-outline-variant rounded-lg shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-outline-variant">
                <th className="px-6 py-3.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Invoice Number</span>
                </th>
                <th className="px-6 py-3.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Client</span>
                </th>
                <th className="px-6 py-3.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Issue Date</span>
                </th>
                <th className="px-6 py-3.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Due Date</span>
                </th>
                <th className="px-6 py-3.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Amount</span>
                </th>
                <th className="px-6 py-3.5">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Status</span>
                </th>
                <th className="px-6 py-3.5 text-right">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-on-surface-variant font-body text-body-md">
                    No invoices found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map(inv => (
                  <tr key={inv._id} className="hover:bg-surface-subtle transition-colors duration-state-change">
                    <td className="px-6 py-4">
                      <Link href={`/invoices/${inv._id}`} className="font-label text-label-lg text-primary hover:underline">
                        {inv.number}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-body text-body-md text-on-surface">{inv.clientName}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-body text-body-md text-on-surface-variant">
                        {inv.date ? new Date(inv.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-body text-body-md text-on-surface-variant">
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-label text-label-lg text-on-surface tabular-nums">
                        {inv.currency || 'USD'} {Number(inv.total || 0).toFixed(2)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(inv.status)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/invoices/${inv._id}`}
                          title="View"
                          className="p-2 rounded-md text-on-surface-variant hover:bg-surface-muted hover:text-on-surface transition-colors"
                        >
                          <Eye className="w-4 h-4 shrink-0" />
                        </Link>
                        <Link
                          href={`/invoices/${inv._id}`}
                          title="Download PDF"
                          className="p-2 rounded-md text-on-surface-variant hover:bg-surface-muted hover:text-on-surface transition-colors"
                        >
                          <Download className="w-4 h-4 shrink-0" />
                        </Link>
                        <button
                          onClick={() => {
                            const nextStatus = inv.status === 'Draft' ? 'Published' : inv.status === 'Published' ? 'Paid' : 'Draft';
                            changeStatus(inv._id, nextStatus);
                          }}
                          title="Toggle Status"
                          className="p-2 rounded-md text-on-surface-variant hover:bg-surface-muted hover:text-on-surface transition-colors cursor-pointer"
                        >
                          <ArrowRightLeft className="w-4 h-4 shrink-0" />
                        </button>
                        <button
                          onClick={() => moveToTrash(inv._id)}
                          title="Move to Trash"
                          className="p-2 rounded-md text-on-surface-variant hover:bg-error-container hover:text-error transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 shrink-0" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Sidebar>
  );
}
