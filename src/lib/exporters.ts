import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { isStandaloneMode } from './standalone-api.ts';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export interface ReportSection {
  heading: string;
  body: string;
}

export async function exportToDocx(title: string, subtitle: string, sections: ReportSection[], filename = 'projelab-rapor.docx') {
  const children: Paragraph[] = [
    new Paragraph({
      text: title,
      heading: HeadingLevel.TITLE,
    }),
    new Paragraph({
      children: [new TextRun({ text: subtitle, italics: true, color: '475569' })],
      spacing: { after: 280 },
    }),
  ];

  for (const s of sections) {
    children.push(
      new Paragraph({
        text: s.heading,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
      }),
    );
    const lines = (s.body || 'Henüz içerik girilmedi.').split('\n');
    for (const line of lines) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: line })],
          spacing: { after: 100 },
        }),
      );
    }
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
  });
  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, filename);
}

export function exportToPdf(title: string, subtitle: string, sections: ReportSection[], filename = 'projelab-rapor.pdf') {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 54;

  // Normalize Turkish characters safely for built-in PDF Helvetica font when needed
  const clean = (s: string) =>
    s
      .replace(/ğ/g, 'g')
      .replace(/Ğ/g, 'G')
      .replace(/ş/g, 's')
      .replace(/Ş/g, 'S')
      .replace(/ı/g, 'i')
      .replace(/İ/g, 'I')
      .replace(/ç/g, 'c')
      .replace(/Ç/g, 'C')
      .replace(/ö/g, 'o')
      .replace(/Ö/g, 'O')
      .replace(/ü/g, 'u')
      .replace(/Ü/g, 'U');

  doc.setFontSize(18);
  doc.text(clean(title), margin, y, { maxWidth });
  y += 28;
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.text(clean(subtitle), margin, y, { maxWidth });
  y += 24;
  doc.setTextColor(20);

  for (const s of sections) {
    if (y > 740) {
      doc.addPage();
      y = 54;
    }
    doc.setFontSize(13);
    doc.text(clean(s.heading), margin, y, { maxWidth });
    y += 18;
    doc.setFontSize(10);
    const lines = doc.splitTextToSize(clean(s.body || 'Icerik girilmedi.'), maxWidth) as string[];
    for (const line of lines) {
      if (y > 760) {
        doc.addPage();
        y = 54;
      }
      doc.text(line, margin, y);
      y += 14;
    }
    y += 10;
  }

  doc.save(filename);
}

export function exportToExcel(rows: Array<Record<string, string | number>>, sheetName = 'Veriler', filename = 'projelab-tablo.xlsx') {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

export function exportToCsv(rows: Array<Record<string, string | number>>, filename = 'projelab-veri.csv') {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(','),
    ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, filename);
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function exportToPptx(
  title: string,
  subtitle: string,
  slides: Array<{ title: string; bullets: string[] }>,
  filename = 'projelab-sunum.pptx',
) {
  if (isStandaloneMode()) {
    const slideHtml = slides
      .map(
        (s, idx) => `<section class="slide">
  <div class="meta">Slayt ${idx + 2}</div>
  <h2>${escapeHtml(s.title)}</h2>
  <ul>${(s.bullets ?? []).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>
</section>`,
      )
      .join('\n');
    const html = `<!doctype html>
<html lang="tr"><head><meta charset="UTF-8"><title>${escapeHtml(title)}</title>
<style>body{font-family:system-ui,sans-serif;background:#0f172a;color:#0f172a;margin:0;padding:24px}
.slide{max-width:960px;aspect-ratio:16/9;margin:0 auto 24px;background:#fff;border-radius:16px;padding:48px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center}
.cover{background:#1d4ed8;color:#fff}.meta{font-size:12px;color:#64748b;margin-bottom:8px}h1{font-size:40px;margin:0 0 12px}h2{font-size:28px;margin:0 0 18px}ul{font-size:20px;line-height:1.6}@media print{body{background:#fff;padding:0}.slide{page-break-after:always;border:1px solid #cbd5e1}}</style>
</head><body>
<section class="slide cover"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(subtitle)}</p></section>
${slideHtml}
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, filename.replace(/\.pptx$/i, '.html'));
    return;
  }

  const res = await fetch('/api/export/pptx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, subtitle, slides }),
  });
  if (!res.ok) {
    throw new Error('PowerPoint dışa aktarımı başarısız oldu.');
  }
  const blob = await res.blob();
  triggerBlobDownload(blob, filename);
}

export function exportPosterPng(
  poster: { title: string; subtitle: string; problem: string; method: string; findings: string; conclusion: string; themeColor: string },
  filename = 'projelab-poster.png',
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1600;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = poster.themeColor || '#1D4ED8';
  ctx.fillRect(0, 0, canvas.width, 240);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText(poster.title.slice(0, 48), 60, 115);
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText(poster.subtitle.slice(0, 75), 60, 175);

  const boxes = [
    { heading: '1. Problem ve Amaç', body: poster.problem, x: 60, y: 290, w: 510, h: 560 },
    { heading: '2. Bilimsel Yöntem / Tasarım', body: poster.method, x: 630, y: 290, w: 510, h: 560 },
    { heading: '3. Bulgular ve Veriler', body: poster.findings, x: 60, y: 900, w: 510, h: 560 },
    { heading: '4. Sonuç ve Öneriler', body: poster.conclusion, x: 630, y: 900, w: 510, h: 560 },
  ];

  for (const box of boxes) {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.strokeRect(box.x, box.y, box.w, box.h);

    ctx.fillStyle = poster.themeColor || '#1D4ED8';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(box.heading, box.x + 28, box.y + 52);

    ctx.fillStyle = '#1E293B';
    ctx.font = '20px sans-serif';
    const words = (box.body || 'Bu bölüm için içerik girilmedi.').split(/\s+/);
    let line = '';
    let ly = box.y + 100;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > box.w - 56) {
        ctx.fillText(line, box.x + 28, ly);
        line = word;
        ly += 30;
        if (ly > box.y + box.h - 32) break;
      } else {
        line = test;
      }
    }
    if (line && ly <= box.y + box.h - 32) {
      ctx.fillText(line, box.x + 28, ly);
    }
  }

  ctx.fillStyle = '#64748B';
  ctx.font = '18px sans-serif';
  ctx.fillText('ProjeLab – Fikirden Geleceğe | Hayal Et, Araştır, Tasarla, Üret!', 60, 1540);

  canvas.toBlob((blob) => {
    if (blob) triggerBlobDownload(blob, filename);
  }, 'image/png');
}

export async function parseSpreadsheetFile(file: File): Promise<Array<Record<string, string | number>>> {
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  return XLSX.utils.sheet_to_json<Record<string, string | number>>(sheet);
}
