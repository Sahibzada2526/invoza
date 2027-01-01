'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth';
import { apiFetch } from '@/lib/api';
import { useRouter } from 'next/navigation';
import SignaturePad from '@/components/SignaturePad';
import Sidebar from '@/components/Sidebar';
import { useTheme } from '@/components/ThemeProvider';
import { Check, ArrowRight, X, Lock } from 'lucide-react';

const TEMPLATES = ['Modern', 'Minimal', 'Bold'];
const PRO_TEMPLATES = ['Classic', 'Elegant'];
const ALL_TEMPLATES = [...TEMPLATES, ...PRO_TEMPLATES];
const FONTS = ['Arial', 'Georgia', 'Courier New'];
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'AUD'];

const ViewAllTemplatesModal = ({ isOpen, onClose, selectedTemplate, onSelect, onUpgrade, currentPlan }) => {
  const [activeTemplate, setActiveTemplate] = useState(selectedTemplate || 'Modern');

  if (!isOpen) return null;

  const handleUseTemplate = () => {
    const isPro = PRO_TEMPLATES.includes(activeTemplate);
    if (isPro && currentPlan !== 'pro') {
      onUpgrade();
      return;
    }
    onSelect(activeTemplate);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-surface rounded-2xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-xl border border-outline-variant" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface">Choose a template</h2>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Compare all 5 invoice layouts and pick your style.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full text-on-surface-variant hover:bg-surface-subtle transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Templates Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {ALL_TEMPLATES.map(t => {
            const isPro = PRO_TEMPLATES.includes(t);
            const isSelected = activeTemplate === t;
            return (
              <div
                key={t}
                onClick={() => setActiveTemplate(t)}
                className={`bg-surface rounded-xl p-5 border-2 transition-all cursor-pointer relative flex flex-col justify-between h-72 ${
                  isSelected
                    ? 'border-primary shadow-md ring-2 ring-primary-container'
                    : 'border-outline-variant hover:border-primary/50'
                }`}
              >
                {/* Preview Mockup Card */}
                <div className="bg-surface-subtle border border-outline-variant rounded-lg p-3 flex flex-col gap-2 h-44 text-left relative">
                  {isPro && (
                    <div className="absolute top-2 right-2 p-1 rounded bg-surface/80 backdrop-blur-sm">
                      <Lock className="w-3.5 h-3.5 text-on-surface-variant" />
                    </div>
                  )}
                  <div className="flex justify-between items-start">
                    <span className="font-headline text-xs font-bold text-on-surface">{t === 'Classic' ? 'Classic Serif' : 'INVOZA'}</span>
                    <span className="font-label text-[10px] text-on-surface-variant">#001</span>
                  </div>
                  <div className="my-auto space-y-1.5">
                    <div className="h-1.5 bg-outline-variant rounded w-3/4"></div>
                    <div className="h-1.5 bg-outline-variant rounded w-1/2"></div>
                  </div>
                  <div className="pt-2 border-t border-outline-variant flex justify-between items-center text-[11px]">
                    <span className="text-on-surface-variant">Amount Due</span>
                    <span className="font-bold text-on-surface">USD 2,719.50</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-3">
                  <div>
                    <h3 className="font-title text-title-md text-on-surface">{t}</h3>
                    <span className={`font-label text-label-sm font-medium ${isPro ? 'text-amber-600 dark:text-amber-400' : 'text-primary'}`}>
                      {isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center">
                      <Check className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-4 pt-6 border-t border-outline-variant">
          <button
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleUseTemplate}
            className="px-6 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer"
          >
            Use {activeTemplate} Template
          </button>
        </div>
      </div>
    </div>
  );
};

const ProUpgradeModal = ({ isOpen, onClose, currentPlan }) => {
  const router = useRouter();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-surface rounded-2xl p-8 w-full max-w-md shadow-xl border border-outline-variant text-center" onClick={e => e.stopPropagation()}>
        <div className="w-14 h-14 rounded-full bg-primary-container text-primary flex items-center justify-center mx-auto mb-5 shadow-sm">
          <Lock className="w-7 h-7" />
        </div>
        <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface mb-2">This is a Pro template</h2>
        <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant mb-8 leading-relaxed">
          Classic and Elegant templates are available on the Pro plan. Upgrade to unlock all premium invoice layouts and priority support.
        </p>
        <div className="flex flex-col gap-3">
          <button
            onClick={() => { onClose(); router.push('/plans'); }}
            className="w-full py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer"
          >
            Upgrade to Pro
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
};

export default function CreateInvoice() {
  const { user, plan: userPlan } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: template, 2: details, 3: customize, 4: preview
  const [formData, setFormData] = useState({
    template: 'Modern',
    number: `INV-${Date.now().toString(36).toUpperCase()}`,
    currency: 'USD',
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    taxAmount: 0,
    senderName: user?.fullName || '',
    senderPhone: '',
    senderAddress: '',
    clientName: '',
    clientEmail: '',
    lineItems: [{ description: '', qty: 1, rate: 0 }],
    accentColor: '#3b82f6',
    font: 'Arial',
    signatureType: 'type',
    signatureData: '',
    logo: null,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAllTemplates, setShowAllTemplates] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  const notify = (type, text) => {
    if (type === 'error') setError(text);
    setTimeout(() => { if (type === 'error') setError(''); }, 4000);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateLineItem = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      lineItems: prev.lineItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addLineItem = () => {
    setFormData(prev => ({ ...prev, lineItems: [...prev.lineItems, { description: '', qty: 1, rate: 0 }] }));
  };

  const removeLineItem = (index) => {
    setFormData(prev => ({ ...prev, lineItems: prev.lineItems.filter((_, i) => i !== index) }));
  };

  const subtotal = formData.lineItems.reduce((sum, item) => sum + (item.qty || 0) * (item.rate || 0), 0);
  const total = subtotal + (formData.taxAmount || 0);

  const goNext = () => setStep(s => Math.min(s + 1, 4));
  const goPrev = () => setStep(s => Math.max(s - 1, 1));

  const handleTemplateSelect = (template) => {
    const isPro = PRO_TEMPLATES.includes(template);
    if (isPro && userPlan !== 'pro') {
      setShowUpgrade(true);
      return;
    }
    updateField('template', template);
    goNext();
  };

  const handleViewAllTemplates = () => {
    setShowAllTemplates(true);
  };

  const handleSubmit = async (isDraft = true) => {
    if (!formData.template || !formData.number || !formData.date || !formData.dueDate || !formData.lineItems.length) {
      setError('Please fill all required fields');
      return;
    }
    setLoading(true);
    setError('');

    try {
      const payload = {
        ...formData,
        status: isDraft ? 'Draft' : 'Published',
        taxAmount: formData.taxAmount || 0,
        lineItems: formData.lineItems.filter(i => i.description && i.qty > 0 && i.rate > 0),
        total,
      };
      await apiFetch('/invoices', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      router.push('/invoices');
    } catch (err) {
      setError(err.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="flex flex-col gap-6">
            <div>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface mb-1">Choose an invoice template</h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Select a layout to get started. You can customize colors and details in the next steps.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {TEMPLATES.map(t => {
                const isSelected = formData.template === t;
                return (
                  <div
                    key={t}
                    onClick={() => updateField('template', t)}
                    className={`bg-surface rounded-xl p-5 border-2 transition-all cursor-pointer relative flex flex-col justify-between h-80 ${
                      isSelected
                        ? 'border-primary shadow-md ring-2 ring-primary-container'
                        : 'border-outline-variant hover:border-primary/50'
                    }`}
                  >
                    {/* Preview Mockup Card */}
                    <div className="bg-surface-subtle border border-outline-variant rounded-lg p-3 flex flex-col gap-2 h-48 text-left">
                      <div className="flex justify-between items-start">
                        <span className="font-headline text-xs font-bold text-on-surface">INVOZA</span>
                        <span className="font-label text-[10px] text-on-surface-variant">INV-2026-001</span>
                      </div>
                      <div className="my-auto space-y-1.5">
                        <div className="h-1.5 bg-outline-variant rounded w-3/4"></div>
                        <div className="h-1.5 bg-outline-variant rounded w-1/2"></div>
                      </div>
                      <div className="pt-2 border-t border-outline-variant flex justify-between items-center text-[11px]">
                        <span className="text-on-surface-variant">Total</span>
                        <span className="font-bold text-on-surface">USD 2,719.50</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div>
                        <h3 className="font-title text-title-md text-on-surface capitalize">{t}</h3>
                        <span className="font-label text-label-sm text-primary font-medium">Free</span>
                      </div>
                      {isSelected && (
                        <div className="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* View All Templates Card */}
              <div
                onClick={handleViewAllTemplates}
                className="bg-surface rounded-xl p-5 border-2 border-outline-variant hover:border-primary/50 transition-all cursor-pointer relative flex flex-col justify-between h-80 text-center"
              >
                <div className="bg-surface-subtle border border-outline-variant rounded-lg p-4 flex flex-col items-center justify-center h-48">
                  <div className="w-16 h-20 bg-primary-container rounded border border-primary/20 flex flex-col items-center justify-center shadow-sm">
                    <ArrowRight className="w-5 h-5 text-primary" />
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="font-title text-title-md text-on-surface">View All Templates</h3>
                  <span className="font-label text-label-sm text-on-surface-variant">Includes 2 Pro layouts</span>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={goNext}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col gap-8">
            <div>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface mb-1">Invoice Details</h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Fill in the basic information for this invoice.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <label className="flex flex-col gap-1.5">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Invoice Number</span>
                <input
                  value={formData.number}
                  onChange={e => updateField('number', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Currency</span>
                <select
                  value={formData.currency}
                  onChange={e => updateField('currency', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all cursor-pointer"
                >
                  {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Invoice Date</span>
                <input
                  type="date"
                  value={formData.date}
                  onChange={e => updateField('date', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Due Date</span>
                <input
                  type="date"
                  value={formData.dueDate}
                  onChange={e => updateField('dueDate', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                />
              </label>
            </div>

            <div className="pt-6 border-t border-outline-variant">
              <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-6">Sender Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Name</span>
                  <input
                    value={formData.senderName}
                    onChange={e => updateField('senderName', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Phone</span>
                  <input
                    value={formData.senderPhone}
                    onChange={e => updateField('senderPhone', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                  />
                </label>
                <label className="flex flex-col gap-1.5 sm:col-span-2">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Address</span>
                  <textarea
                    value={formData.senderAddress}
                    onChange={e => updateField('senderAddress', e.target.value)}
                    rows={3}
                    className="w-full px-5 py-3 rounded-2xl bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all resize-none"
                  />
                </label>
              </div>
            </div>

            <div className="pt-6 border-t border-outline-variant">
              <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-6">Client Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Client Name</span>
                  <input
                    value={formData.clientName}
                    onChange={e => updateField('clientName', e.target.value)}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Client Email</span>
                  <input
                    type="email"
                    value={formData.clientEmail}
                    onChange={e => updateField('clientEmail', e.target.value)}
                    placeholder="client@company.com"
                    className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                  />
                </label>
              </div>
            </div>

            <div className="pt-6 border-t border-outline-variant">
              <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-6">Line Items</h3>
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-[1fr_80px_100px_40px] gap-4 font-label text-label-sm text-on-surface-variant uppercase px-4">
                  <span>Description</span>
                  <span className="text-right">Qty</span>
                  <span className="text-right">Rate</span>
                  <span></span>
                </div>
                {formData.lineItems.map((item, i) => (
                  <div key={i} className="grid grid-cols-[1fr_80px_100px_40px] gap-4 items-center">
                    <input
                      value={item.description}
                      onChange={e => updateLineItem(i, 'description', e.target.value)}
                      placeholder="Service description"
                      className="w-full px-4 py-2 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all"
                    />
                    <input
                      type="number"
                      value={item.qty}
                      onChange={e => updateLineItem(i, 'qty', parseInt(e.target.value) || 0)}
                      onFocus={e => e.target.select()}
                      min="0"
                      className="w-full px-3 py-2 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all text-right"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={item.rate}
                      onChange={e => updateLineItem(i, 'rate', parseFloat(e.target.value) || 0)}
                      onFocus={e => e.target.select()}
                      min="0"
                      className="w-full px-3 py-2 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all text-right"
                    />
                    <button
                      onClick={() => removeLineItem(i)}
                      disabled={formData.lineItems.length === 1}
                      className="w-8 h-8 flex items-center justify-center rounded-full text-error hover:bg-error-container transition-colors disabled:opacity-30 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addLineItem}
                  className="self-start px-4 py-2 rounded-full text-primary hover:bg-primary-container font-label text-label-md transition-colors cursor-pointer"
                >
                  + Add Line Item
                </button>
              </div>

              <div className="flex flex-col items-end gap-3 mt-8 bg-surface-subtle p-6 rounded-2xl border border-outline-variant">
                <div className="flex items-center justify-between w-full max-w-[240px]">
                  <span className="font-body text-body-md text-on-surface-variant">Subtotal</span>
                  <span className="font-label text-label-lg text-on-surface tabular-nums">{formData.currency} {subtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex items-center justify-between w-full max-w-[240px]">
                  <span className="font-body text-body-md text-on-surface-variant">Tax Amount</span>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.taxAmount}
                    onChange={e => updateField('taxAmount', parseFloat(e.target.value) || 0)}
                    onFocus={e => e.target.select()}
                    min="0"
                    className="w-24 px-3 py-1.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all text-right"
                  />
                </div>
                <div className="h-px bg-outline-variant w-full max-w-[240px] my-1" />
                <div className="flex items-center justify-between w-full max-w-[240px]">
                  <span className="font-label text-label-lg text-on-surface font-bold uppercase">Total</span>
                  <span className="font-headline text-headline-md text-primary font-bold tabular-nums">{formData.currency} {total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t border-outline-variant">
              <button
                onClick={goPrev}
                className="px-6 py-2.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={goNext}
                className="inline-flex items-center gap-2 px-8 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer"
              >
                <span>Next Step</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="flex flex-col gap-8">
            <div>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg text-on-surface mb-1">Customize Design</h2>
              <p data-design-text-token="body-md" className="font-body text-body-md text-on-surface-variant">Personalize the look and feel of your invoice.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="flex flex-col gap-6">
                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Accent Color</span>
                  <div className="flex items-center gap-4">
                    <input
                      type="color"
                      value={formData.accentColor}
                      onChange={e => updateField('accentColor', e.target.value)}
                      className="w-12 h-12 rounded-lg border-2 border-outline-variant cursor-pointer bg-surface"
                    />
                    <span className="font-body text-body-md text-on-surface-variant uppercase">{formData.accentColor}</span>
                  </div>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Typography</span>
                  <select
                    value={formData.font}
                    onChange={e => updateField('font', e.target.value)}
                    className="w-full px-4 py-2.5 rounded-full bg-surface border border-primary text-body-md text-on-surface focus:outline-none ring-2 ring-primary-container transition-all cursor-pointer"
                  >
                    {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Business Logo</span>
                  <div className="flex flex-col gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => {
                        const file = e.target.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = () => updateField('logo', reader.result);
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="w-full text-sm text-on-surface-variant file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-label file:bg-primary-container file:text-primary hover:file:bg-primary-hover hover:file:text-on-primary cursor-pointer"
                    />
                    {formData.logo && (
                      <div className="relative w-32 aspect-video bg-surface-subtle border border-outline-variant rounded-lg overflow-hidden flex items-center justify-center p-2 group">
                        <img src={formData.logo} alt="Logo" className="max-w-full max-h-full object-contain" />
                        <button
                          onClick={() => updateField('logo', null)}
                          className="absolute inset-0 bg-error/80 text-on-error flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </label>
              </div>

              <div className="flex flex-col gap-1.5">
                <span data-design-text-token="label-md" className="font-label text-label-md text-on-surface">Digital Signature</span>
                <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col gap-4">
                  <div className="flex bg-surface-subtle rounded-lg p-1 w-fit">
                    <button
                      onClick={() => updateField('signatureType', 'type')}
                      className={`px-4 py-1.5 rounded-md font-label text-label-sm transition-all cursor-pointer ${formData.signatureType === 'type' ? 'bg-surface text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                      Type
                    </button>
                    <button
                      onClick={() => updateField('signatureType', 'draw')}
                      className={`px-4 py-1.5 rounded-md font-label text-label-sm transition-all cursor-pointer ${formData.signatureType === 'draw' ? 'bg-surface text-primary shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
                    >
                      Draw
                    </button>
                  </div>
                  <SignaturePad
                    type={formData.signatureType}
                    value={formData.signatureData}
                    onChange={val => updateField('signatureData', val)}
                    accentColor={formData.accentColor}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-8 border-t border-outline-variant mt-4">
              <button
                onClick={goPrev}
                className="px-6 py-2.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={goNext}
                className="inline-flex items-center gap-2 px-8 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer"
              >
                <span>Preview Invoice</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Panel: Review Details */}
            <div className="flex flex-col gap-6">
              {/* Client Details */}
              <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm">
                <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface mb-4">Client Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-label text-label-sm text-on-surface-variant block mb-1">Client Name</label>
                    <p className="font-body text-body-md text-on-surface bg-surface-subtle p-3 rounded-md border border-outline-variant">{formData.clientName}</p>
                  </div>
                  <div>
                    <label className="font-label text-label-sm text-on-surface-variant block mb-1">Client Email</label>
                    <p className="font-body text-body-md text-on-surface bg-surface-subtle p-3 rounded-md border border-outline-variant">{formData.clientEmail}</p>
                  </div>
                  <div>
                    <label className="font-label text-label-sm text-on-surface-variant block mb-1">Invoice Number</label>
                    <p className="font-body text-body-md text-on-surface bg-surface-subtle p-3 rounded-md border border-outline-variant">{formData.number}</p>
                  </div>
                  <div>
                    <label className="font-label text-label-sm text-on-surface-variant block mb-1">Due Date</label>
                    <p className="font-body text-body-md text-on-surface bg-surface-subtle p-3 rounded-md border border-outline-variant">{formData.dueDate}</p>
                  </div>
                </div>
              </div>

              {/* Invoice Items */}
              <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface">Invoice Items</h3>
                  <span className="font-label text-label-md text-on-surface-variant">Tax: {formData.taxAmount}%</span>
                </div>
                <div className="space-y-3">
                  <div className="grid grid-cols-[1fr_80px_100px_100px] gap-2 font-label text-label-sm text-on-surface-variant uppercase">
                    <span>Description</span>
                    <span className="text-right">Qty</span>
                    <span className="text-right">Rate</span>
                    <span className="text-right">Amount</span>
                  </div>
                  {formData.lineItems.map((item, i) => (
                    <div key={i} className="grid grid-cols-[1fr_80px_100px_100px] gap-2 items-center font-body text-body-md text-on-surface">
                      <p className="truncate">{item.description}</p>
                      <p className="text-right">{item.qty}</p>
                      <p className="text-right tabular-nums">{Number(item.rate).toFixed(2)}</p>
                      <p className="text-right font-semibold tabular-nums">{Number(item.qty * item.rate).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Signature */}
              <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 data-design-text-token="headline-md" className="font-headline text-headline-md text-on-surface">Signature</h3>
                  <div className="flex bg-surface-subtle rounded-lg p-1">
                    <span className={`px-3 py-1 rounded-md font-label text-label-sm ${formData.signatureType === 'type' ? 'bg-surface shadow-sm' : 'text-on-surface-variant'}`}>Type</span>
                    <span className={`px-3 py-1 rounded-md font-label text-label-sm ${formData.signatureType === 'draw' ? 'bg-surface shadow-sm' : 'text-on-surface-variant'}`}>Draw</span>
                  </div>
                </div>
                <div className="h-24 bg-surface-subtle rounded-md border border-outline-variant flex items-center justify-center p-2">
                  {!formData.signatureData ? (
                    <p className="font-body text-body-md text-on-surface-variant italic">No signature provided</p>
                  ) : formData.signatureType === 'type' ? (
                    <p className="font-body text-body-md text-on-surface italic" style={{ color: formData.accentColor }}>{formData.signatureData}</p>
                  ) : (
                    <img src={formData.signatureData} alt="Signature" className="max-h-full max-w-full object-contain" />
                  )}
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="flex items-center gap-3">
                <button
                  onClick={goPrev}
                  className="flex-1 px-6 py-3 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                  className="flex-1 px-6 py-3 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-subtle font-label text-label-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  Save as Draft
                </button>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                  className="flex-1 px-6 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-hover font-label text-label-lg transition-colors shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? 'Publishing...' : 'Publish Invoice'}
                </button>
              </div>
            </div>

            {/* Right Panel: Invoice Preview */}
            <div className="sticky top-24 self-start">
              <div className="bg-surface rounded-xl p-6 shadow-sm border border-outline-variant">
                <InvoicePreview data={formData} />
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Sidebar title="Create Invoice">
      <div className="flex flex-col gap-6">
        {error && <div className="p-3 rounded-md bg-error-container text-on-error-container text-sm">{error}</div>}

        {/* Progress Stepper Bar */}
        <div className="bg-surface border border-outline-variant rounded-xl p-6 shadow-sm">
          <div className="flex items-center justify-between max-w-3xl mx-auto">
            {[
              { num: 1, label: 'Template' },
              { num: 2, label: 'Details' },
              { num: 3, label: 'Design' },
              { num: 4, label: 'Review' },
            ].map((st, idx, arr) => (
              <div key={st.num} className="flex items-center gap-3">
                <div className={`flex items-center gap-2 ${step >= st.num ? 'text-primary' : 'text-on-surface-variant'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-label text-label-md ${
                    step > st.num
                      ? 'bg-primary text-on-primary'
                      : step === st.num
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'bg-surface-subtle border border-outline-variant text-on-surface-variant'
                  }`}>
                    {step > st.num ? '✓' : st.num}
                  </div>
                  <span className="font-label text-label-md hidden sm:inline">{st.label}</span>
                </div>
                {idx < arr.length - 1 && (
                  <div className={`w-12 sm:w-24 h-0.5 ${step > st.num ? 'bg-primary' : 'bg-outline-variant'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="bg-surface border border-outline-variant rounded-xl p-8 shadow-sm">
          {renderStep()}
        </div>

        <ViewAllTemplatesModal
          isOpen={showAllTemplates}
          onClose={() => setShowAllTemplates(false)}
          selectedTemplate={formData.template}
          onSelect={handleTemplateSelect}
          onUpgrade={() => { setShowAllTemplates(false); setShowUpgrade(true); }}
          currentPlan={userPlan || 'free'}
        />
        <ProUpgradeModal
          isOpen={showUpgrade}
          onClose={() => setShowUpgrade(false)}
          currentPlan={userPlan || 'free'}
        />
      </div>
    </Sidebar>
  );
}

function InvoicePreview({ data }) {
  const accent = data.accentColor || '#3b82f6';
  const font = data.font || 'Arial';
  const logo = data.logo;
  const template = data.template || 'Modern';

  const subtotal = data.lineItems.reduce((s, i) => s + (i.qty || 0) * (i.rate || 0), 0);
  const total = subtotal + (data.taxAmount || 0);

  const style = { fontFamily: font, color: '#1f2937', borderColor: accent };

  if (template === 'Modern') {
    return (
      <div style={style} className="max-w-2xl mx-auto">
        <div className="flex justify-between items-start mb-8 pb-4 border-b-2" style={{ borderColor: accent }}>
          <div>
            {logo && <img src={logo} alt="Logo" className="h-16 mb-2" />}
            <h1 className="text-3xl font-bold" style={{ color: accent }}>INVOICE</h1>
            <p className="text-[var(--muted)]">#{data.number}</p>
          </div>
          <div className="text-right">
            <p className="font-medium">{data.senderName}</p>
            <p className="text-sm text-[var(--muted)]">{data.senderPhone}</p>
            <p className="text-sm text-[var(--muted)] whitespace-pre-wrap">{data.senderAddress}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div>
            <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-2">From</h3>
            <p className="font-medium">{data.senderName}</p>
            <p className="text-sm text-[var(--muted)]">{data.senderAddress}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-2">Bill To</h3>
            <p className="font-medium">{data.clientName}</p>
            <p className="text-sm text-[var(--muted)]">{data.clientEmail}</p>
          </div>
        </div>

        <div className="mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--muted)] border-b" style={{ borderColor: accent }}>
                <th className="pb-2">Description</th>
                <th className="pb-2 text-right">Qty</th>
                <th className="pb-2 text-right">Rate</th>
                <th className="pb-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.lineItems.filter(i => i.description).map((item, i) => (
                <tr key={i} className="border-b" style={{ borderColor: '#e5e7eb' }}>
                  <td className="py-2">{item.description}</td>
                  <td className="py-2 text-right">{item.qty}</td>
                  <td className="py-2 text-right">{item.rate.toFixed(2)}</td>
                  <td className="py-2 text-right font-medium">{(item.qty * item.rate).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-end">
          <div className="w-48 space-y-2 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between"><span>Tax</span><span>{data.taxAmount.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold text-lg pt-2 border-t" style={{ borderColor: accent }}>
              <span>Total</span><span>{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t" style={{ borderColor: accent }}>
          <p className="text-sm text-[var(--muted)] mb-2">Due Date: {new Date(data.dueDate).toLocaleDateString()}</p>
          {data.signatureData && data.signatureType === 'type' && (
            <p className="italic" style={{ color: accent }}>{data.signatureData}</p>
          )}
          {data.signatureData && data.signatureType === 'draw' && (
            <img src={data.signatureData} alt="Signature" className="h-16 w-auto" style={{ maxWidth: 300 }} />
          )}
        </div>
      </div>
    );
  }

  if (template === 'Minimal') {
    return (
      <div style={style} className="max-w-2xl mx-auto border-2" style={{ borderColor: accent }}>
        <div className="p-6 border-b" style={{ borderColor: accent }}>
          <div className="flex justify-between">
            <div>
              {logo && <img src={logo} alt="Logo" className="h-12 mb-2" />}
              <h1 className="text-2xl font-bold" style={{ color: accent }}>Invoice</h1>
              <p className="text-[var(--muted)]">#{data.number}</p>
            </div>
            <div className="text-right">
              <p className="font-medium">{data.senderName}</p>
              <p className="text-sm text-[var(--muted)]">{data.senderAddress}</p>
            </div>
          </div>
        </div>

        <div className="p-6 border-b" style={{ borderColor: accent }}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[var(--muted)]">From</p>
              <p className="font-medium">{data.senderName}</p>
            </div>
            <div>
              <p className="text-sm text-[var(--muted)]">To</p>
              <p className="font-medium">{data.clientName}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--muted)]">
                <th className="pb-2">Description</th>
                <th className="pb-2 text-right">Qty</th>
                <th className="pb-2 text-right">Rate</th>
                <th className="pb-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {data.lineItems.filter(i => i.description).map((item, i) => (
                <tr key={i} className="border-t" style={{ borderColor: '#f3f4f6' }}>
                  <td className="py-2">{item.description}</td>
                  <td className="py-2 text-right">{item.qty}</td>
                  <td className="py-2 text-right">{item.rate.toFixed(2)}</td>
                  <td className="py-2 text-right font-medium">{(item.qty * item.rate).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-6 border-t bg-gray-50" style={{ borderColor: accent }}>
          <div className="flex justify-end">
            <div className="w-48 space-y-1 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span>Tax</span><span>{data.taxAmount.toFixed(2)}</span></div>
              <div className="flex justify-between font-bold text-lg pt-2">
                <span>Total</span><span>{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Bold template
  return (
    <div style={style} className="max-w-2xl mx-auto">
      <div className="bg-[var(--bg)] text-white p-6 mb-6" style={{ backgroundColor: accent }}>
        <div className="flex justify-between items-start">
          <div>
            {logo && <img src={logo} alt="Logo" className="h-16 mb-2 filter invert" />}
            <h1 className="text-3xl font-bold uppercase tracking-wider">INVOICE</h1>
            <p className="text-gray-300 mt-1">#{data.number}</p>
          </div>
          <div className="text-right">
            <p className="font-medium">{data.senderName}</p>
            <p className="text-sm text-gray-300">{data.senderPhone}</p>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{data.senderAddress}</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <div className="grid grid-cols-2 gap-8 mb-6">
          <div>
            <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-2">FROM</h3>
            <p className="font-medium">{data.senderName}</p>
            <p className="text-sm text-[var(--muted)]">{data.senderAddress}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-[var(--muted)] uppercase tracking-wider mb-2">BILL TO</h3>
            <p className="font-medium">{data.clientName}</p>
            <p className="text-sm text-[var(--muted)]">{data.clientEmail}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[var(--muted)] uppercase tracking-wider border-b-2" style={{ borderColor: accent }}>
                <th className="pb-2">DESCRIPTION</th>
                <th className="pb-2 text-right">QTY</th>
                <th className="pb-2 text-right">RATE</th>
                <th className="pb-2 text-right">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {data.lineItems.filter(i => i.description).map((item, i) => (
                <tr key={i} className="border-b" style={{ borderColor: '#e5e7eb' }}>
                  <td className="py-2 font-medium">{item.description}</td>
                  <td className="py-2 text-right">{item.qty}</td>
                  <td className="py-2 text-right">{item.rate.toFixed(2)}</td>
                  <td className="py-2 text-right font-bold" style={{ color: accent }}>{(item.qty * item.rate).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <div className="w-48 space-y-2 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{subtotal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span>Tax</span><span>{data.taxAmount.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-xl pt-2 border-t-2" style={{ borderColor: accent }}>
            <span>TOTAL</span><span style={{ color: accent }}>{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t" style={{ borderColor: accent }}>
        <p className="text-sm text-[var(--muted)] mb-2">Due: {new Date(data.dueDate).toLocaleDateString()}</p>
        {data.signatureData && data.signatureType === 'type' && (
          <p className="italic" style={{ color: accent }}>{data.signatureData}</p>
        )}
        {data.signatureData && data.signatureType === 'draw' && (
          <img src={data.signatureData} alt="Signature" className="h-16 w-auto" style={{ maxWidth: 300 }} />
        )}
      </div>
    </div>
  );
}