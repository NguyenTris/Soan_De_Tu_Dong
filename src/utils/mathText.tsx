import katex from 'katex';

interface Segment {
  type: 'text' | 'inline-math' | 'display-math' | 'code' | 'bold';
  value: string;
}

function tokenizeRichMath(input: string): Segment[] {
  const segments: Segment[] = [];
  let text = String(input || '');
  let i = 0;

  while (i < text.length) {
    // Escaped dollar \$
    if (text[i] === '\\' && text[i + 1] === '$') {
      segments.push({ type: 'text', value: '$' });
      i += 2;
      continue;
    }

    // Inline code `...` (protects MQTT topics like `$share/...`)
    if (text[i] === '`') {
      const end = text.indexOf('`', i + 1);
      if (end !== -1) {
        segments.push({ type: 'code', value: text.slice(i + 1, end) });
        i = end + 1;
        continue;
      }
    }

    // Display math $$...$$
    if (text[i] === '$' && text[i + 1] === '$') {
      const end = text.indexOf('$$', i + 2);
      if (end !== -1) {
        segments.push({ type: 'display-math', value: text.slice(i + 2, end).trim() });
        i = end + 2;
        continue;
      }
    }

    // Inline math $...$ (avoid matching $share/... or prices like $100 without closing $)
    if (text[i] === '$') {
      const rest = text.slice(i + 1);
      // Skip known MQTT syntax like $share/ or $SYS/
      if (/^(share|SYS)\//.test(rest)) {
        segments.push({ type: 'text', value: '$' });
        i += 1;
        continue;
      }
      const nextChar = text[i + 1];
      if (nextChar && nextChar !== ' ' && nextChar !== '\n') {
        let end = i + 1;
        while (end < text.length) {
          if (text[end] === '\\' && text[end + 1] === '$') {
            end += 2;
            continue;
          }
          if (text[end] === '\n') {
            end = -1;
            break;
          }
          if (text[end] === '$' && text[end - 1] !== ' ') {
            break;
          }
          end += 1;
        }
        if (end !== -1 && end < text.length && text[end] === '$') {
          segments.push({ type: 'inline-math', value: text.slice(i + 1, end) });
          i = end + 1;
          continue;
        }
      }
    }

    // Bold **...**
    if (text[i] === '*' && text[i + 1] === '*') {
      const end = text.indexOf('**', i + 2);
      if (end !== -1 && end > i + 2) {
        segments.push({ type: 'bold', value: text.slice(i + 2, end) });
        i = end + 2;
        continue;
      }
    }

    // Plain text accumulation
    let j = i + 1;
    while (j < text.length) {
      const ch = text[j];
      if (ch === '$' || ch === '`' || (ch === '*' && text[j + 1] === '*') || (ch === '\\' && text[j + 1] === '$')) {
        break;
      }
      j += 1;
    }
    segments.push({ type: 'text', value: text.slice(i, j) });
    i = j;
  }

  return segments;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderMathToHtml(input: string): string {
  const lines = String(input || '').split('\n');
  return lines
    .map((line) => {
      const segments = tokenizeRichMath(line);
      return segments
        .map((seg) => {
          if (seg.type === 'display-math') {
            try {
              return katex.renderToString(seg.value, {
                displayMode: true,
                throwOnError: false,
                strict: false,
              });
            } catch {
              return `<code>$$${escapeHtml(seg.value)}$$</code>`;
            }
          }
          if (seg.type === 'inline-math') {
            try {
              return katex.renderToString(seg.value, {
                displayMode: false,
                throwOnError: false,
                strict: false,
              });
            } catch {
              return `<code>$${escapeHtml(seg.value)}$</code>`;
            }
          }
          if (seg.type === 'code') {
            return `<code class="inline-code">${escapeHtml(seg.value)}</code>`;
          }
          if (seg.type === 'bold') {
            return `<strong class="font-semibold text-slate-900">${renderMathToHtml(seg.value)}</strong>`;
          }
          return escapeHtml(seg.value);
        })
        .join('');
    })
    .join('<br/>');
}

export function MathText({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderMathToHtml(text) }}
    />
  );
}
