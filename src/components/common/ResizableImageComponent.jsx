import { NodeViewWrapper } from '@tiptap/react';
import { useCallback, useRef, useState } from 'react';

const ALIGN_ICONS = {
  left: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h10M4 18h13" />,
  center: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M7 12h10M5.5 18h13" />,
  right: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M10 12h10M7 18h13" />,
};
const TRASH_ICON = (
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M14.74 9l-.346 9m-4.788 0L9.26 9M19.228 5.79l-1.06 14.144A2.25 2.25 0 0115.926 22H8.074a2.25 2.25 0 01-2.242-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .397a48.108 48.108 0 013.478-.397m7.5 0V4.62c0-1.153-.93-2.09-2.083-2.121a51.964 51.964 0 00-3.334 0c-1.153.031-2.083.967-2.083 2.121v.397m7.5 0a48.667 48.667 0 00-7.5 0" />
);

function ToolbarBtn({ onClick, active, title, children, danger }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); onClick(); }}
      style={{
        width: 26, height: 26,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        borderRadius: 6,
        color: active ? '#fff' : 'rgba(255,255,255,0.65)',
        background: active ? 'rgba(255,255,255,0.18)' : 'transparent',
        border: 'none', cursor: 'pointer',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = danger ? 'rgba(220,60,50,0.35)' : 'rgba(255,255,255,0.14)'; e.currentTarget.style.color = '#fff'; }}
      onMouseLeave={(e) => { e.currentTarget.style.background = active ? 'rgba(255,255,255,0.18)' : 'transparent'; e.currentTarget.style.color = active ? '#fff' : 'rgba(255,255,255,0.65)'; }}
    >
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor">{children}</svg>
    </button>
  );
}

export default function ResizableImageComponent({ node, updateAttributes, selected, deleteNode }) {
  const { src, alt, title, width, align = 'center' } = node.attrs;
  const wrapperRef = useRef(null);
  const [resizing, setResizing] = useState(false);
  const [liveWidth, setLiveWidth] = useState(width);

  const startResize = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startWidth = wrapperRef.current?.offsetWidth || 300;
    setResizing(true);

    const onMove = (ev) => {
      const delta = ev.clientX - startX;
      const newWidth = Math.round(Math.max(80, Math.min(1200, startWidth + delta)));
      setLiveWidth(newWidth);
      updateAttributes({ width: newWidth });
    };
    const onUp = () => {
      setResizing(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [updateAttributes]);

  const handleDelete = useCallback(() => {
    if (window.confirm('Remove this image from the article?')) {
      deleteNode();
    }
  }, [deleteNode]);

  const marginLeft = align === 'right' ? 'auto' : align === 'center' ? 'auto' : 0;
  const marginRight = align === 'left' ? 'auto' : align === 'center' ? 'auto' : 0;

  return (
    <NodeViewWrapper
      as="div"
      className="rte-image-wrapper"
      style={{
        display: 'block',
        width: width ? `${width}px` : '100%',
        maxWidth: '100%',
        marginLeft,
        marginRight,
        position: 'relative',
        lineHeight: 0,
      }}
      ref={wrapperRef}
    >
      <img
        src={src}
        alt={alt || ''}
        title={title}
        draggable={false}
        style={{
          width: '100%',
          height: 'auto',
          display: 'block',
          borderRadius: 'var(--radius-lg)',
          outline: selected ? '2px solid var(--color-teal-500, #2a9fa4)' : 'none',
          outlineOffset: '2px',
        }}
      />

      {selected && (
        <div
          contentEditable={false}
          style={{
            position: 'absolute',
            top: -40,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            padding: '4px 5px',
            borderRadius: 9,
            background: 'var(--color-slate-900, #101c1f)',
            boxShadow: '0 4px 14px rgba(0,0,0,0.28)',
            whiteSpace: 'nowrap',
            zIndex: 5,
          }}
        >
          <ToolbarBtn title="Align left" active={align === 'left'} onClick={() => updateAttributes({ align: 'left' })}>{ALIGN_ICONS.left}</ToolbarBtn>
          <ToolbarBtn title="Align center" active={align === 'center'} onClick={() => updateAttributes({ align: 'center' })}>{ALIGN_ICONS.center}</ToolbarBtn>
          <ToolbarBtn title="Align right" active={align === 'right'} onClick={() => updateAttributes({ align: 'right' })}>{ALIGN_ICONS.right}</ToolbarBtn>
          <span style={{ width: 1, height: 16, background: 'rgba(255,255,255,0.2)', margin: '0 2px' }} />
          <ToolbarBtn title="Delete image" danger onClick={handleDelete}>{TRASH_ICON}</ToolbarBtn>
        </div>
      )}

      {selected && (
        <span
          onMouseDown={startResize}
          title="Drag to resize"
          style={{
            position: 'absolute',
            right: -7,
            bottom: -7,
            width: 15,
            height: 15,
            borderRadius: '50%',
            background: 'var(--color-teal-500, #2a9fa4)',
            border: '2px solid #fff',
            boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
            cursor: 'nwse-resize',
            zIndex: 5,
          }}
        />
      )}

      {resizing && (
        <span
          style={{
            position: 'absolute',
            top: -26,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '11px',
            fontWeight: 700,
            color: '#fff',
            background: 'var(--color-slate-900, #101c1f)',
            padding: '2px 7px',
            borderRadius: '4px',
            whiteSpace: 'nowrap',
            zIndex: 6,
          }}
        >
          {liveWidth}px
        </span>
      )}
    </NodeViewWrapper>
  );
}