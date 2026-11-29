import React, { useEffect, useRef } from 'react';

interface AutoTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  minRows?: number;
  maxHeightPx?: number;
}

export const AutoTextarea: React.FC<AutoTextareaProps> = ({
  minRows = 2,
  maxHeightPx = 240,
  value,
  onChange,
  className = '',
  style,
  ...rest
}) => {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, maxHeightPx);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeightPx ? 'auto' : 'hidden';
  }, [value, maxHeightPx]);

  return (
    <textarea
      ref={ref}
      rows={minRows}
      wrap="soft"
      value={value}
      onChange={onChange}
      style={{ overflowWrap: 'anywhere', ...style }}
      className={`w-full min-w-0 resize-none whitespace-pre-wrap break-words ${className}`}
      {...rest}
    />
  );
};
