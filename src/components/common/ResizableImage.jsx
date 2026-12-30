import Image from '@tiptap/extension-image';
import { ReactNodeViewRenderer } from '@tiptap/react';
import ResizableImageComponent from './ResizableImageComponent';

const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (el) => {
          const attr = el.getAttribute('width');
          if (attr) return parseInt(attr, 10);
          const styleWidth = el.style.width;
          return styleWidth ? parseInt(styleWidth, 10) : null;
        },
        renderHTML: (attrs) => {
          if (!attrs.width) return {};
          return { width: attrs.width, style: `width: ${attrs.width}px` };
        },
      },
      align: {
        default: 'center',
        parseHTML: (el) => el.getAttribute('data-align') || 'center',
        renderHTML: (attrs) => {
          const align = attrs.align || 'center';
          if (align === 'left') {
            return { 'data-align': 'left', style: 'margin-left: 0; margin-right: auto;' };
          }
          if (align === 'right') {
            return { 'data-align': 'right', style: 'margin-left: auto; margin-right: 0;' };
          }
          return { 'data-align': 'center', style: 'margin-left: auto; margin-right: auto;' };
        },
      },
    };
  },
  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});

export default ResizableImage;