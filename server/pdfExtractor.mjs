import fs from 'node:fs/promises';
import path from 'node:path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';
import { BUILTIN_CHAPTER_MAP, DATA_DIR, LYTHUYET_DIR } from './config.mjs';

const CACHE_FILE = path.join(DATA_DIR, 'builtin-sources-cache.json');

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'can', 'will', 'all', 'into', 'more',
  'when', 'what', 'which', 'their', 'there', 'about', 'also', 'such', 'than',
  'then', 'each', 'only', 'using', 'used', 'based', 'over', 'some', 'very',
  'của', 'các', 'và', 'là', 'trong', 'cho', 'với', 'được', 'một', 'những',
  'này', 'khi', 'như', 'theo', 'trên', 'từ', 'hoặc', 'không', 'có', 'để',
  'về', 'tại', 'sẽ', 'đã', 'rất', 'nhiều', 'thì', 'nếu', 'còn', 'ra',
]);

function cleanText(raw) {
  return String(raw || '')
    .replace(/\u0000/g, ' ')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

export function extractKeywords(text, limit = 12) {
  const counts = new Map();
  const tokens = String(text || '')
    .toLowerCase()
    .match(/[a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\-]{3,}/gi);

  if (!tokens) return [];

  for (const raw of tokens) {
    const token = raw.toLowerCase().replace(/^-+|-+$/g, '');
    if (token.length < 3 || token.length > 28) continue;
    if (/^\d+$/.test(token)) continue;
    if (STOP_WORDS.has(token)) continue;
    counts.set(token, (counts.get(token) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

export async function extractPdfBuffer(buffer) {
  // Always convert Node Buffer to a plain Uint8Array backed by its slice
  const uint8 = new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const loadingTask = pdfjsLib.getDocument({
    data: uint8,
    verbosity: 0,
    useWorkerFetch: false,
    isEvalSupported: false,
    useSystemFonts: true,
  });

  const doc = await loadingTask.promise;
  const pageCount = doc.numPages;
  const pageTexts = [];

  for (let i = 1; i <= pageCount; i += 1) {
    try {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const lines = [];
      let currentLine = '';
      let lastY = null;

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 6) {
          if (currentLine.trim()) lines.push(currentLine.trim());
          currentLine = item.str;
        } else {
          currentLine += (currentLine && !currentLine.endsWith(' ') && !item.str.startsWith(' ') ? ' ' : '') + item.str;
        }
        lastY = y;
      }
      if (currentLine.trim()) lines.push(currentLine.trim());

      const pageStr = cleanText(lines.join('\n'));
      if (pageStr) {
        pageTexts.push(`[Trang ${i}]\n${pageStr}`);
      }
    } catch {
      // Skip unreadable page gracefully
    }
  }

  if (typeof doc.destroy === 'function') {
    await doc.destroy();
  }

  const fullText = cleanText(pageTexts.join('\n\n'));
  return {
    text: fullText,
    pageCount,
  };
}

export async function extractDocumentBuffer(buffer, filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.pdf') {
    const { text, pageCount } = await extractPdfBuffer(buffer);
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    return { text, pageCount, wordCount: words, fileType: 'pdf' };
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    const text = cleanText(result.value || '');
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const estPages = Math.max(1, Math.ceil(words / 350));
    return { text, pageCount: estPages, wordCount: words, fileType: 'docx' };
  }

  if (ext === '.md' || ext === '.txt') {
    const text = cleanText(buffer.toString('utf-8'));
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    const estPages = Math.max(1, Math.ceil(words / 350));
    return { text, pageCount: estPages, wordCount: words, fileType: ext.slice(1) };
  }

  throw new Error(`Định dạng tệp "${ext}" chưa được hỗ trợ. Chỉ nhận .pdf, .docx, .md, .txt.`);
}

async function readCacheFile() {
  try {
    const raw = await fs.readFile(CACHE_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeCacheFile(entries) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(CACHE_FILE, JSON.stringify(entries, null, 2), 'utf-8');
}

function makeSlugId(filename) {
  return (
    'builtin-' +
    filename
      .toLowerCase()
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  );
}

export async function loadBuiltinSources(forceReindex = false) {
  let filenames = [];
  try {
    const dirEntries = await fs.readdir(LYTHUYET_DIR, { withFileTypes: true });
    filenames = dirEntries
      .filter((entry) => entry.isFile() && /\.(pdf|docx|md|txt)$/i.test(entry.name))
      .map((entry) => entry.name);
  } catch (err) {
    console.warn(`[sources] Không đọc được thư mục LyThuyet (${LYTHUYET_DIR}): ${err.message}`);
    return [];
  }

  const cached = forceReindex ? [] : await readCacheFile();
  const cacheByFile = new Map(cached.map((item) => [item.filename, item]));

  const results = [];
  let cacheDirty = forceReindex;

  for (const filename of filenames) {
    const fullPath = path.join(LYTHUYET_DIR, filename);
    const stat = await fs.stat(fullPath);
    const meta = BUILTIN_CHAPTER_MAP[filename];

    const cachedItem = cacheByFile.get(filename);
    if (
      !forceReindex &&
      cachedItem &&
      cachedItem.size === stat.size &&
      cachedItem.mtimeMs === stat.mtimeMs &&
      cachedItem.text &&
      cachedItem.text.length > 0
    ) {
      results.push(cachedItem);
      continue;
    }

    cacheDirty = true;
    console.log(`[sources] Đang trích xuất: ${filename}...`);
    let text = '';
    let pageCount = 0;
    let wordCount = 0;
    let usedFallback = false;
    let fileType = path.extname(filename).toLowerCase().slice(1);

    try {
      const buffer = await fs.readFile(fullPath);
      const extracted = await extractDocumentBuffer(buffer, filename);
      text = extracted.text;
      pageCount = extracted.pageCount;
      wordCount = extracted.wordCount;
      fileType = extracted.fileType;
    } catch (err) {
      console.warn(`[sources] Lỗi trích xuất ${filename}: ${err.message}`);
    }

    if (text.length < 200 && meta?.fallbackSummary) {
      text = text
        ? `${text}\n\n[Tóm tắt chuẩn hóa từ bài giảng]\n${meta.fallbackSummary}`
        : `[Tóm tắt chuẩn hóa từ bài giảng]\n${meta.fallbackSummary}`;
      wordCount = text.split(/\s+/).filter(Boolean).length;
      usedFallback = true;
    }

    const keywords = extractKeywords(text, 12);
    const entry = {
      id: meta?.sourceId || makeSlugId(filename),
      filename,
      name: filename,
      order: meta?.order ?? 99,
      chapterLabel: meta?.chapterLabel || 'Tài liệu bổ sung',
      chapterTitle: meta?.chapterTitle || filename.replace(/\.[^.]+$/, ''),
      topicTag: meta?.topicTag || 'NT532',
      fileType,
      size: stat.size,
      mtimeMs: stat.mtimeMs,
      pageCount,
      wordCount,
      charCount: text.length,
      keywords,
      preview: text.slice(0, 420).replace(/\s+/g, ' ').trim(),
      text,
      usedFallback,
      isBuiltin: true,
      uploadedAt: new Date(stat.mtimeMs).toISOString(),
    };

    results.push(entry);
  }

  results.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.filename.localeCompare(b.filename));

  if (cacheDirty || results.length !== cached.length) {
    await writeCacheFile(results);
    console.log(`[sources] Đã lưu bộ nhớ đệm ${results.length} tài liệu NT532.`);
  }

  return results;
}
