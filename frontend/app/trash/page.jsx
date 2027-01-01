'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import Sidebar from '@/components/Sidebar';
import { Info, FileText, RotateCcw, Trash2, Check, Plus } from 'lucide-react';

export default function Trash() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        const result = await apiFetch('/trash');
        setInvoices(result.data || []);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [user]);

  const restore = async (id) => {
    try {
      const result = await apiFetch(`/trash/${id}/restore`, {
        method: 'POST',
      });
      setInvoices(result.data || invoices.filter(inv => inv._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const permanentDelete = async (id) => {
    if (!confirm('Are you sure you want to permanently delete this invoice?')) return;
    try {
      await apiFetch(`/trash/${id}`, {
        method: 'DELETE',
      });
      setInvoices(prev => prev.filter(inv => inv._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <Sidebar title="Trash">
      <div className="flex flex-col gap-6">
        {error && <div className="p-3 rounded-md bg-error-container text-on-error-container text-sm">{error}</div>}

        {/* Info Banner */}
        <div className="bg-primary-container/40 border border-primary/20 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
              <Info className="w-4 h-4" />
            </div>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface">
              Deleted invoices can be restored to your active list at any time before you delete them permanently.
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-full bg-primary-container text-primary font-label text-label-sm shrink-0">
            {invoices.length} {invoices.length === 1 ? 'item' : 'items'} in Trash
          </div>
        </div>

        {/* Main Card Container */}
        <div className="bg-surface border border-outline-variant rounded-xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-outline-variant">
            <h2 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-1">Deleted Invoices</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Restore an invoice to move it back to your Invoices list, or remove it permanently.</p>
          </div>

          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20 px-6">
              {/* Decorative Empty Icon */}
              <div className="relative mb-10">
                <div className="w-24 h-24 rounded-full bg-primary-container/30 flex items-center justify-center animate-surface-enter">
                  <div className="w-16 h-16 rounded-full bg-primary-container/50 flex items-center justify-center">
                    <Trash2 className="w-8 h-8 text-primary" strokeWidth={1.5} />
                  </div>
                </div>
                <div className="absolute -top-1 -right-1 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center border-4 border-surface shadow-sm scale-90">
                  <Check className="w-4 h-4" strokeWidth={3} />
                </div>
              </div>

              <div className="max-w-md flex flex-col gap-3 mb-10">
                <h3 data-design-text-token="display-lg" className="font-display text-3xl font-bold text-on-surface">Trash is empty</h3>
                <p data-design-text-token="body-lg" className="font-body text-body-lg text-on-surface-variant leading-relaxed">
                  Deleted invoices will appear here. You can restore them or delete them permanently.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
                <button
                  onClick={() => window.location.href = '/invoices'}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-all shadow-sm cursor-pointer"
                >
                  <FileText className="w-5 h-5" />
                  <span>View Invoices</span>
                </button>
                <button
                  onClick={() => window.location.href = '/create-invoice'}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-all cursor-pointer shadow-xs"
                >
                  <Plus className="w-5 h-5" />
                  <span>Create Invoice</span>
                </button>
              </div>

              <div className="w-full max-w-lg h-px bg-outline-variant/60 relative">
                <div className="absolute inset-0 flex items-center justify-center -top-3">
                  <div className="bg-surface px-4 py-1 flex items-center gap-2 text-on-surface-variant">
                    <div className="w-5 h-5 rounded-full border border-primary/40 flex items-center justify-center">
                      <Check className="w-3 h-3 text-primary" strokeWidth={3} />
                    </div>
                    <span className="font-body text-sm font-medium">Nothing is waiting to be restored right now.</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant">
              {invoices.map(inv => (
                <div key={inv._id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-surface-subtle transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-surface-subtle border border-outline-variant text-on-surface-variant flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-surface font-bold">{inv.number}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-surface-subtle border border-outline-variant font-label text-[11px] text-on-surface-variant">
                          Deleted {inv.updatedAt ? new Date(inv.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'recently'}
                        </span>
                      </div>
                      <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">
                        {inv.clientName || 'Client'} • <span className="font-semibold text-on-surface">{inv.currency || 'USD'} {Number(inv.total || 0).toFixed(2)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => restore(inv._id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md transition-colors shadow-sm cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 shrink-0 text-on-surface-variant" />
                      <span>Restore</span>
                    </button>
                    <button
                      onClick={() => permanentDelete(inv._id)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-error/30 text-error hover:bg-error-container font-label text-label-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Delete Permanently</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Sidebar>
  );
}
