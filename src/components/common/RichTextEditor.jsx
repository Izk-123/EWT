import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import { Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import LinkExtension from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import DOMPurify from 'dompurify';
import axios from 'axios';
import ResizableImage from './ResizableImage';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

/* ── Custom indent extension (paragraphs, headings, quotes) ─────── */
const Indent = Extension.create({
  name: 'indent',
  addOptions() {
    return { types: ['paragraph', 'heading', 'blockquote'], maxIndent: 8, step: 28 };
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        indent: {
          default: 0,
          parseHTML: (el) => {
            const ml = parseInt(el.style.marginLeft || '0', 10);
            return ml ? Math.round(ml / this.options.step) : 0;
          },
          renderHTML: (attrs) => {
            if (!attrs.indent) return {};
            return { style: `margin-left: ${attrs.indent * this.options.step}px` };
          },
        },
      },
    }];
  },
  addCommands() {
    return {
      indent: () => ({ tr, state, dispatch }) => {
        const { from, to } = state.selection;
        state.doc.nodesBetween(from, to, (node, pos) => {
          if (this.options.types.includes(node.type.name)) {
            const cur = node.attrs.indent || 0;
            if (cur < this.options.maxIndent) tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: cur + 1 });
          }
        });
        if (dispatch) dispatch(tr);
        return true;
      },
      outdent: () => ({ tr, state, dispatch }) => {
        const { from, to } = state.selection;
        state.doc.nodesBetween(from, to, (node, pos) => {
          if (this.options.types.includes(node.type.name)) {
            const cur = node.attrs.indent || 0;
            if (cur > 0) tr.setNodeMarkup(pos, undefined, { ...node.attrs, indent: cur - 1 });
          }
        });
        if (dispatch) dispatch(tr);
        return true;
      },
    };
  },
  // Tab / Shift-Tab: inside a list item, sink/lift the list item (standard
  // list-nesting behaviour); everywhere else, indent/outdent the current
  // block by one step. This makes indentation feel "flexible" and matches
  // what people expect from Word / Google Docs.
  addKeyboardShortcuts() {
    return {
      Tab: () => {
        if (this.editor.can().sinkListItem('listItem')) {
          return this.editor.commands.sinkListItem('listItem');
        }
        return this.editor.commands.indent();
      },
      'Shift-Tab': () => {
        if (this.editor.can().liftListItem('listItem')) {
          return this.editor.commands.liftListItem('listItem');
        }
        return this.editor.commands.outdent();
      },
    };
  },
});

/* ── Icons (16px, stroke-based, matches dashboard icon style) ──── */
const I = {
  bold: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 4h6a3.5 3.5 0 010 7H6V4zm0 7h7a3.5 3.5 0 010 7H6v-7z" />,
  italic: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 4h6M4 20h6M14 4l-4 16" />,
  underline: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 4v7a6 6 0 0012 0V4M4 20h16" />,
  h1: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6v12M11 6v12M4 12h7M16 8l3-2v10" />,
  h2: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6v12M11 6v12M4 12h7M15 8a2 2 0 114 0c0 1.5-4 3-4 6h4" />,
  h3: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6v12M11 6v12M4 12h7M15 7a2 2 0 013.9.7 1.8 1.8 0 01-1.4 1.8A1.9 1.9 0 0119 12a2 2 0 01-4 .5" />,
  ul: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />,
  ol: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 6h11M9 12h11M9 18h11M4 5h1v3M4 13h2l-2 2h2M4 18h2M4 20h2" />,
  quote: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M7 8c-1.7 0-3 1.3-3 3v3h3v-3H5c0-1.1.9-2 2-2V8zm10 0c-1.7 0-3 1.3-3 3v3h3v-3h-2c0-1.1.9-2 2-2V8z" />,
  hr: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12h16" />,
  alignLeft: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h10M4 18h13" />,
  alignCenter: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M7 12h10M5.5 18h13" />,
  alignRight: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M10 12h10M7 18h13" />,
  indent: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M10 12h10M10 18h10M4 10l3 2-3 2" />,
  outdent: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M10 12h10M10 18h10M7 10l-3 2 3 2" />,
  link: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9.5 14.5l5-5m-1-3.5l1.4-1.4a3.5 3.5 0 015 5L18.4 11m-3.9 3.9l-1.4 1.4a3.5 3.5 0 01-5-5l1.4-1.4" />,
  image: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M4 16l4.6-4.6a2 2 0 012.8 0L16 16m-2-2l1.6-1.6a2 2 0 012.8 0L20 14M14 8h.01M4 4h16a2 2 0 012 2v12a2 2 0 01-2 2H4a2 2 0 01-2-2V6a2 2 0 012-2z" />,
  undo: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 14L4 9l5-5M4 9h10a5 5 0 010 10h-1" />,
  redo: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 14l5-5-5-5M20 9H10a5 5 0 000 10h1" />,
  clear: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M6 6l12 12M6.5 18h11M9 6l1-2h4l1 2" />,
  eye: <><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6-10-6-10-6z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></>,
  maximize: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M8 3H5a2 2 0 00-2 2v3m12-5h3a2 2 0 012 2v3M3 16v3a2 2 0 002 2h3m10-5v3a2 2 0 01-2 2h-3" />,
  minimize: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 3v3a2 2 0 01-2 2H4M20 9h-3a2 2 0 01-2-2V4M4 15h3a2 2 0 012 2v3M15 20v-3a2 2 0 012-2h3" />,
  pencil: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />,
};

