import { useEffect, useState } from 'react';
import { useQuotations, QUOTATION_TYPE } from '../../context/QuotationContext';

const TYPE_OPTIONS = [
  { value: QUOTATION_TYPE.GENERAL, label: 'General' },
  { value: QUOTATION_TYPE.TRANSLATION, label: 'Translation' },
  { value: QUOTATION_TYPE.INTERPRETATION, label: 'Interpretation' },
];

const UNIT_OPTIONS = ['word', 'page', 'hour', 'day', 'unit'];

const emptyItem = () => ({
  description: '',
  quantity: 1,
  unit: 'word',
  unitPrice: 0,
  vatPercent: 0,
  rateDisplay: '',
});

function blankForm() {
  return {
    quoteType: QUOTATION_TYPE.GENERAL,
    currency: 'USD',
    validUntil: '',
    taxId: '',
    deliveryDate: '',
    deliveryNote: '',

    clientName: '',
    clientCompany: '',
    clientEmail: '',
    clientPhone: '',
    clientAddress: '',
    clientCity: '',
    clientPostcode: '',
    clientReference: '',
    clientUserId: null,

    sourceLanguage: '',
    targetLanguage: '',
    projectDescription: '',
    projectUnit: '',
    projectQuantity: '',
    projectLanguages: '1',
    withholdingTaxPercent: 20,

    preparedByName: '',
    preparedByTitle: '',
    paymentDays: '',
    notes: '',
    termsAndConditions: '',

    senderName: '',
    senderAddress: '',
    senderCity: '',
    senderPostcode: '',
    senderPhone: '',
    senderEmail: '',

    items: [emptyItem()],
  };
}

/* ─── Small form primitives ─── */
function Field({ label, children, span }) {
  return (
    <label className={`flex flex-col gap-1.5 ${span ? 'sm:col-span-2' : ''}`}>
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}

// Item field component with subtext
function ItemField({ label, subtext, children }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      {children}
      <span className="text-[10px] text-slate-400">{subtext}</span>
    </div>
  );
}

const inputClass =
  'w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150 bg-white text-slate-800 placeholder:text-slate-400';
const inputStyle = { border: '1.5px solid var(--color-border)' };
const focusHandlers = {
  onFocus: (e) => { e.target.style.border = '1.5px solid var(--color-teal-400)'; },
  onBlur: (e) => { e.target.style.border = '1.5px solid var(--color-border)'; },
};

function Section({ title, subtitle, children }) {
  return (
    <div className="py-6 border-b border-slate-100 last:border-0">
      <h4 className="font-display font-bold text-slate-900 text-sm">{title}</h4>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5 mb-4">{subtitle}</p>}
      {!subtitle && <div className="mb-4" />}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </div>
  );
}

