import { useState, useEffect } from 'react';
import { useContactMessages, CONTACT_STATUS } from '../../context/ContactMessageContext';
import { Eye, Check, Reply, Archive, Trash2, X, ChevronLeft, RefreshCw, Mail, MailOpen } from 'lucide-react';

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

const STATUS_COLORS = {
  [CONTACT_STATUS.PENDING]: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', label: 'Pending' },
  [CONTACT_STATUS.READ]: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', label: 'Read' },
  [CONTACT_STATUS.REPLIED]: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', label: 'Replied' },
  [CONTACT_STATUS.ARCHIVED]: { bg: 'bg-slate-50', text: 'text-slate-500', border: 'border-slate-200', label: 'Archived' },
};

function StatusBadge({ status }) {
  const colors = STATUS_COLORS[status] || STATUS_COLORS[CONTACT_STATUS.PENDING];
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${colors.bg} ${colors.text} border ${colors.border}`}>
      {colors.label}
    </span>
  );
}

export default function InboxPage() {
  const {
    messages,
    loading,
    fetchMessages,
    getMessage,
    updateMessage,
    deleteMessage,
    markAsRead,
    markAsReplied,
    archiveMessage,
  } = useContactMessages();

  const [selectedId, setSelectedId] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [viewingMessage, setViewingMessage] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSelect = async (id) => {
    setSelectedId(id);
    const result = await getMessage(id);
    if (result.success) {
      setSelectedMessage(result.data);
      if (result.data.status === CONTACT_STATUS.PENDING) {
        await markAsRead(id);
        fetchMessages();
      }
    }
  };

  const handleView = async (id) => {
    const result = await getMessage(id);
    if (result.success) {
      setViewingMessage(result.data);
      if (result.data.status === CONTACT_STATUS.PENDING) {
        await markAsRead(id);
        fetchMessages();
      }
    }
  };

  const handleAction = async (action, id) => {
    let result;
    switch (action) {
      case 'read':
        result = await markAsRead(id);
        break;
      case 'replied':
        result = await markAsReplied(id);
        break;
      case 'archive':
        result = await archiveMessage(id);
        break;
      case 'delete':
        if (!window.confirm('Delete this message?')) return;
        result = await deleteMessage(id);
        break;
      default:
        return;
    }

    if (result.success) {
      setToast({ type: 'success', message: 'Message updated.' });
      fetchMessages();
      if (selectedId === id) {
        const refreshed = await getMessage(id);
        if (refreshed.success) setSelectedMessage(refreshed.data);
      }
      if (viewingMessage?.id === id) {
        const refreshed = await getMessage(id);
        if (refreshed.success) setViewingMessage(refreshed.data);
      }
    } else {
      setToast({ type: 'error', message: result.error });
    }
  };

  const sortedMessages = [...messages].sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  const pendingCount = messages.filter(m => m.status === CONTACT_STATUS.PENDING).length;

  return (
    <div className="max-w-[1280px] mx-auto space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[11.5px] font-bold text-dashboard-accent-strong tracking-widest uppercase">
            Admin · Communications
          </p>
          <h1 className="font-display font-extrabold text-[26px] lg:text-[30px] text-dashboard-text-primary tracking-tight mt-1">
            Inbox
          </h1>
          <p className="text-[13.5px] text-dashboard-text-muted mt-1.5 max-w-lg leading-relaxed">
            Contact messages from website visitors.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {pendingCount > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
              <Mail className="w-3.5 h-3.5" />
              {pendingCount} unread
            </span>
          )}
          <button
            onClick={() => fetchMessages()}
            disabled={loading}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white border-2 border-dashboard-border text-dashboard-text-primary font-display font-bold text-[13px] hover:bg-dashboard-bg-sunken hover:border-dashboard-accent transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} strokeWidth={2.4} />
            Refresh
          </button>
        </div>
      </div>

      {/* ── Toast ── */}
      {toast && (
        <div
          className={`flex items-center gap-3 p-4 rounded-xl border ${
            toast.type === 'success'
              ? 'bg-dashboard-success-bg border-dashboard-success-border'
              : 'bg-dashboard-danger-bg border-dashboard-danger-border'
          }`}
        >
          {toast.type === 'success' ? (
            <Check className="w-4.5 h-4.5 text-dashboard-success shrink-0" strokeWidth={2.5} />
          ) : (
            <X className="w-4.5 h-4.5 text-dashboard-danger shrink-0" strokeWidth={2.5} />
          )}
          <p className={`text-[13px] font-semibold ${toast.type === 'success' ? 'text-dashboard-success' : 'text-dashboard-danger'}`}>
            {toast.message}
          </p>
        </div>
      )}

      {/* ── Two-column layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ minHeight: '500px' }}>

        {/* ── Message List ── */}
        <div className="lg:col-span-1 dashboard-card overflow-hidden flex flex-col" style={{ maxHeight: '600px' }}>
          <div className="px-4 py-3 border-b border-dashboard-border-soft flex items-center justify-between bg-dashboard-bg-sunken">
            <span className="text-xs font-bold text-dashboard-text-muted uppercase tracking-wider">
              {sortedMessages.length} messages
            </span>
          </div>

          <div className="flex-1 overflow-y-auto">
            {loading && messages.length === 0 ? (
              <div className="flex items-center justify-center h-32">
                <RefreshCw className="w-5 h-5 text-dashboard-accent animate-spin" />
              </div>
            ) : sortedMessages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-center">
                <MailOpen className="w-8 h-8 text-dashboard-text-faint" />
                <p className="text-sm text-dashboard-text-muted mt-2">No messages yet</p>
              </div>
            ) : (
              sortedMessages.map((msg) => {
                const isSelected = selectedId === msg.id;
                const isUnread = msg.status === CONTACT_STATUS.PENDING;
                return (
                  <button
                    key={msg.id}
                    onClick={() => handleSelect(msg.id)}
                    className={`w-full text-left px-4 py-3 border-b border-dashboard-border-soft transition-all duration-150 hover:bg-dashboard-bg-hover ${
                      isSelected ? 'bg-dashboard-accent-light border-l-4 border-l-dashboard-accent' : ''
                    } ${isUnread ? 'bg-amber-50/50' : ''}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold bg-dashboard-accent-light text-dashboard-accent-strong">
                          {getInitials(msg.fullName || `${msg.firstName} ${msg.lastName}`)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm truncate ${isUnread ? 'font-bold text-dashboard-text-primary' : 'text-dashboard-text-secondary'}`}>
                            {msg.fullName || `${msg.firstName} ${msg.lastName}`}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-dashboard-text-faint truncate">
                              {formatDate(msg.createdAt)}
                            </span>
                            {isUnread && (
                              <span className="w-1.5 h-1.5 rounded-full bg-dashboard-accent-strong shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-dashboard-text-muted truncate mt-0.5 max-w-[150px]">
                            {msg.message?.slice(0, 60)}…
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={msg.status} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ── Message Detail ── */}
        <div className="lg:col-span-2 dashboard-card overflow-hidden flex flex-col" style={{ maxHeight: '600px' }}>
          {selectedMessage ? (
            <>
              {/* Header */}
              <div className="px-5 py-4 border-b border-dashboard-border-soft bg-dashboard-bg-sunken flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <p className="font-bold text-dashboard-text-primary truncate">
                      {selectedMessage.fullName || `${selectedMessage.firstName} ${selectedMessage.lastName}`}
                    </p>
                    <StatusBadge status={selectedMessage.status} />
                  </div>
                  <p className="text-sm text-dashboard-text-muted mt-0.5">
                    <a href={`mailto:${selectedMessage.email}`} className="text-dashboard-accent hover:underline">
                      {selectedMessage.email}
                    </a>
                    {selectedMessage.organisation && (
                      <span className="ml-2 text-dashboard-text-faint">· {selectedMessage.organisation}</span>
                    )}
                  </p>
                  <p className="text-xs text-dashboard-text-faint mt-1">
                    {formatDate(selectedMessage.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                  {selectedMessage.status === CONTACT_STATUS.PENDING && (
                    <button
                      onClick={() => handleAction('read', selectedMessage.id)}
                      className="p-2 rounded-lg hover:bg-dashboard-bg-hover text-dashboard-sky transition-colors"
                      title="Mark as read"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  )}
                  {selectedMessage.status !== CONTACT_STATUS.REPLIED && (
                    <button
                      onClick={() => handleAction('replied', selectedMessage.id)}
                      className="p-2 rounded-lg hover:bg-dashboard-bg-hover text-dashboard-success transition-colors"
                      title="Mark as replied"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                  )}
                  {selectedMessage.status !== CONTACT_STATUS.ARCHIVED && (
                    <button
                      onClick={() => handleAction('archive', selectedMessage.id)}
                      className="p-2 rounded-lg hover:bg-dashboard-bg-hover text-dashboard-amber transition-colors"
                      title="Archive"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleAction('delete', selectedMessage.id)}
                    className="p-2 rounded-lg hover:bg-dashboard-danger-bg text-dashboard-danger transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {/* Language info */}
                {(selectedMessage.sourceLanguage || selectedMessage.targetLanguage) && (
                  <div className="flex flex-wrap gap-3 mb-4 p-3 rounded-lg bg-dashboard-bg-sunken">
                    {selectedMessage.sourceLanguage && (
                      <div>
                        <span className="text-xs text-dashboard-text-faint font-semibold">Source:</span>
                        <span className="ml-1.5 text-sm text-dashboard-text-secondary font-medium">
                          {selectedMessage.sourceLanguage}
                        </span>
                      </div>
                    )}
                    {selectedMessage.targetLanguage && (
                      <div>
                        <span className="text-xs text-dashboard-text-faint font-semibold">Target:</span>
                        <span className="ml-1.5 text-sm text-dashboard-text-secondary font-medium">
                          {selectedMessage.targetLanguage}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* Message */}
                <div
                  className="prose prose-sm max-w-none"
                  style={{
                    color: 'var(--color-dashboard-text-secondary)',
                    lineHeight: '1.8',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}
                >
                  {selectedMessage.message}
                </div>

                {/* Attachments */}
                {selectedMessage.attachments && (
                  <div className="mt-4 p-3 rounded-lg bg-dashboard-bg-sunken">
                    <p className="text-xs font-bold text-dashboard-text-faint uppercase tracking-wider mb-1.5">Attachments</p>
                    <div className="flex flex-wrap gap-2">
                      {JSON.parse(selectedMessage.attachments).map((file, idx) => (
                        <span
                          key={idx}
                          className="text-xs px-2.5 py-1 rounded-full bg-white border border-dashboard-border-soft text-dashboard-text-secondary"
                        >
                          {file}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Admin Notes */}
                {selectedMessage.adminNotes && (
                  <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200">
                    <p className="text-xs font-bold text-amber-700 uppercase tracking-wider mb-1">Admin Notes</p>
                    <p className="text-sm text-amber-800">{selectedMessage.adminNotes}</p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-5 py-3 border-t border-dashboard-border-soft bg-dashboard-bg-sunken text-xs text-dashboard-text-faint flex justify-between">
                <span>ID: #{selectedMessage.id}</span>
                <span>Updated: {formatDate(selectedMessage.updatedAt)}</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
              <MailOpen className="w-12 h-12 text-dashboard-text-faint" strokeWidth={1.5} />
              <p className="text-dashboard-text-muted font-semibold mt-4">Select a message to read</p>
              <p className="text-sm text-dashboard-text-faint">Click on any message from the list</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
