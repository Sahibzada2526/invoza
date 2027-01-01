'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import Sidebar from '@/components/Sidebar';

export default function InvoiceDetail({ params }) {
  const { user } = useAuth();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  const loadInvoice = async () => {
    try {
      const res = await apiFetch(`/invoices/${params.id}`);
      if (!res.data) {
        setError('Invoice not found');
        return;
      }
      setInvoice(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load invoice');
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = async () => {
    try {
      const element = document.getElementById('invoice-content');
      if (!element) {
        setError('Invoice content not found');
        return;
      }
      const canvas = await html2canvas(element, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('portrait', 'pt', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`invoice-${invoice?.number || 'no-number'}.pdf`);
      alert('PDF downloaded successfully!');
    } catch (err) {
      setError('Failed to generate PDF: ' + err.message);
    }
  };

  useEffect(() => {
    loadInvoice();
  }, [params.id, loadInvoice]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading invoice...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <Sidebar title="Invoice Detail">
        <div className="pt-8">
          <h1 className="text-3xl font-bold text-[var(--fg)] mb-6">Invoice Detail</h1>
          <Link href="/invoices" className="text-accent hover:underline mb-4">← Back to Invoices</Link>
          <button
            onClick={downloadPDF}
            className="mt-4 w-full rounded-md bg-accent text-white py-2 px-4 font-medium hover:bg-accent-hover transition cursor-pointer"
          >
            Download PDF
          </button>
        </div>
      </Sidebar>
      <div className="min-h-screen flex-1 flex items-start p-8">
        <div className="flex-1 max-w-3xl">
          <div id="invoice-content" className="bg-[var(--bg)] dark:bg-gray-800 rounded-xl shadow-md p-8 border border-[var(--border)]">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h2 className="text-2xl font-bold text-[var(--fg)] mb-3">Invoice #{invoice.number}</h2>
                <p className="text-[var(--muted)]">Date: {new Date(invoice.date).toLocaleDateString()}</p>
                <p className="text-[var(--muted)]">Due: {new Date(invoice.dueDate).toLocaleDateString()}</p>
                <p className="text-[var(--muted)]">Status: {invoice.status}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold text-[var(--fg)]">#{invoice.number}</p>
                <p className="text-sm text-[var(--muted)]">{invoice.currency}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div>
                <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-2">From</h3>
                <p className="font-medium">{invoice.senderName}</p>
                <p className="text-sm text-[var(--muted)]">{invoice.senderPhone}</p>
                <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">{invoice.senderAddress}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-2">Bill To</h3>
                <p className="font-medium">{invoice.clientName}</p>
                <p className="text-sm text-[var(--muted)]">{invoice.clientEmail}</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[var(--muted)] uppercase tracking-wider border-b" style={{ borderColor: invoice.accentColor }}>
                    <th className="pb-2">Description</th>
                    <th className="pb-2 text-right">Qty</th>
                    <th className="pb-2 text-right">Rate</th>
                    <th className="pb-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lineItems.filter(i => i.description).map((item, i) => (
                    <tr key={i} className="border-t" style={{ borderColor: '#e5e7eb' }}>
                      <td className="py-2 font-medium">{item.description}</td>
                      <td className="py-2 text-right">{item.qty}</td>
                      <td className="py-2 text-right">{item.rate.toFixed(2)}</td>
                      <td className="py-2 text-right font-bold" style={{ color: invoice.accentColor }}>{(item.qty * item.rate).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--border)]">
              <div className="flex justify-end">
                <div className="w-48 space-y-2 text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span>{invoice.lineItems.reduce((s, i) => s + (i.qty || 0) * (i.rate || 0), 0).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span>Tax</span><span>{invoice.taxAmount.toFixed(2)}</span></div>
                  <div className="flex justify-between font-bold text-xl pt-2 border-t" style={{ borderColor: invoice.accentColor }}>
                    <span>Total</span><span>{invoice.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t" style={{ borderColor: invoice.accentColor }}>
              <p className="text-sm text-[var(--muted)] mb-2">Due Date: {new Date(invoice.dueDate).toLocaleDateString()}</p>
              {invoice.signatureData && invoice.signatureType === 'type' && (
                <p className="italic" style={{ color: invoice.accentColor }}>{invoice.signatureData}</p>
              )}
              {invoice.signatureData && invoice.signatureType === 'draw' && (
                <img src={invoice.signatureData} alt="Signature" className="h-16 w-auto" style={{ maxWidth: 300 }} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}