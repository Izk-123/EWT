import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  LayoutGrid,
  Rows3,
  Plus,
  RefreshCw,
  Edit2,
  Trash2,
  ChevronDown,
  Check,
  CircleAlert,
  Eye,
  Sparkles,
  FileText,
  Hash,
  Tag,
  AlignLeft,
  ArrowUpDown,
  EyeOff,
} from 'lucide-react';
import DOMPurify from 'dompurify';
import { useMilestones } from '../../context/MilestoneContext';
import RichTextEditor from '../../components/common/RichTextEditor';

const ICON = {
  search: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z" />,
  plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />,
  dots: <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />,
  trash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />,
  edit: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />,
  eye: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></>,
  x: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />,
  refresh: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />,
  sparkle: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 3l1.6 4.8L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.2L12 3zM5 16l.8 2.2L8 19l-2.2.8L5 22l-.8-2.2L2 19l2.2-.8L5 16zm14 0l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />,
  hash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />,
  tag: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5a1.99 1.99 0 011.414.586l6.707 6.707a2 2 0 010 2.828l-6.707 6.707a2 2 0 01-2.828 0l-6.707-6.707A1.99 1.99 0 013 12V7a4 4 0 014-4z" />,
  alignLeft: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h10" />,
  arrowUpDown: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />,
  eyeOff: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65" />,
};

function StatusPill({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
        active
          ? 'text-dashboard-success bg-dashboard-success-bg border border-dashboard-success-border'
          : 'text-dashboard-text-muted bg-dashboard-bg-sunken border border-dashboard-border-soft'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-dashboard-success' : 'bg-dashboard-text-faint'}`} />
      {active ? 'Active' : 'Hidden'}
    </span>
  );
}

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