function Btn({ active, disabled, onClick, title, children, compact }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => { e.preventDefault(); onClick(); }}
      className={`${compact ? 'w-9 h-9' : 'w-8 h-8'} flex items-center justify-center rounded-lg shrink-0 transition-colors duration-150 disabled:opacity-30 disabled:cursor-not-allowed`}
      style={{
        color: active ? 'var(--color-dashboard-accent-strong, #2a9fa4)' : 'var(--color-dashboard-text-muted, #4a6970)',
        background: active ? 'var(--color-dashboard-accent-light, rgba(42,159,164,.1))' : 'transparent',
      }}
      onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = 'var(--color-dashboard-bg-hover, #f1f4f5)'; }}
      onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">{children}</svg>
    </button>
  );
}

function Divider() {
  return <span className="w-px h-5 mx-1 shrink-0" style={{ background: 'var(--color-dashboard-border, #e4eaec)' }} />;
}

/* ── Small popover for link / image URL entry ──────────────────── */
function InlinePopover({ open, onClose, onSubmit, placeholder, initialValue = '', submitLabel = 'Apply', anchor = 'top' }) {
  const [value, setValue] = useState(initialValue);
  const ref = useRef(null);

  useEffect(() => { if (open) setValue(initialValue); }, [open, initialValue]);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={ref}
      className={`absolute z-20 left-0 flex items-center gap-2 p-2 rounded-xl ${anchor === 'bottom' ? 'bottom-11 mb-2' : 'top-full mt-2'}`}
      style={{ background: 'var(--color-dashboard-bg, #fff)', border: '1px solid var(--color-dashboard-border, #e4eaec)', boxShadow: 'var(--shadow-lg)' }}
    >
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onSubmit(value); } if (e.key === 'Escape') onClose(); }}
        placeholder={placeholder}
        className="text-sm px-2.5 py-1.5 rounded-lg outline-none w-56 sm:w-64"
        style={{ border: '1px solid var(--color-dashboard-border, #e4eaec)', background: 'var(--color-dashboard-bg-sunken, #f8fafb)' }}
      />
      <button
        type="button"
        onClick={() => onSubmit(value)}
        className="text-xs font-bold px-3 py-1.5 rounded-lg text-white shrink-0"
        style={{ background: 'var(--color-dashboard-accent, #2a9fa4)' }}
      >
        {submitLabel}
      </button>
    </div>
  );
}

/* ── Responsive helper ───────────────────────────────────────────── */
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, [query]);
  return matches;
}

/* ── Word / character counter ────────────────────────────────────── */
function countWords(editor) {
  if (!editor) return { words: 0, chars: 0 };
  const text = editor.getText();
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return { words, chars: text.length };
}

