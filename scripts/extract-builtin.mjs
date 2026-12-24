import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBuiltinSources } from '../server/pdfExtractor.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_FILE = path.resolve(__dirname, '../server/builtin-nt532-data.json');

async function main() {
  console.log('[extract] Đang trích xuất toàn bộ slide NT532 từ thư mục LyThuyet...');
  const sources = await loadBuiltinSources(true);
  if (!sources || sources.length === 0) {
    throw new Error('Không tìm thấy tài liệu nào trong thư mục LyThuyet!');
  }

  await fs.writeFile(OUTPUT_FILE, JSON.stringify(sources, null, 2), 'utf-8');
  const stat = await fs.stat(OUTPUT_FILE);
  console.log(`\n[extract] Đã lưu ${sources.length} tài liệu vào ${OUTPUT_FILE} (${(stat.size / 1024).toFixed(1)} KB)`);
  for (const s of sources) {
    console.log(
      `  - [${s.id}] ${s.chapterLabel}: ${s.filename} | ${s.pageCount} trang | ${s.wordCount} từ${s.usedFallback ? ' (fallback)' : ''}`
    );
  }
}

main().catch((err) => {
  console.error('[extract] Lỗi:', err);
  process.exit(1);
});