// Rich text fields store HTML now — strip tags before truncating so card/table
// previews show plain readable text instead of raw markup.
function stripHtml(html = '') {
  return html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function truncate(str, len = 80) {
  const plain = stripHtml(str);
  if (!plain) return '—';
  return plain.length > len ? plain.slice(0, len) + '…' : plain;
}

// An HTML string like "<p></p>" or "<p><br></p>" is visually empty even
// though it's a non-empty string — check the stripped text instead.
function isRichTextEmpty(html) {
  return stripHtml(html).length === 0;
}

/* ─── Milestone Form Drawer ─── */
/* ─── Milestone Form Drawer (with image upload) ─── */
function MilestoneFormDrawer({ open, onClose, milestone, onSaved }) {
  const { createMilestone, updateMilestone } = useMilestones();
  const isEdit = !!milestone;

  const [form, setForm] = useState(() => ({
    index: '',
    tag: '',
    title: '',
    challenge: '',
    solution: '',
    impact: '',
    displayOrder: 0,
    active: true,
  }));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);

  useEffect(() => {
    if (milestone) {
      setForm({
        index: milestone.index || '',
        tag: milestone.tag || '',
        title: milestone.title || '',
        challenge: milestone.challenge || '',
        solution: milestone.solution || '',
        impact: milestone.impact || '',
        displayOrder: milestone.displayOrder ?? 0,
        active: milestone.active ?? true,
      });
      if (milestone.imageUrl) {
        setImagePreview(milestone.imageUrl);
      }
    } else {
      setForm({
        index: '',
        tag: '',
        title: '',
        challenge: '',
        solution: '',
        impact: '',
        displayOrder: 0,
        active: true,
      });
      setImagePreview(null);
    }
    setImageFile(null);
    setErr(null);
  }, [milestone, open]);

  if (!open) return null;

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.index.trim()) { setErr('Index is required (e.g. "01").'); return; }
    if (!form.tag.trim()) { setErr('Tag is required.'); return; }
    if (!form.title.trim()) { setErr('Title is required.'); return; }
    if (isRichTextEmpty(form.challenge)) { setErr('Challenge description is required.'); return; }
    if (isRichTextEmpty(form.solution)) { setErr('Solution description is required.'); return; }
    if (isRichTextEmpty(form.impact)) { setErr('Impact description is required.'); return; }

    setSubmitting(true);
    setErr(null);

    let result;
    if (isEdit) {
      // For update, if a new image is selected, send multipart; otherwise send JSON.
      if (imageFile) {
        const formData = new FormData();
        Object.entries(form).forEach(([k, v]) => {
          if (v !== undefined && v !== null) formData.append(k, String(v));
        });
        formData.append('image', imageFile);
        result = await updateMilestone(milestone.id, formData, true);
      } else {
        result = await updateMilestone(milestone.id, form);
      }
    } else {
      // Create always uses FormData if image present, else JSON.
      if (imageFile) {
        const formData = new FormData();
        Object.entries(form).forEach(([k, v]) => {
          if (v !== undefined && v !== null) formData.append(k, String(v));
        });
        formData.append('image', imageFile);
        result = await createMilestone(formData, true);
      } else {
        result = await createMilestone(form);
      }
    }

    setSubmitting(false);

    if (result.success) {
      onSaved(result.data);
      onClose();
    } else {
      setErr(result.error || 'Failed to save milestone.');
    }
  };

  const fieldSty = {
    border: '1.5px solid var(--color-dashboard-border)',
    background: 'var(--color-dashboard-bg-sunken)',
    color: 'var(--color-dashboard-text-secondary)',
  };
  const focusEvt = {
    onFocus: (e) => {
      e.currentTarget.style.borderColor = 'var(--color-dashboard-accent)';
      e.currentTarget.style.background = 'var(--color-dashboard-bg)';
    },
    onBlur: (e) => {
      e.currentTarget.style.borderColor = 'var(--color-dashboard-border)';
      e.currentTarget.style.background = 'var(--color-dashboard-bg-sunken)';
    },
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="fixed inset-y-0 right-0 z-50 w-full sm:w-[640px] max-w-full overflow-y-auto"
        style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
      >
        <form onSubmit={submit} className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-extrabold text-lg" style={{ color: 'var(--color-dashboard-text-primary)' }}>
              {isEdit ? `Edit ${milestone.index}` : 'New Milestone'}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg"
              style={{ color: 'var(--color-dashboard-text-faint)' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
            </button>
          </div>

          {/* ─── Image upload ─── */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Featured Image
            </span>
            <div className="flex items-center gap-3">
              <label
                className="flex items-center justify-center px-4 py-2 rounded-lg cursor-pointer border-2 border-dashed border-dashboard-border hover:border-dashboard-accent transition-colors"
                style={{ background: 'var(--color-dashboard-bg-sunken)' }}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <span className="text-sm font-semibold text-dashboard-text-secondary">
                  {imageFile ? imageFile.name : 'Choose Image'}
                </span>
              </label>
              {imagePreview && (
                <button
                  type="button"
                  onClick={removeImage}
                  className="text-xs font-bold text-dashboard-danger hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
            {imagePreview && (
              <div className="mt-2 rounded-lg overflow-hidden border border-dashboard-border-soft max-w-[200px]">
                <img src={imagePreview} alt="Preview" className="w-full h-auto" />
              </div>
            )}
          </div>

          {/* ─── Form fields ─── */}
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                Index <span className="text-dashboard-danger">*</span>
              </span>
              <input
                value={form.index}
                onChange={(e) => set('index', e.target.value)}
                placeholder="01"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldSty}
                {...focusEvt}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
                Display Order
              </span>
              <input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) => set('displayOrder', parseInt(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
                style={fieldSty}
                {...focusEvt}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Tag <span className="text-dashboard-danger">*</span>
            </span>
            <input
              value={form.tag}
              onChange={(e) => set('tag', e.target.value)}
              placeholder="Medical & Pharmaceutical"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
              style={fieldSty}
              {...focusEvt}
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Title <span className="text-dashboard-danger">*</span>
            </span>
            <input
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              placeholder="Bridging the Language Gap in Healthcare"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg outline-none transition-colors duration-150"
              style={fieldSty}
              {...focusEvt}
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Challenge <span className="text-dashboard-danger">*</span>
            </span>
            <RichTextEditor
              value={form.challenge}
              onChange={(html) => set('challenge', html)}
              placeholder="Describe the challenge…"
              showPreview={false}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Solution <span className="text-dashboard-danger">*</span>
            </span>
            <RichTextEditor
              value={form.solution}
              onChange={(html) => set('solution', html)}
              placeholder="Describe the solution…"
              showPreview={false}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Impact <span className="text-dashboard-danger">*</span>
            </span>
            <RichTextEditor
              value={form.impact}
              onChange={(html) => set('impact', html)}
              placeholder="Describe the impact…"
              showPreview={false}
            />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => set('active', e.target.checked)}
              className="w-4 h-4 rounded accent-dashboard-accent"
            />
            <span className="text-sm font-semibold" style={{ color: 'var(--color-dashboard-text-secondary)' }}>
              Active (visible on public site)
            </span>
          </label>

          {err && (
            <div
              className="px-3 py-2 rounded-lg text-xs font-medium"
              style={{
                background: 'var(--color-dashboard-danger-bg)',
                color: 'var(--color-dashboard-danger)',
                border: '1px solid var(--color-dashboard-danger-border)',
              }}
            >
              {err}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2 pb-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full text-sm font-semibold"
              style={{ color: 'var(--color-dashboard-text-muted)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="ets-btn-primary disabled:opacity-60"
              style={{ height: '42px' }}
            >
              {submitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Milestone'}
            </button>
          </div>
        </form>
      </div>
    </>
  );
}

/* ─── View Milestone Modal ─── */
function ViewMilestoneModal({ milestone, onClose }) {
  if (!milestone) return null;

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div
          className="rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6"
          style={{ background: 'var(--color-dashboard-bg)', boxShadow: 'var(--shadow-dashboard-card-hover)' }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between mb-5">
            <div>
              <div className="flex items-center gap-3">
                <span
                  className="font-mono text-lg font-extrabold"
                  style={{ color: 'var(--color-dashboard-accent-strong)' }}
                >
                  {milestone.index}
                </span>
                <span
                  className="text-xs font-bold px-2.5 py-1 rounded-full"
                  style={{
                    background: 'var(--color-dashboard-accent-light)',
                    color: 'var(--color-dashboard-accent-strong)',
                    border: '1px solid var(--color-dashboard-accent-border)',
                  }}
                >
                  {milestone.tag}
                </span>
                <StatusPill active={milestone.active} />
              </div>
              <h3 className="font-display font-extrabold text-xl mt-2" style={{ color: 'var(--color-dashboard-text-primary)' }}>
                {milestone.title}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-lg"
              style={{ color: 'var(--color-dashboard-text-faint)' }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
            </button>
          </div>

          <div className="space-y-4">
            {[
              { label: 'Challenge', value: milestone.challenge },
              { label: 'Solution', value: milestone.solution },
              { label: 'Impact', value: milestone.impact },
            ].map(({ label, value }) => (
              <div
                key={label}
                className="p-4 rounded-xl"
                style={{ background: 'var(--color-dashboard-bg-sunken)' }}
              >
                <p
                  className="text-[10px] font-bold uppercase mb-1.5"
                  style={{ color: 'var(--color-dashboard-text-faint)', letterSpacing: 'var(--letter-spacing-wide)' }}
                >
                  {label}
                </p>
                <div
                  className="article-rich-content text-sm"
                  style={{ color: 'var(--color-dashboard-text-secondary)', fontSize: '0.875rem' }}
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(value || '') }}
                />
              </div>
            ))}
          </div>

          <div
            className="mt-5 pt-4 flex items-center justify-between text-xs"
            style={{ borderTop: '1px solid var(--color-dashboard-border-soft)', color: 'var(--color-dashboard-text-faint)' }}
          >
            <span>Display order: {milestone.displayOrder}</span>
            <span>Created {formatDate(milestone.createdAt)}</span>
          </div>

          <button
            onClick={onClose}
            className="w-full mt-5 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors"
            style={{ color: 'var(--color-dashboard-text-muted)', border: '1.5px solid var(--color-dashboard-border)' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-dashboard-bg-hover)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            Close
          </button>
        </div>
      </div>
    </>
  );
}

/* ─── Main Page ─── */
export default function MilestonesManagementPage() {
  const {
    milestones,
    loading,
    error,
    fetchMilestones,
    deleteMilestone,
    toggleActive,
  } = useMilestones();

  const [view, setView] = useState('table');
  const [search, setSearch] = useState('');
  const [showActive, setShowActive] = useState(null);
  const [toast, setToast] = useState(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingMilestone, setEditingMilestone] = useState(null);
  const [viewingMilestone, setViewingMilestone] = useState(null);
  const [actioningId, setActioningId] = useState(null);

  useEffect(() => {
    fetchMilestones({ page: 1, limit: 100 });
  }, [fetchMilestones]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    let list = [...milestones];
    if (showActive !== null) {
      list = list.filter((m) => m.active === showActive);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter((m) => {
        const title = (m.title || '').toLowerCase();
        const tag = (m.tag || '').toLowerCase();
        const index = (m.index || '').toLowerCase();
        return title.includes(q) || tag.includes(q) || index.includes(q);
      });
    }
    return list.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  }, [milestones, showActive, search]);

  const stats = useMemo(() => {
    const total = milestones.length;
    const active = milestones.filter((m) => m.active).length;
    const hidden = milestones.filter((m) => !m.active).length;
    return { total, active, hidden };
  }, [milestones]);

  const openCreate = () => {
    setEditingMilestone(null);
    setDrawerOpen(true);
  };

  const openEdit = (m) => {
    setEditingMilestone(m);
    setDrawerOpen(true);
  };

  const handleSaved = () => {
    setToast({ type: 'success', message: 'Milestone saved successfully.' });
    fetchMilestones({ page: 1, limit: 100 });
  };

  const handleDelete = async (m) => {
    if (!window.confirm(`Delete milestone "${m.title}"? This cannot be undone.`)) return;
    setActioningId(m.id);
    const result = await deleteMilestone(m.id);
    setActioningId(null);
    if (result.success) {
      setToast({ type: 'success', message: `"${m.title}" deleted.` });
    } else {
      setToast({ type: 'error', message: result.error || 'Failed to delete.' });
    }
  };

  const handleToggleActive = async (m) => {
    setActioningId(m.id);
    const result = await toggleActive(m.id, m.active);
    setActioningId(null);
    if (result.success) {
      setToast({
        type: 'success',
        message: `"${m.title}" is now ${m.active ? 'hidden' : 'visible'}.`,
      });
    } else {
      setToast({ type: 'error', message: result.error || 'Failed to update status.' });
    }
  };

  const activeFilterCount = [search, showActive !== null].filter(Boolean).length;
  const clearFilters = () => {
    setSearch('');
    setShowActive(null);
  };

  return (
    <div className="max-w-[1280px] mx-auto space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-bold text-dashboard-accent-strong tracking-widest uppercase">
            Admin · Content
          </p>
          <h1 className="font-display font-extrabold text-[26px] lg:text-[30px] text-dashboard-text-primary tracking-tight mt-1">
            Milestones
          </h1>
          <p className="text-[13.5px] text-dashboard-text-muted mt-1.5 max-w-lg leading-relaxed">
            Manage case studies and milestones that appear on the public homepage.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => fetchMilestones({ page: 1, limit: 100 })}
            disabled={loading}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.4} />
            Refresh
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-dashboard-accent text-white font-display font-bold text-[13px] hover:bg-dashboard-accent-hover transition-all shadow-teal"
          >
            <Plus className="w-4 h-4" strokeWidth={2.6} />
            New Milestone
          </button>
        </div>
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div
          className={`flex items-start gap-3 p-4 rounded-xl border ${
            toast.type === 'success'
              ? 'bg-dashboard-success-bg border-dashboard-success-border'
              : 'bg-dashboard-danger-bg border-dashboard-danger-border'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="w-4.5 h-4.5 text-dashboard-success shrink-0 mt-0.5" strokeWidth={2.5} />
          ) : (
            <CircleAlert className="w-4.5 h-4.5 text-dashboard-danger shrink-0 mt-0.5" strokeWidth={2.4} />
          )}
          <p className={`text-[13px] font-semibold ${toast.type === 'success' ? 'text-dashboard-success' : 'text-dashboard-danger'}`}>
            {toast.message}
          </p>
        </div>
      )}

      {/* ── Stats ── */}
      <section className="grid grid-cols-3 gap-4">
        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-sky-bg flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-dashboard-sky" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.total}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Total Milestones</p>
        </div>
        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-accent-light flex items-center justify-center">
            <Eye className="w-4.5 h-4.5 text-dashboard-accent-strong" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.active}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Active (Visible)</p>
        </div>
        <div className="dashboard-card p-4">
          <span className="w-9 h-9 rounded-lg bg-dashboard-amber-bg flex items-center justify-center">
            <EyeOff className="w-4.5 h-4.5 text-dashboard-amber" strokeWidth={2.2} />
          </span>
          <p className="font-display font-extrabold text-[24px] text-dashboard-text-primary mt-3 tabular-nums leading-none">
            {stats.hidden}
          </p>
          <p className="text-[11.5px] text-dashboard-text-muted mt-1 font-semibold">Hidden</p>
        </div>
      </section>

      {/* ── Toolbar ── */}
      <section className="dashboard-card p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3.5">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-dashboard-text-faint absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={2.2} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, tag, or index…"
              className="w-full h-11 pl-10 pr-4 rounded-xl border-2 border-dashboard-border bg-dashboard-bg-sunken text-[13.5px] font-medium text-dashboard-text-primary outline-none transition-colors placeholder:text-dashboard-text-faint placeholder:font-normal focus:ring-4 focus:ring-dashboard-accent/15 focus:border-dashboard-accent"
            />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => setShowActive(null)}
              className={`h-9 px-3.5 rounded-lg text-[12.5px] font-bold transition-all ${
                showActive === null
                  ? 'bg-dashboard-accent text-white shadow-teal'
                  : 'bg-dashboard-bg-sunken text-dashboard-text-secondary hover:bg-dashboard-border-soft'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setShowActive(true)}
              className={`h-9 px-3.5 rounded-lg text-[12.5px] font-bold transition-all ${
                showActive === true
                  ? 'bg-dashboard-accent text-white shadow-teal'
                  : 'bg-dashboard-bg-sunken text-dashboard-text-secondary hover:bg-dashboard-border-soft'
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setShowActive(false)}
              className={`h-9 px-3.5 rounded-lg text-[12.5px] font-bold transition-all ${
                showActive === false
                  ? 'bg-dashboard-accent text-white shadow-teal'
                  : 'bg-dashboard-bg-sunken text-dashboard-text-secondary hover:bg-dashboard-border-soft'
              }`}
            >
              Hidden
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-dashboard-bg-sunken border border-dashboard-border-soft shrink-0">
            <button
              onClick={() => setView('grid')}
              aria-label="Grid view"
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                view === 'grid' ? 'bg-white shadow-sm text-dashboard-accent-strong' : 'text-dashboard-text-faint hover:text-dashboard-text-secondary'
              }`}
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={2.2} />
            </button>
            <button
              onClick={() => setView('table')}
              aria-label="Table view"
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                view === 'table' ? 'bg-white shadow-sm text-dashboard-accent-strong' : 'text-dashboard-text-faint hover:text-dashboard-text-secondary'
              }`}
            >
              <Rows3 className="w-4 h-4" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {activeFilterCount > 0 && (
          <div className="mt-3 pt-3 border-t border-dashboard-border-soft">
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full"
              style={{ color: 'var(--color-dashboard-danger)' }}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">{ICON.x}</svg>
              Clear filters
            </button>
          </div>
        )}
      </section>

      {/* ── Content ── */}
      {loading && milestones.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center">
          <RefreshCw className="w-7 h-7 text-dashboard-accent animate-spin" strokeWidth={2.2} />
          <p className="text-[13.5px] font-semibold text-dashboard-text-secondary mt-3">Loading milestones…</p>
        </div>
      ) : error ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <CircleAlert className="w-7 h-7 text-dashboard-danger" strokeWidth={2} />
          <p className="text-[13.5px] font-semibold text-dashboard-danger mt-3">{error}</p>
          <button
            onClick={() => fetchMilestones({ page: 1, limit: 100 })}
            className="ets-btn-primary mt-4"
            style={{ height: '38px' }}
          >
            Try Again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="dashboard-card p-16 flex flex-col items-center justify-center text-center">
          <span className="w-14 h-14 rounded-2xl bg-dashboard-bg-sunken flex items-center justify-center">
            <Sparkles className="w-6 h-6 text-dashboard-text-faint" strokeWidth={2} />
          </span>
          <p className="font-display font-bold text-[15px] text-dashboard-text-primary mt-4">No milestones found</p>
          <p className="text-[13px] text-dashboard-text-muted mt-1 max-w-xs">
            {search || showActive !== null ? 'Try adjusting your filters.' : 'Create your first milestone to showcase your work.'}
          </p>
          {search || showActive !== null ? (
            <button
              onClick={clearFilters}
              className="mt-4 text-sm font-bold px-4 py-2 rounded-full"
              style={{ color: 'var(--color-dashboard-accent-strong)', background: 'var(--color-dashboard-accent-light)' }}
            >
              Clear filters
            </button>
          ) : (
            <button
              onClick={openCreate}
              className="ets-btn-primary mt-4"
              style={{ height: '38px' }}
            >
              <Plus className="w-4 h-4" strokeWidth={2.6} />
              New Milestone
            </button>
          )}
        </div>
      ) : view === 'grid' ? (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((m) => (
            <div key={m.id} className="dashboard-card dashboard-card-hover p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono font-extrabold text-sm"
                    style={{ color: 'var(--color-dashboard-accent-strong)' }}
                  >
                    {m.index}
                  </span>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                    style={{
                      background: 'var(--color-dashboard-accent-light)',
                      color: 'var(--color-dashboard-accent-strong)',
                      border: '1px solid var(--color-dashboard-accent-border)',
                    }}
                  >
                    {m.tag}
                  </span>
                </div>
                <StatusPill active={m.active} />
              </div>

              <p className="font-display font-bold text-[15.5px] text-dashboard-text-primary mt-2 leading-snug">
                {m.title}
              </p>

              <p className="text-[12.5px] text-dashboard-text-muted mt-2 line-clamp-2">
                {truncate(m.challenge, 60)}
              </p>

              <div className="flex items-center gap-2 mt-4 pt-4 border-t border-dashboard-border-soft">
                <button
                  onClick={() => setViewingMilestone(m)}
                  className="h-9 px-3 rounded-lg border border-dashboard-border text-dashboard-text-secondary text-[12px] font-bold hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors inline-flex items-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" strokeWidth={2.4} /> View
                </button>
                <button
                  onClick={() => openEdit(m)}
                  className="h-9 px-3 rounded-lg border border-dashboard-border text-dashboard-text-secondary text-[12px] font-bold hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors inline-flex items-center gap-1.5"
                >
                  <Edit2 className="w-3.5 h-3.5" strokeWidth={2.4} /> Edit
                </button>
                <button
                  onClick={() => handleToggleActive(m)}
                  disabled={actioningId === m.id}
                  className={`h-9 px-3 rounded-lg text-[12px] font-bold transition-opacity disabled:opacity-50 ${
                    m.active
                      ? 'bg-dashboard-amber-bg text-dashboard-amber'
                      : 'bg-dashboard-accent-light text-dashboard-accent-strong'
                  }`}
                >
                  {m.active ? 'Hide' : 'Show'}
                </button>
                <button
                  onClick={() => handleDelete(m)}
                  disabled={actioningId === m.id}
                  className="h-9 w-9 rounded-lg bg-dashboard-danger-bg text-dashboard-danger flex items-center justify-center hover:opacity-80 transition-opacity disabled:opacity-50 shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={2.4} />
                </button>
              </div>
            </div>
          ))}
        </section>
      ) : (
        <section className="dashboard-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="border-b border-dashboard-border-soft bg-dashboard-bg-sunken">
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Index</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Tag</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Title</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Order</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase">Status</th>
                  <th className="px-5 py-3.5 text-[11px] font-bold text-dashboard-text-faint tracking-widest uppercase text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-dashboard-border-soft last:border-0 hover:bg-dashboard-bg-sunken transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <span
                        className="font-mono font-extrabold text-sm"
                        style={{ color: 'var(--color-dashboard-accent-strong)' }}
                      >
                        {m.index}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className="text-[12px] font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: 'var(--color-dashboard-accent-light)',
                          color: 'var(--color-dashboard-accent-strong)',
                          border: '1px solid var(--color-dashboard-accent-border)',
                        }}
                      >
                        {m.tag}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[13.5px] text-dashboard-text-primary truncate max-w-[280px]">
                        {m.title}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-[13px] text-dashboard-text-muted">{m.displayOrder}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusPill active={m.active} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setViewingMilestone(m)}
                          className="h-8 w-8 rounded-lg border border-dashboard-border text-dashboard-text-secondary flex items-center justify-center hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" strokeWidth={2.4} />
                        </button>
                        <button
                          onClick={() => openEdit(m)}
                          className="h-8 w-8 rounded-lg border border-dashboard-border text-dashboard-text-secondary flex items-center justify-center hover:border-dashboard-accent hover:text-dashboard-accent-strong transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" strokeWidth={2.4} />
                        </button>
                        <button
                          onClick={() => handleToggleActive(m)}
                          disabled={actioningId === m.id}
                          className={`h-8 px-3 rounded-lg text-[11.5px] font-bold transition-opacity disabled:opacity-50 ${
                            m.active
                              ? 'bg-dashboard-amber-bg text-dashboard-amber'
                              : 'bg-dashboard-accent-light text-dashboard-accent-strong'
                          }`}
                        >
                          {m.active ? 'Hide' : 'Show'}
                        </button>
                        <button
                          onClick={() => handleDelete(m)}
                          disabled={actioningId === m.id}
                          className="h-8 w-8 rounded-lg bg-dashboard-danger-bg text-dashboard-danger flex items-center justify-center hover:opacity-80 transition-opacity disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={2.4} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {filtered.length > 0 && (
        <p className="text-[12px] font-semibold text-dashboard-text-faint text-center">
          Showing {filtered.length} of {milestones.length} milestones
        </p>
      )}

      {/* ── Modals & Drawers ── */}
      <MilestoneFormDrawer
        open={drawerOpen}
        milestone={editingMilestone}
        onClose={() => setDrawerOpen(false)}
        onSaved={handleSaved}
      />

      {viewingMilestone && (
        <ViewMilestoneModal
          milestone={viewingMilestone}
          onClose={() => setViewingMilestone(null)}
        />
      )}

    </div>
  );
}