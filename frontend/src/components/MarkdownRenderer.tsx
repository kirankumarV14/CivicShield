import React from 'react';

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="px-1 py-0.5 rounded-sm bg-subtle-bg text-primary text-body-sm">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split(/\r?\n/);
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];
  let listType: 'ul' | 'ol' | null = null;

  const flushList = (keyPrefix: string) => {
    if (!listType || listItems.length === 0) return;
    if (listType === 'ul') {
      elements.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 flex flex-col gap-xs font-body text-body-md text-on-surface">
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    } else {
      elements.push(
        <ol key={`${keyPrefix}-ol`} className="list-decimal pl-5 flex flex-col gap-xs font-body text-body-md text-on-surface">
          {listItems.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`empty-${idx}`);
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`h3-${idx}`);
      elements.push(
        <h3 key={idx} className="font-headline text-label-lg font-semibold text-primary pt-xs">
          {renderInline(line.slice(4))}
        </h3>
      );
    } else if (line.startsWith('## ')) {
      flushList(`h2-${idx}`);
      elements.push(
        <h2 key={idx} className="font-headline text-headline-sm text-primary pt-sm border-t border-border first:border-t-0 first:pt-0">
          {renderInline(line.slice(3))}
        </h2>
      );
    } else if (line.startsWith('# ')) {
      flushList(`h1-${idx}`);
      elements.push(
        <h2 key={idx} className="font-headline text-headline-sm text-primary pt-sm">
          {renderInline(line.slice(2))}
        </h2>
      );
    } else if (/^[-*]\s+/.test(line)) {
      if (listType === 'ol') flushList(`switch-ul-${idx}`);
      listType = 'ul';
      listItems.push(line.replace(/^[-*]\s+/, ''));
    } else if (/^\d+\.\s+/.test(line)) {
      if (listType === 'ul') flushList(`switch-ol-${idx}`);
      listType = 'ol';
      listItems.push(line.replace(/^\d+\.\s+/, ''));
    } else {
      flushList(`p-${idx}`);
      elements.push(
        <p key={idx} className="font-body text-body-md text-on-surface leading-relaxed">
          {renderInline(line)}
        </p>
      );
    }
  });

  flushList('end');

  return <div className="flex flex-col gap-sm">{elements}</div>;
}
