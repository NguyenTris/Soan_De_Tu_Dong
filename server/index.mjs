import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import app, { ensureSourcesLoaded } from './app.mjs';
import { DIST_DIR, LYTHUYET_DIR, PORT } from './config.mjs';

// Serve built SPA in local production mode
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

async function start() {
  console.log('[server] Khởi động NT532 Exam Studio Server...');
  const sources = await ensureSourcesLoaded(false);
  console.log(`[server] Đã nạp ${sources.length} tài liệu mặc định (LyThuyet: ${LYTHUYET_DIR})`);
  app.listen(PORT, () => {
    console.log(`[server] Backend đang chạy tại http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[server] Lỗi khởi động:', err);
  process.exit(1);
});
