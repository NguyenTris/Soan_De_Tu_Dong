import katex from 'katex';
import type { AttemptRecord, Exam } from '../types';
import { renderMathToHtml } from './mathText';

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getExamTypeLabel(type: Exam['examType']): string {
  switch (type) {
    case 'regular':
      return 'KIỂM TRA THƯỜNG XUYÊN';
    case 'midterm':
      return 'KIỂM TRA GIỮA KỲ';
    case 'final':
      return 'KIỂM TRA CUỐI KỲ';
    case 'review':
      return 'ĐỀ ÔN TẬP TRỌNG TÂM';
    default:
      return 'BÀI KIỂM TRA';
  }
}

function slugifyFilename(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'de-thi-nt532';
}

function formatPoints(pts: number): string {
  return Number(pts || 0).toFixed(2).replace(/\.00$/, '');
}

function buildKatexCssSnapshot(): string {
  const styles: string[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = sheet.cssRules;
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        if (rule.cssText.includes('.katex') || rule.cssText.includes('KaTeX')) {
          styles.push(rule.cssText);
        }
      }
    } catch {
      // Cross-origin stylesheet skipped
    }
  }
  return styles.join('\n');
}

function renderMathWordSafe(text: string): string {
  // For Word (.doc), keep readable unicode/plain formula formatting without complex SVG/MathML breakage
  return escapeHtml(String(text || ''))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:#f1f5f9;padding:1px 4px;border-radius:3px;">$1</code>')
    .replace(/\$([^$]+)\$/g, '<em>$1</em>')
    .replace(/\n/g, '<br/>');
}