/* ── Main editor ────────────────────────────────────────────────── */
export default function RichTextEditor({ value, onChange, placeholder = 'Write your article…', showPreview = true }) {
  const [linkOpen, setLinkOpen] = useState(false);
  const [imgUrlOpen, setImgUrlOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewOn, setPreviewOn] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [mobileTab, setMobileTab] = useState('edit'); // 'edit' | 'preview' — fullscreen mobile only
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const isDesktop = useMediaQuery('(min-width: 900px)');

  // Tracks the last HTML the editor itself emitted, so the external-sync effect
  // below doesn't fight with the user's own typing / cursor position.
  const lastEmittedRef = useRef(value);

  const uploadImage = useCallback(async (file) => {
    if (!file || !file.type?.startsWith('image/')) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await axios.post(`${API_URL}/articles/upload-image`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      editor.chain().focus().setImage({ src: data.url }).run();
    } catch (err) {
      alert(err?.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: false,
        underline: false,
      }),
      Underline,
      TextAlign.configure({ types: ['paragraph', 'heading'] }),
      Indent,
      LinkExtension.configure({ openOnClick: false, autolink: true }),
      ResizableImage.configure({ inline: false, HTMLAttributes: { loading: 'lazy' } }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      lastEmittedRef.current = html;
      onChange(html);
    },
    editorProps: {
      attributes: { class: 'article-rich-content rte-editable' },
      // Paste an image straight from the clipboard (e.g. a screenshot) —
      // uploads it and inserts it at the cursor, just like the toolbar button.
      handlePaste: (_view, event) => {
        const files = Array.from(event.clipboardData?.files || []).filter((f) => f.type?.startsWith('image/'));
        if (files.length) {
          event.preventDefault();
          files.forEach(uploadImage);
          return true;
        }
        return false;
      },
      // Drag an image file from the desktop straight into the editor.
      handleDrop: (_view, event, _slice, moved) => {
        if (moved) return false; // internal drag (moving existing content) — let ProseMirror handle it
        const files = Array.from(event.dataTransfer?.files || []).filter((f) => f.type?.startsWith('image/'));
        if (files.length) {
          event.preventDefault();
          files.forEach(uploadImage);
          return true;
        }
        return false;
      },
    },
  });

  // Keep editor content in sync when `value` changes externally (e.g. article data
  // arriving from the API after the drawer opens, or switching between articles).
  useEffect(() => {
    if (!editor) return;
    if (value !== undefined && value !== lastEmittedRef.current && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', false);
      lastEmittedRef.current = value;
    }
  }, [value, editor]);

  // Fullscreen: lock page scroll, allow Escape to exit.
  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') setFullscreen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [fullscreen]);

  // Clicking anywhere in the editor's blank space (below the last line, in the
  // padding, etc.) focuses the editor at the end so typing always works —
  // matches the behaviour people expect from Word / Google Docs / Notion.
  const focusEditorEnd = useCallback((e) => {
    if (e.target === e.currentTarget) {
      editor?.chain().focus('end').run();
    }
  }, [editor]);

  const wordCount = useMemo(() => countWords(editor), [editor, value]);

  if (!editor) return null;

  const handleSetLink = (url) => {
    setLinkOpen(false);
    if (!url) { editor.chain().focus().unsetLink().run(); return; }
    const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    editor.chain().focus().extendMarkRange('link').setLink({ href, target: '_blank' }).run();
  };

  const handleImageUrl = (url) => {
    setImgUrlOpen(false);
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
  };

  const runIndent = () => {
    if (editor.can().sinkListItem('listItem')) editor.chain().focus().sinkListItem('listItem').run();
    else editor.chain().focus().indent().run();
  };
  const runOutdent = () => {
    if (editor.can().liftListItem('listItem')) editor.chain().focus().liftListItem('listItem').run();
    else editor.chain().focus().outdent().run();
  };

  const toolbarAnchor = fullscreen ? 'bottom' : 'top';

  /* Shared toolbar buttons — rendered both inline (top) and fullscreen (bottom-docked) */
  const renderToolbar = (compact = false) => (
    <>
      <Btn compact={compact} title="Undo" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()}>{I.undo}</Btn>
      <Btn compact={compact} title="Redo" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()}>{I.redo}</Btn>
      <Divider />
      <Btn compact={compact} title="Bold (Ctrl+B)" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>{I.bold}</Btn>
      <Btn compact={compact} title="Italic (Ctrl+I)" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>{I.italic}</Btn>
      <Btn compact={compact} title="Underline (Ctrl+U)" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>{I.underline}</Btn>
      <Btn compact={compact} title="Clear formatting" onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}>{I.clear}</Btn>
      <Divider />
      <Btn compact={compact} title="Heading 1" active={editor.isActive('heading', { level: 1 })} onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>{I.h1}</Btn>
      <Btn compact={compact} title="Heading 2" active={editor.isActive('heading', { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>{I.h2}</Btn>
      <Btn compact={compact} title="Heading 3" active={editor.isActive('heading', { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>{I.h3}</Btn>
      <Divider />
      <Btn compact={compact} title="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>{I.ul}</Btn>
      <Btn compact={compact} title="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>{I.ol}</Btn>
      <Btn compact={compact} title="Quote" active={editor.isActive('blockquote')} onClick={() => editor.chain().focus().toggleBlockquote().run()}>{I.quote}</Btn>
      <Btn compact={compact} title="Horizontal rule" onClick={() => editor.chain().focus().setHorizontalRule().run()}>{I.hr}</Btn>
      <Divider />
      <Btn compact={compact} title="Align left" active={editor.isActive({ textAlign: 'left' })} onClick={() => editor.chain().focus().setTextAlign('left').run()}>{I.alignLeft}</Btn>
      <Btn compact={compact} title="Align center" active={editor.isActive({ textAlign: 'center' })} onClick={() => editor.chain().focus().setTextAlign('center').run()}>{I.alignCenter}</Btn>
      <Btn compact={compact} title="Align right" active={editor.isActive({ textAlign: 'right' })} onClick={() => editor.chain().focus().setTextAlign('right').run()}>{I.alignRight}</Btn>
      <Divider />
      <Btn compact={compact} title="Indent (Tab)" onClick={runIndent}>{I.indent}</Btn>
      <Btn compact={compact} title="Outdent (Shift+Tab)" onClick={runOutdent}>{I.outdent}</Btn>
      <Divider />
      <div className="relative">
        <Btn compact={compact} title="Insert link" active={editor.isActive('link')} onClick={() => setLinkOpen((o) => !o)}>{I.link}</Btn>
        <InlinePopover
          open={linkOpen}
          onClose={() => setLinkOpen(false)}
          onSubmit={handleSetLink}
          placeholder="https://example.com"
          initialValue={editor.getAttributes('link').href || ''}
          submitLabel={editor.isActive('link') ? 'Update' : 'Add'}
          anchor={toolbarAnchor}
        />
      </div>
      <div className="relative">
        <Btn compact={compact} title="Insert image" disabled={uploading} onClick={() => fileInputRef.current?.click()}>{I.image}</Btn>
      </div>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); setImgUrlOpen((o) => !o); }}
        className="text-[11px] font-bold px-2 py-1 rounded-md shrink-0"
        style={{ color: 'var(--color-dashboard-text-muted, #4a6970)' }}
      >
        via URL
      </button>
      <div className="relative">
        <InlinePopover
          open={imgUrlOpen}
          onClose={() => setImgUrlOpen(false)}
          onSubmit={handleImageUrl}
          placeholder="https://image-url.jpg"
          submitLabel="Insert"
          anchor={toolbarAnchor}
        />
      </div>
      {uploading && (
        <span className="text-[11px] font-semibold ml-1 shrink-0" style={{ color: 'var(--color-dashboard-accent-strong, #2a9fa4)' }}>
          Uploading…
        </span>
      )}
    </>
  );

  const editorPane = (
    <div
      className="rte-editor-pane"
      onClick={focusEditorEnd}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={() => setDragOver(false)}
      style={{
        background: 'var(--color-dashboard-bg, #fff)',
        outline: dragOver ? '2px dashed var(--color-dashboard-accent, #2a9fa4)' : 'none',
        outlineOffset: -2,
      }}
    >
      <EditorContent editor={editor} />
    </div>
  );

  const previewPane = (
    <div className="rte-preview-pane" style={{ background: 'var(--color-dashboard-bg-sunken, #f8fafb)' }}>
      <div className="flex items-center gap-2 px-4 pt-3 sm:px-5">
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--color-dashboard-text-faint, #9ab0b5)' }}>
          Live preview
        </span>
      </div>
      <div
        className="rte-preview article-rich-content"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(editor.getHTML()) }}
      />
    </div>
  );

  return (
    <div className="rte-wrapper">
      <style>{`
        .rte-editable { min-height: 260px; outline: none; padding: 1.1rem 1.2rem; cursor: text; }
        .rte-editable p.is-editor-empty:first-child::before {
          content: attr(data-placeholder);
          color: var(--color-dashboard-text-faint, #9ab0b5);
          float: left; height: 0; pointer-events: none;
        }
        .rte-editor-pane { min-height: 260px; cursor: text; transition: outline-color 0.15s; }
        .rte-preview { padding: 1.1rem 1.2rem 1.6rem; }
        .rte-toolbar { position: sticky; top: 0; z-index: 15; }
        .rte-image-wrapper { cursor: default; }
        .rte-editable hr {
          border: none; border-top: 2px solid var(--color-dashboard-border, #e4eaec);
          margin: 1.5rem 0; cursor: pointer;
        }
        .rte-editable hr.ProseMirror-selectednode { border-top-color: var(--color-teal-500, #2a9fa4); }

        .rte-toolbar-scroll {
          display: flex; align-items: center; gap: 0.125rem;
          overflow-x: auto; scrollbar-width: none;
        }
        .rte-toolbar-scroll::-webkit-scrollbar { display: none; }

        /* ── Fullscreen overlay ── */
        .rte-fullscreen-overlay {
          position: fixed; inset: 0; z-index: 999;
          display: flex; flex-direction: column;
          background: var(--color-dashboard-bg-canvas, #f6f8f9);
          animation: rte-fade-in 0.18s ease;
        }
        @keyframes rte-fade-in { from { opacity: 0; } to { opacity: 1; } }

        .rte-fullscreen-topbar {
          display: flex; align-items: center; justify-content: space-between;
          gap: 0.75rem; padding: 0.75rem 1rem;
          background: var(--color-dashboard-bg, #fff);
          border-bottom: 1px solid var(--color-dashboard-border, #e4eaec);
          box-shadow: var(--shadow-dashboard-card, 0 1px 2px rgba(16,28,31,.04));
          flex-shrink: 0;
        }
        .rte-fullscreen-title {
          display: flex; align-items: center; gap: 0.5rem;
          font-family: var(--font-family-heading, 'Nunito', sans-serif);
          font-weight: 800; font-size: 0.85rem;
          color: var(--color-dashboard-text-primary, #101c1f);
        }
        .rte-fullscreen-meta {
          font-size: 0.72rem; font-weight: 600;
          color: var(--color-dashboard-text-faint, #9ab0b5);
          white-space: nowrap;
        }

        .rte-fullscreen-mobile-tabs {
          display: none;
          border-bottom: 1px solid var(--color-dashboard-border, #e4eaec);
          background: var(--color-dashboard-bg, #fff);
        }
        .rte-fullscreen-mobile-tab {
          flex: 1; text-align: center; padding: 0.7rem 0;
          font-size: 0.78rem; font-weight: 700;
          color: var(--color-dashboard-text-faint, #9ab0b5);
          border-bottom: 2px solid transparent;
          background: none; border-top: none; border-left: none; border-right: none;
        }
        .rte-fullscreen-mobile-tab.is-active {
          color: var(--color-dashboard-accent-strong, #2a9fa4);
          border-bottom-color: var(--color-dashboard-accent, #2a9fa4);
        }

        .rte-fullscreen-panes {
          flex: 1; display: flex; overflow: hidden; min-height: 0;
        }
        .rte-fullscreen-panes .rte-editor-pane,
        .rte-fullscreen-panes .rte-preview-pane {
          flex: 1; overflow-y: auto; min-height: 0;
        }
        .rte-fullscreen-panes .rte-editor-pane { min-height: unset; }
        .rte-fullscreen-panes .rte-editable {
          min-height: 100%;
          max-width: 760px; margin: 0 auto;
          padding: 2.5rem 2rem 8rem;
        }
        .rte-fullscreen-panes .rte-preview-pane { border-left: 1px solid var(--color-dashboard-border, #e4eaec); }
        .rte-fullscreen-panes .rte-preview {
          max-width: 760px; margin: 0 auto;
          padding: 2.5rem 2rem 8rem;
        }

        .rte-fullscreen-dock {
          position: sticky; bottom: 0; left: 0; right: 0;
          padding: 0.6rem 0.75rem;
          padding-bottom: calc(0.6rem + env(safe-area-inset-bottom, 0px));
          background: var(--color-dashboard-bg, #fff);
          border-top: 1px solid var(--color-dashboard-border, #e4eaec);
          box-shadow: 0 -8px 24px rgba(16,28,31,0.08);
        }

        @media (max-width: 899px) {
          .rte-fullscreen-mobile-tabs { display: flex; }
          .rte-fullscreen-panes .rte-preview-pane { border-left: none; }
          .rte-fullscreen-panes .rte-editable,
          .rte-fullscreen-panes .rte-preview { padding: 1.5rem 1.1rem 6rem; }
        }
      `}</style>

      {/* ══════════════ NORMAL (inline) MODE ══════════════ */}
      {!fullscreen && (
        <>
          <div
            className="rte-toolbar flex items-center gap-0.5 p-2 rounded-t-xl"
            style={{ background: 'var(--color-dashboard-bg-sunken, #f8fafb)', border: '1.5px solid var(--color-dashboard-border, #e4eaec)', borderBottom: 'none' }}
          >
            <div className="rte-toolbar-scroll flex-1">
              {renderToolbar(false)}
            </div>
            <Divider />
            {showPreview && (
              <Btn title="Toggle preview" active={previewOn} onClick={() => setPreviewOn((p) => !p)}>{I.eye}</Btn>
            )}
            <Btn title="Fullscreen editor" onClick={() => setFullscreen(true)}>{I.maximize}</Btn>
          </div>

          <div style={{ border: '1.5px solid var(--color-dashboard-border, #e4eaec)', borderRadius: showPreview && previewOn ? 0 : '0 0 12px 12px', background: 'var(--color-dashboard-bg, #fff)' }}>
            {editorPane}
          </div>

          {showPreview && previewOn && (
            <div className="rounded-b-xl" style={{ border: '1.5px solid var(--color-dashboard-border, #e4eaec)', borderTop: '2px dashed var(--color-dashboard-border, #e4eaec)' }}>
              {previewPane}
            </div>
          )}

          <div className="flex items-center justify-between mt-1.5 px-0.5">
            <span className="text-[11px] font-medium" style={{ color: 'var(--color-dashboard-text-faint, #9ab0b5)' }}>
              {wordCount.words} words · {wordCount.chars} characters
            </span>
            <span className="text-[11px] font-medium hidden sm:inline" style={{ color: 'var(--color-dashboard-text-faint, #9ab0b5)' }}>
              Tip: drag &amp; drop or paste an image directly into the editor
            </span>
          </div>
        </>
      )}

      {/* Hidden file input shared by both modes */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f); e.target.value = ''; }}
      />

      {/* ══════════════ FULLSCREEN MODE (portal) ══════════════ */}
      {fullscreen && createPortal(
        <div className="rte-fullscreen-overlay">
          {/* Top bar */}
          <div className="rte-fullscreen-topbar">
            <div className="rte-fullscreen-title">
              <svg className="w-4 h-4" fill="none" stroke="var(--color-dashboard-accent-strong, #2a9fa4)" viewBox="0 0 24 24">{I.pencil}</svg>
              Editing Article Body
            </div>
            <div className="flex items-center gap-3">
              <span className="rte-fullscreen-meta hidden sm:inline">
                {wordCount.words} words · {wordCount.chars} characters
              </span>
              {showPreview && isDesktop && (
                <Btn title="Toggle preview" active={previewOn} onClick={() => setPreviewOn((p) => !p)}>{I.eye}</Btn>
              )}
              <Btn title="Minimize (Esc)" onClick={() => setFullscreen(false)}>{I.minimize}</Btn>
            </div>
          </div>

          {/* Mobile Edit/Preview tabs */}
          {showPreview && (
            <div className="rte-fullscreen-mobile-tabs">
              <button
                type="button"
                className={`rte-fullscreen-mobile-tab${mobileTab === 'edit' ? ' is-active' : ''}`}
                onClick={() => setMobileTab('edit')}
              >
                Edit
              </button>
              <button
                type="button"
                className={`rte-fullscreen-mobile-tab${mobileTab === 'preview' ? ' is-active' : ''}`}
                onClick={() => setMobileTab('preview')}
              >
                Preview
              </button>
            </div>
          )}

          {/* Editor / preview panes */}
          <div className="rte-fullscreen-panes">
            <div style={{ display: isDesktop || mobileTab === 'edit' ? 'block' : 'none', flex: 1, overflowY: 'auto', minHeight: 0 }}>
              {editorPane}
            </div>
            {showPreview && previewOn && (
              <div style={{ display: isDesktop || mobileTab === 'preview' ? 'block' : 'none', flex: 1, overflowY: 'auto', minHeight: 0 }}>
                {previewPane}
              </div>
            )}
          </div>

          {/* Bottom-docked floating toolbar */}
          <div className="rte-fullscreen-dock">
            <div className="rte-toolbar-scroll">
              {renderToolbar(true)}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}