export default function QuotationFormDrawer({ open, onClose, onSaved, quotation, readOnly = false }) {
  const { createQuotation, updateQuotation } = useQuotations();
  const [form, setForm] = useState(blankForm());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const isEditing = Boolean(quotation);

  useEffect(() => {
    if (quotation) {
      // Only map editable fields - exclude read-only fields
      setForm({
        quoteType: quotation.quoteType || QUOTATION_TYPE.GENERAL,
        currency: quotation.currency || 'USD',
        validUntil: quotation.validUntil ? quotation.validUntil.slice(0, 10) : '',
        taxId: quotation.taxId || '',
        deliveryDate: quotation.deliveryDate ? quotation.deliveryDate.slice(0, 10) : '',
        deliveryNote: quotation.deliveryNote || '',

        clientName: quotation.clientName || '',
        clientCompany: quotation.clientCompany || '',
        clientEmail: quotation.clientEmail || '',
        clientPhone: quotation.clientPhone || '',
        clientAddress: quotation.clientAddress || '',
        clientCity: quotation.clientCity || '',
        clientPostcode: quotation.clientPostcode || '',
        clientReference: quotation.clientReference || '',
        clientUserId: quotation.clientUserId || null,

        sourceLanguage: quotation.sourceLanguage || '',
        targetLanguage: quotation.targetLanguage || '',
        projectDescription: quotation.projectDescription || '',
        projectUnit: quotation.projectUnit || '',
        projectQuantity: quotation.projectQuantity || '',
        projectLanguages: quotation.projectLanguages || '1',
        withholdingTaxPercent: quotation.withholdingTaxPercent ?? 20,

        preparedByName: quotation.preparedByName || '',
        preparedByTitle: quotation.preparedByTitle || '',
        paymentDays: quotation.paymentDays || '',
        notes: quotation.notes || '',
        termsAndConditions: quotation.termsAndConditions || '',

        senderName: quotation.senderName || '',
        senderAddress: quotation.senderAddress || '',
        senderCity: quotation.senderCity || '',
        senderPostcode: quotation.senderPostcode || '',
        senderPhone: quotation.senderPhone || '',
        senderEmail: quotation.senderEmail || '',

        items: quotation.items?.length
          ? quotation.items.map((it) => ({
              description: it.description ?? '',
              quantity: it.quantity ?? 1,
              unit: it.unit ?? 'word',
              unitPrice: it.unitPrice ?? 0,
              vatPercent: it.vatPercent ?? 0,
              rateDisplay: it.rateDisplay ?? '',
            }))
          : [emptyItem()],
      });
    } else {
      setForm(blankForm());
    }
    setFormError(null);
  }, [quotation, open]);

  if (!open) return null;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setItem = (idx, key) => (e) => {
    const val = e.target.value;
    setForm((f) => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [key]: val };
      return { ...f, items };
    });
  };

  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, emptyItem()] }));
  const removeItem = (idx) =>
    setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  // Calculate per-item totals
  const getItemTotals = (item) => {
    const qty = Number(item.quantity) || 0;
    const price = Number(item.unitPrice) || 0;
    const vat = Number(item.vatPercent) || 0;
    const gross = qty * price;
    const tax = gross * (vat / 100);
    return { gross, tax, total: gross + tax };
  };

  const estimatedSubtotal = form.items.reduce((sum, it) => {
    const qty = Number(it.quantity) || 0;
    const price = Number(it.unitPrice) || 0;
    return sum + (qty * price);
  }, 0);

  const estimatedTax = form.items.reduce((sum, it) => {
    const qty = Number(it.quantity) || 0;
    const price = Number(it.unitPrice) || 0;
    const vat = Number(it.vatPercent) || 0;
    return sum + (qty * price * (vat / 100));
  }, 0);

  const estimatedTotal = estimatedSubtotal + estimatedTax;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    if (!form.clientName.trim()) {
      setFormError('Client name is required.');
      return;
    }
    if (!form.validUntil) {
      setFormError('Valid-until date is required.');
      return;
    }
    if (form.items.some((it) => !it.description.trim())) {
      setFormError('Every line item needs a description.');
      return;
    }

    setSubmitting(true);
    
    // Build DTO with ONLY the fields the backend expects
    const dto = {
      // Client fields
      clientName: form.clientName,
      clientCompany: form.clientCompany || undefined,
      clientEmail: form.clientEmail || undefined,
      clientPhone: form.clientPhone || undefined,
      clientAddress: form.clientAddress || undefined,
      clientCity: form.clientCity || undefined,
      clientPostcode: form.clientPostcode || undefined,
      clientReference: form.clientReference || undefined,
      clientUserId: form.clientUserId || null,

      // Sender fields (optional)
      senderName: form.senderName || undefined,
      senderAddress: form.senderAddress || undefined,
      senderCity: form.senderCity || undefined,
      senderPostcode: form.senderPostcode || undefined,
      senderPhone: form.senderPhone || undefined,
      senderEmail: form.senderEmail || undefined,

      // Quote details
      quoteType: form.quoteType,
      validUntil: form.validUntil,
      currency: form.currency,
      notes: form.notes || undefined,
      termsAndConditions: form.termsAndConditions || undefined,
      taxId: form.taxId || undefined,
      deliveryDate: form.deliveryDate || undefined,
      deliveryNote: form.deliveryNote || undefined,

      // Translation/interpretation fields
      sourceLanguage: form.sourceLanguage || undefined,
      targetLanguage: form.targetLanguage || undefined,
      projectDescription: form.projectDescription || undefined,
      projectUnit: form.projectUnit || undefined,
      projectQuantity: form.projectQuantity || undefined,
      projectLanguages: form.projectLanguages || '1',

      // Sign-off fields
      preparedByName: form.preparedByName || undefined,
      preparedByTitle: form.preparedByTitle || undefined,
      paymentDays: form.paymentDays || undefined,
      withholdingTaxPercent: Number(form.withholdingTaxPercent) || 20,

      // Items
      items: form.items.map((it) => ({
        description: it.description,
        quantity: Number(it.quantity) || 0,
        unit: it.unit || 'unit',
        unitPrice: Number(it.unitPrice) || 0,
        vatPercent: Number(it.vatPercent) || 0,
        rateDisplay: it.rateDisplay || undefined,
      })),
    };

    const result = isEditing
      ? await updateQuotation(quotation.id, dto)
      : await createQuotation(dto);

    setSubmitting(false);

    if (result.success) {
      onSaved?.(result.data);
      onClose();
    } else {
      setFormError(result.error);
    }
  };

  const isTranslationLike =
    form.quoteType === QUOTATION_TYPE.TRANSLATION || form.quoteType === QUOTATION_TYPE.INTERPRETATION;

  // Format currency helper
  const formatCurrency = (amount) => {
    return amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="fixed top-0 right-0 z-50 h-full w-full sm:max-w-xl bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 sm:px-6 py-5 shrink-0"
          style={{ borderBottom: '1px solid var(--color-border)' }}
        >
          <div>
            <h3 className="font-display font-extrabold text-slate-900 text-lg">
              {readOnly ? 'View Quotation' : isEditing ? 'Edit Quotation' : 'New Quotation'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {isEditing ? quotation.quotationNumber : 'Draft a new client quotation'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors shrink-0"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 sm:px-6">
        <fieldset disabled={readOnly} className="contents">

          <Section title="Client" subtitle="Who this quotation is addressed to">
            <Field label="Client name *">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientName} onChange={set('clientName')} required />
            </Field>
            <Field label="Company">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientCompany} onChange={set('clientCompany')} />
            </Field>
            <Field label="Email">
              <input type="email" className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientEmail} onChange={set('clientEmail')} />
            </Field>
            <Field label="Phone">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientPhone} onChange={set('clientPhone')} />
            </Field>
            <Field label="Address" span>
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientAddress} onChange={set('clientAddress')} />
            </Field>
            <Field label="City">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientCity} onChange={set('clientCity')} />
            </Field>
            <Field label="Postcode">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientPostcode} onChange={set('clientPostcode')} />
            </Field>
            <Field label="Client reference">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.clientReference} onChange={set('clientReference')} />
            </Field>
          </Section>

          <Section title="Quotation Details" subtitle="Type, validity, and currency">
            <Field label="Quote type">
              <select className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.quoteType} onChange={set('quoteType')}>
                {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
            <Field label="Currency">
              <select className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.currency} onChange={set('currency')}>
                {['USD', 'MWK', 'GBP', 'EUR'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Valid until *">
              <input type="date" className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.validUntil} onChange={set('validUntil')} required />
            </Field>
            <Field label="Withholding tax %">
              <input type="number" step="0.01" className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.withholdingTaxPercent} onChange={set('withholdingTaxPercent')} />
            </Field>
            <Field label="Tax ID (MRA)">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.taxId} onChange={set('taxId')} />
            </Field>
            <Field label="Delivery date">
              <input type="date" className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.deliveryDate} onChange={set('deliveryDate')} />
            </Field>
            <Field label="Delivery note" span>
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                placeholder="e.g. two weeks from acceptance"
                value={form.deliveryNote} onChange={set('deliveryNote')} />
            </Field>
          </Section>

          {isTranslationLike && (
            <Section title="Project Scope" subtitle="Shown in the cost-table scope row on the Word document">
              <Field label="Source language">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.sourceLanguage} onChange={set('sourceLanguage')} />
              </Field>
              <Field label="Target language">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  value={form.targetLanguage} onChange={set('targetLanguage')} />
              </Field>
              <Field label="Project description" span>
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  placeholder="e.g. 25-27 March 2026 (3 days)"
                  value={form.projectDescription} onChange={set('projectDescription')} />
              </Field>
              <Field label="Project unit">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  placeholder="e.g. 97 pages" value={form.projectUnit} onChange={set('projectUnit')} />
              </Field>
              <Field label="Project quantity">
                <input className={inputClass} style={inputStyle} {...focusHandlers}
                  placeholder="e.g. 20,000 words" value={form.projectQuantity} onChange={set('projectQuantity')} />
              </Field>
            </Section>
          )}

          {/* Line items with subtext */}
          <div className="py-6 border-b border-slate-100">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-display font-bold text-slate-900 text-sm">Line Items</h4>
              {!readOnly && (
              <button
                type="button"
                onClick={addItem}
                className="text-xs font-semibold flex items-center gap-1"
                style={{ color: 'var(--color-teal-600)' }}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                </svg>
                Add item
              </button>
              )}
            </div>
            <p className="text-xs text-slate-400 mb-4">Totals are computed authoritatively by the server on save</p>

            <div className="flex flex-col gap-4">
              {form.items.map((item, idx) => {
                const { gross, tax, total } = getItemTotals(item);
                return (
                  <div
                    key={idx}
                    className="rounded-xl p-4"
                    style={{ border: '1px solid var(--color-border)', background: 'var(--color-slate-50)' }}
                  >
                    <div className="flex items-start gap-2 mb-3">
                      <input
                        className={`${inputClass} flex-1`} style={inputStyle} {...focusHandlers}
                        placeholder="Description *"
                        value={item.description}
                        onChange={setItem(idx, 'description')}
                      />
                      {form.items.length > 1 && !readOnly && (
                        <button
                          type="button"
                          onClick={() => removeItem(idx)}
                          className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <ItemField label="Quantity" subtext="Number of units">
                        <input
                          type="number" step="0.01" min="0" className={inputClass} style={inputStyle} {...focusHandlers}
                          placeholder="0" value={item.quantity} onChange={setItem(idx, 'quantity')}
                        />
                      </ItemField>
                      
                      <ItemField label="Unit" subtext="Measurement unit">
                        <select className={inputClass} style={inputStyle} {...focusHandlers}
                          value={item.unit} onChange={setItem(idx, 'unit')}>
                          {UNIT_OPTIONS.map((u) => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </ItemField>
                      
                      <ItemField label="Unit Price" subtext={`Price per ${item.unit} (${form.currency})`}>
                        <input
                          type="number" step="0.01" min="0" className={inputClass} style={inputStyle} {...focusHandlers}
                          placeholder="0.00" value={item.unitPrice} onChange={setItem(idx, 'unitPrice')}
                        />
                      </ItemField>
                      
                      <ItemField label="VAT %" subtext="Tax rate percentage">
                        <input
                          type="number" step="0.01" min="0" className={inputClass} style={inputStyle} {...focusHandlers}
                          placeholder="0" value={item.vatPercent} onChange={setItem(idx, 'vatPercent')}
                        />
                      </ItemField>
                    </div>

                    <div className="mt-2.5">
                      <ItemField label="Rate Display" subtext="Custom rate label shown on document (e.g. '200 MWK/word')">
                        <input
                          className={inputClass} style={inputStyle} {...focusHandlers}
                          placeholder="e.g. 200 MWK/word"
                          value={item.rateDisplay} onChange={setItem(idx, 'rateDisplay')}
                        />
                      </ItemField>
                    </div>

                    {/* Per-item totals */}
                    {!readOnly && (Number(item.quantity) > 0 || Number(item.unitPrice) > 0) && (
                      <div className="mt-3 pt-3 flex flex-wrap items-center justify-end gap-4 text-xs border-t border-slate-200">
                        <span className="text-slate-500">
                          Gross: <span className="font-semibold text-slate-700">{formatCurrency(gross)} {form.currency}</span>
                        </span>
                        <span className="text-slate-500">
                          Tax: <span className="font-semibold text-slate-700">{formatCurrency(tax)} {form.currency}</span>
                        </span>
                        <span className="text-slate-700 font-semibold">
                          Total: {formatCurrency(total)} {form.currency}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Summary totals */}
            <div className="mt-4 space-y-2 px-4 py-3 rounded-xl" style={{ background: 'var(--color-teal-50)' }}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold text-slate-800">{formatCurrency(estimatedSubtotal)} {form.currency}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">Total Tax (VAT)</span>
                <span className="font-semibold text-slate-800">{formatCurrency(estimatedTax)} {form.currency}</span>
              </div>
              <div className="flex items-center justify-between text-base pt-2 border-t border-teal-200">
                <span className="font-bold text-slate-700">Estimated Total (incl. VAT)</span>
                <span className="font-display font-extrabold text-slate-900">
                  {formatCurrency(estimatedTotal)} {form.currency}
                </span>
              </div>
            </div>
          </div>

          <Section title="Sign-off & Notes" subtitle="Shown on page two of the Word document">
            <Field label="Prepared by">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.preparedByName} onChange={set('preparedByName')} />
            </Field>
            <Field label="Prepared by — title">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.preparedByTitle} onChange={set('preparedByTitle')} />
            </Field>
            <Field label="Payment terms">
              <input className={inputClass} style={inputStyle} {...focusHandlers}
                placeholder="e.g. Within 30 days" value={form.paymentDays} onChange={set('paymentDays')} />
            </Field>
            <Field label="Terms & conditions" span>
              <textarea rows={3} className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.termsAndConditions} onChange={set('termsAndConditions')} />
            </Field>
            <Field label="Internal notes" span>
              <textarea rows={2} className={inputClass} style={inputStyle} {...focusHandlers}
                value={form.notes} onChange={set('notes')} />
            </Field>
          </Section>

          {formError && (
            <div
              className="my-4 px-4 py-3 rounded-xl text-sm font-medium"
              style={{ background: '#fee2e2', color: '#b91c1c' }}
            >
              {formError}
            </div>
          )}

          <div className="h-4" />
        </fieldset>
        </form>

        {/* Footer */}
        <div
          className="flex items-center justify-end gap-3 px-5 sm:px-6 py-4 shrink-0"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-full text-sm font-semibold text-slate-500 hover:bg-slate-100 transition-colors"
          >
            {readOnly ? 'Close' : 'Cancel'}
          </button>
          {!readOnly && (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="ets-btn-primary disabled:opacity-60 disabled:cursor-not-allowed"
            style={{ height: '42px' }}
          >
            {submitting ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Quotation'}
          </button>
          )}
        </div>
      </div>
    </>
  );
}