function buildExamPrintHtml(exam: Exam, includeAnswers: boolean, attempt?: AttemptRecord | null): string {
  const katexCss = buildKatexCssSnapshot();
  const hasMcq = exam.mcqQuestions.length > 0;
  const hasEssay = exam.essayQuestions.length > 0;
  const mcqMap = new Map(attempt?.result.mcqResults.map((r) => [r.questionId, r]) || []);
  const essayMap = new Map(attempt?.result.essayResults.map((r) => [r.questionId, r]) || []);

  const mcqHtml = hasMcq
    ? `
    <section class="section">
      <h2>PHẦN I. TRẮC NGHIỆM (${formatPoints(exam.mcqTotalPoints)} điểm — ${exam.mcqQuestions.length} câu)</h2>
      ${exam.mcqQuestions
        .map((q) => {
          const res = mcqMap.get(q.id);
          return `
          <div class="question">
            <div class="q-header">
              <strong>Câu ${q.order}</strong> <span class="pts">(${formatPoints(q.maxPoints)} điểm)</span>:
              ${renderMathToHtml(q.question)}
            </div>
            <div class="options">
              ${q.options
                .map((opt) => {
                  const highlight = includeAnswers && opt.isCorrect ? 'opt-correct' : '';
                  const studentWrong = includeAnswers && res && res.selectedKey === opt.key && !opt.isCorrect ? 'opt-wrong' : '';
                  return `
                  <div class="option ${highlight} ${studentWrong}">
                    <span class="opt-key">${opt.key}.</span> ${renderMathToHtml(opt.text)}
                    ${includeAnswers && opt.isCorrect ? '<span class="badge-ok">✓ Đáp án đúng</span>' : ''}
                    ${includeAnswers && res && res.selectedKey === opt.key && !opt.isCorrect ? '<span class="badge-no">✗ Bạn chọn</span>' : ''}
                    ${includeAnswers && opt.explanation ? `<div class="exp">${renderMathToHtml(opt.explanation)}</div>` : ''}
                  </div>`;
                })
                .join('')}
            </div>
          </div>`;
        })
        .join('')}
    </section>`
    : '';

  const essayHtml = hasEssay
    ? `
    <section class="section">
      <h2>${hasMcq ? 'PHẦN II' : 'PHẦN I'}. TỰ LUẬN (${formatPoints(exam.essayTotalPoints)} điểm — ${exam.essayQuestions.length} câu)</h2>
      ${exam.essayQuestions
        .map((q) => {
          const res = essayMap.get(q.id);
          return `
          <div class="question">
            <div class="q-header">
              <strong>Câu ${q.order}</strong> <span class="pts">(${formatPoints(q.maxPoints)} điểm)</span>:
              ${renderMathToHtml(q.question)}
            </div>
            ${
              includeAnswers
                ? `
                ${
                  res?.studentAnswer
                    ? `<div class="student-ans"><strong>Bài làm của sinh viên (${formatPoints(res.earnedPoints)}/${formatPoints(res.maxPoints)} đ):</strong><br/>${escapeHtml(res.studentAnswer).replace(/\n/g, '<br/>')}</div>`
                    : ''
                }
                <div class="model-box">
                  <strong>Đáp án mẫu tham khảo:</strong><br/>
                  ${renderMathToHtml(q.modelAnswer)}
                </div>
                <table class="rubric-table">
                  <thead>
                    <tr>
                      <th style="width:52%;">Tiêu chí chấm điểm (Barem từng ý)</th>
                      <th style="width:14%;">Điểm tối đa</th>
                      ${res ? '<th style="width:12%;">Điểm đạt</th><th style="width:22%;">Nhận xét</th>' : ''}
                    </tr>
                  </thead>
                  <tbody>
                    ${q.rubric
                      .map((r) => {
                        const evalItem = res?.rubricEvaluation.find((e) => e.id === r.id);
                        return `
                        <tr>
                          <td>${renderMathToHtml(r.criterion)}</td>
                          <td style="text-align:center;">${formatPoints(r.points)}</td>
                          ${
                            res
                              ? `<td style="text-align:center;font-weight:700;">${formatPoints(evalItem?.earnedPoints || 0)}</td>
                                 <td>${escapeHtml(evalItem?.feedback || '')}</td>`
                              : ''
                          }
                        </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table>`
                : `
                <div class="answer-lines">
                  <div class="line"></div>
                  <div class="line"></div>
                  <div class="line"></div>
                  <div class="line"></div>
                  <div class="line"></div>
                </div>`
            }
          </div>`;
        })
        .join('')}
    </section>`
    : '';

  // Suppress unused katex import warning
  void katex;

  return `<!doctype html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(exam.title)}${includeAnswers ? ' - Đáp án & Barem' : ''}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css" />
  <style>
    ${katexCss}
    @page { size: A4; margin: 16mm 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Times New Roman", "Segoe UI", Arial, sans-serif;
      color: #0F172A;
      font-size: 12.5px;
      line-height: 1.5;
      margin: 0;
      padding: 0;
      background: #fff;
    }
    .doc-header {
      border-bottom: 2px solid #1E2640;
      padding-bottom: 10px;
      margin-bottom: 14px;
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }
    .school { font-size: 11px; text-transform: uppercase; letter-spacing: 0.4px; color: #334155; }
    .exam-title { font-size: 17px; font-weight: 800; color: #1E2640; margin: 4px 0 2px; }
    .exam-sub { font-size: 12px; color: #475569; }
    .meta-box {
      border: 1px solid #CBD5E1;
      border-radius: 6px;
      padding: 8px 12px;
      font-size: 11.5px;
      background: #F8FAFC;
      min-width: 210px;
    }
    .student-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      gap: 12px;
      border: 1px dashed #94A3B8;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 16px;
      font-size: 12px;
    }
    h2 {
      font-size: 13.5px;
      color: #1E2640;
      background: #EEF2F7;
      border-left: 4px solid #2563EB;
      padding: 6px 10px;
      margin: 16px 0 10px;
    }
    .question { margin-bottom: 14px; break-inside: avoid; page-break-inside: avoid; }
    .q-header { margin-bottom: 6px; }
    .pts { color: #2563EB; font-weight: 700; }
    .options { margin-left: 16px; }
    .option { margin: 4px 0; padding: 3px 6px; border-radius: 4px; }
    .opt-correct { background: #ECFDF5; border: 1px solid #6EE7B7; }
    .opt-wrong { background: #FFF1F2; border: 1px solid #FDA4AF; }
    .opt-key { font-weight: 700; margin-right: 4px; }
    .badge-ok { margin-left: 8px; font-size: 10.5px; font-weight: 700; color: #047857; }
    .badge-no { margin-left: 8px; font-size: 10.5px; font-weight: 700; color: #BE123C; }
    .exp { font-size: 11.2px; color: #334155; margin-top: 2px; padding-left: 16px; font-style: italic; }
    .model-box {
      background: #F8FAFC;
      border: 1px solid #CBD5E1;
      border-left: 3px solid #0F766E;
      padding: 8px 10px;
      margin: 6px 0 8px;
      font-size: 11.8px;
    }
    .student-ans {
      background: #EFF6FF;
      border: 1px solid #BFDBFE;
      padding: 8px 10px;
      margin: 6px 0;
      font-size: 11.8px;
    }
    .rubric-table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 11px; }
    .rubric-table th, .rubric-table td { border: 1px solid #CBD5E1; padding: 5px 7px; text-align: left; }
    .rubric-table th { background: #F1F5F9; color: #1E293B; }
    .answer-lines { margin: 8px 0 4px 12px; }
    .answer-lines .line { border-bottom: 1px dotted #94A3B8; height: 22px; }
    .footer-note {
      margin-top: 24px;
      border-top: 1px solid #CBD5E1;
      padding-top: 8px;
      text-align: center;
      font-size: 11px;
      color: #64748B;
    }
  </style>
</head>
<body>
  <div class="doc-header">
    <div>
      <div class="school">Trường Đại học Công nghệ Thông tin – ĐHQG-HCM (UIT)</div>
      <div class="exam-title">${escapeHtml(exam.title)}</div>
      <div class="exam-sub">${getExamTypeLabel(exam.examType)} ${includeAnswers ? '— BẢN ĐÁP ÁN & BAREM CHẤM ĐIỂM' : '— BẢN ĐỀ THI CHÍNH THỨC'}</div>
    </div>
    <div class="meta-box">
      <div><strong>Môn học:</strong> NT532 (IoT Nâng cao)</div>
      <div><strong>Thời gian:</strong> ${exam.durationMinutes} phút</div>
      <div><strong>Thang điểm:</strong> 10.0 điểm</div>
      ${attempt ? `<div><strong>Điểm đạt:</strong> <span style="color:#2563EB;font-weight:800;">${formatPoints(attempt.totalScore)}/10</span></div>` : ''}
    </div>
  </div>
  ${
    includeAnswers
      ? ''
      : `<div class="student-row">
          <div><strong>Họ và tên:</strong> ______________________________</div>
          <div><strong>MSSV:</strong> _______________</div>
          <div><strong>Lớp:</strong> __________</div>
        </div>`
  }
  ${mcqHtml}
  ${essayHtml}
  <div class="footer-note">
    — HẾT — &nbsp;|&nbsp; Xuất từ NT532 IoT Exam Studio &nbsp;|&nbsp; Nguồn sinh đề: ${escapeHtml(exam.engineLabel)}
  </div>
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { window.print(); }, 250);
    });
  </script>
</body>
</html>`;
}

export function exportExamPrintPDF(exam: Exam, includeAnswers: boolean, attempt?: AttemptRecord | null): void {
  const html = buildExamPrintHtml(exam, includeAnswers, attempt);
  const win = window.open('', '_blank', 'width=980,height=780');
  if (!win) {
    throw new Error('Trình duyệt đã chặn cửa sổ bật lên (pop-up). Vui lòng cho phép pop-up để in/xuất PDF.');
  }
  win.document.open();
  win.document.write(html);
  win.document.close();
}

export function exportExamWord(exam: Exam, includeAnswers: boolean): void {
  const hasMcq = exam.mcqQuestions.length > 0;
  const hasEssay = exam.essayQuestions.length > 0;

  const docBody = `
    <h1 style="color:#1E2640;font-size:18pt;margin-bottom:2pt;">${escapeHtml(exam.title)}</h1>
    <p style="color:#475569;margin-top:0;">
      <strong>Môn học:</strong> NT532 – Advanced Internet of Things Technology (UIT) &nbsp;|&nbsp;
      <strong>Thời gian:</strong> ${exam.durationMinutes} phút &nbsp;|&nbsp;
      <strong>Thang điểm:</strong> 10 điểm &nbsp;|&nbsp;
      <strong>Loại bản in:</strong> ${includeAnswers ? 'Đề kèm Đáp án & Barem' : 'Đề thi phát sinh viên'}
    </p>
    ${
      includeAnswers
        ? ''
        : `<p><strong>Họ và tên sinh viên:</strong> ................................................... &nbsp;&nbsp; <strong>MSSV:</strong> ........................</p>`
    }
    <hr/>
    ${
      hasMcq
        ? `<h2>PHẦN I. TRẮC NGHIỆM (${formatPoints(exam.mcqTotalPoints)} điểm — ${exam.mcqQuestions.length} câu)</h2>
          ${exam.mcqQuestions
            .map(
              (q) => `
              <p><strong>Câu ${q.order} (${formatPoints(q.maxPoints)} điểm):</strong> ${renderMathWordSafe(q.question)}</p>
              <ul style="list-style:none;padding-left:18pt;">
                ${q.options
                  .map(
                    (opt) => `
                    <li style="margin-bottom:3pt;${includeAnswers && opt.isCorrect ? 'color:#047857;font-weight:bold;' : ''}">
                      ${opt.key}. ${renderMathWordSafe(opt.text)}
                      ${includeAnswers && opt.isCorrect ? ' [ĐÚNG]' : ''}
                      ${includeAnswers && opt.explanation ? `<br/><span style="font-size:9.5pt;color:#475569;font-weight:normal;"><em>Giải thích:</em> ${renderMathWordSafe(opt.explanation)}</span>` : ''}
                    </li>`
                  )
                  .join('')}
              </ul>`
            )
            .join('')}`
        : ''
    }
    ${
      hasEssay
        ? `<h2>${hasMcq ? 'PHẦN II' : 'PHẦN I'}. TỰ LUẬN (${formatPoints(exam.essayTotalPoints)} điểm — ${exam.essayQuestions.length} câu)</h2>
          ${exam.essayQuestions
            .map(
              (q) => `
              <p><strong>Câu ${q.order} (${formatPoints(q.maxPoints)} điểm):</strong> ${renderMathWordSafe(q.question)}</p>
              ${
                includeAnswers
                  ? `<p style="background:#f8fafc;border-left:3px solid #2563EB;padding:6pt;"><strong>Đáp án mẫu:</strong> ${renderMathWordSafe(q.modelAnswer)}</p>
                    <table border="1" cellspacing="0" cellpadding="5" style="border-collapse:collapse;width:100%;font-size:10pt;">
                      <tr style="background:#eef2f7;">
                        <th align="left">Tiêu chí chấm điểm (Barem từng ý)</th>
                        <th style="width:80pt;">Điểm</th>
                      </tr>
                      ${q.rubric
                        .map(
                          (r) => `<tr><td>${renderMathWordSafe(r.criterion)}</td><td align="center">${formatPoints(r.points)}</td></tr>`
                        )
                        .join('')}
                    </table><br/>`
                  : `<p style="color:#94a3b8;">................................................................................................................<br/>................................................................................................................<br/>................................................................................................................</p>`
              }`
            )
            .join('')}`
        : ''
    }
    <p style="text-align:center;color:#64748b;margin-top:20pt;">— HẾT —</p>`;

  const html = `<!doctype html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="vi">
    <head><meta charset="utf-8"><title>${escapeHtml(exam.title)}</title>
    <style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.45;} h2{color:#1E2640;font-size:13pt;}</style>
    </head><body>${docBody}</body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugifyFilename(exam.title)}${includeAnswers ? '-dap-an' : '-de-thi'}.doc`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportExamMarkdown(exam: Exam, includeAnswers: boolean): void {
  const lines: string[] = [];
  lines.push(`# ${exam.title}`);
  lines.push('');
  lines.push(`- **Môn học:** NT532 – Advanced Internet of Things Technology`);
  lines.push(`- **Hình thức:** ${getExamTypeLabel(exam.examType)}`);
  lines.push(`- **Thời gian:** ${exam.durationMinutes} phút`);
  lines.push(`- **Thang điểm:** 10.0 điểm`);
  lines.push(`- **Phiên bản:** ${includeAnswers ? 'Đề thi kèm Đáp án & Barem' : 'Đề thi phát sinh viên'}`);
  lines.push('');
  lines.push('---');
  lines.push('');

  if (exam.mcqQuestions.length > 0) {
    lines.push(`## PHẦN I. TRẮC NGHIỆM (${formatPoints(exam.mcqTotalPoints)} điểm — ${exam.mcqQuestions.length} câu)`);
    lines.push('');
    for (const q of exam.mcqQuestions) {
      lines.push(`**Câu ${q.order}** *(${formatPoints(q.maxPoints)} điểm — ${q.topicName})*: ${q.question}`);
      lines.push('');
      for (const opt of q.options) {
        const marker = includeAnswers && opt.isCorrect ? ' ✅' : '';
        lines.push(`- **${opt.key}.** ${opt.text}${marker}`);
        if (includeAnswers && opt.explanation) {
          lines.push(`  - *Giải thích:* ${opt.explanation}`);
        }
      }
      lines.push('');
    }
  }

  if (exam.essayQuestions.length > 0) {
    const partLabel = exam.mcqQuestions.length > 0 ? 'PHẦN II' : 'PHẦN I';
    lines.push(`## ${partLabel}. TỰ LUẬN (${formatPoints(exam.essayTotalPoints)} điểm — ${exam.essayQuestions.length} câu)`);
    lines.push('');
    for (const q of exam.essayQuestions) {
      lines.push(`**Câu ${q.order}** *(${formatPoints(q.maxPoints)} điểm — ${q.topicName})*: ${q.question}`);
      lines.push('');
      if (includeAnswers) {
        lines.push(`> **Đáp án mẫu:** ${q.modelAnswer}`);
        lines.push('');
        lines.push('| Tiêu chí chấm điểm (Barem từng ý) | Điểm tối đa |');
        lines.push('| :--- | :---: |');
        for (const r of q.rubric) {
          lines.push(`| ${r.criterion} | ${formatPoints(r.points)} |`);
        }
        lines.push('');
      }
    }
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugifyFilename(exam.title)}${includeAnswers ? '-dap-an' : '-de-thi'}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
