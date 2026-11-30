function sanitizePdfAscii(input: string): string {
  return input
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E\n]/g, ' ');
}

function escapePdfString(text: string): string {
  return sanitizePdfAscii(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLines(text: string, maxChars: number): string[] {
  const paragraphs = sanitizePdfAscii(text).split(/\r?\n/);
  const result: string[] = [];

  for (const para of paragraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      result.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += ' ' + word;
      } else {
        result.push(current);
        current = word;
      }
    }
    if (current) {
      result.push(current);
    }
  }
  return result;
}

export interface PdfDocPayload {
  title: string;
  referenceNumber: string;
  date: string;
  category: string;
  issuingDepartment: string;
  legalStatusLabel: string;
  description: string;
  body: string;
}

export function generateOfficialPdfBuffer(doc: PdfDocPayload): Buffer {
  const pageLines: string[][] = [];
  const allLines: { text: string; bold?: boolean; size?: number }[] = [];

  allLines.push({ text: 'THE OSTOTCH GOVERNMENT - OFFICIAL PORTAL', bold: true, size: 11 });
  allLines.push({ text: '--------------------------------------------------------------------------', size: 10 });
  allLines.push({ text: '', size: 10 });
  for (const tLine of wrapLines(doc.title, 66)) {
    allLines.push({ text: tLine, bold: true, size: 14 });
  }
  allLines.push({ text: '', size: 10 });
  allLines.push({ text: `Reference Code: ${doc.referenceNumber}`, bold: true, size: 10 });
  allLines.push({ text: `Publication Date: ${doc.date}`, size: 10 });
  allLines.push({ text: `Classification: ${doc.category}`, size: 10 });
  allLines.push({ text: `Issuing Authority: ${doc.issuingDepartment}`, size: 10 });
  allLines.push({ text: `Legal Designation: ${doc.legalStatusLabel}`, bold: true, size: 10 });
  allLines.push({ text: '--------------------------------------------------------------------------', size: 10 });
  allLines.push({ text: '', size: 10 });
  allLines.push({ text: 'SUMMARY', bold: true, size: 11 });
  for (const sLine of wrapLines(doc.description, 82)) {
    allLines.push({ text: sLine, size: 10 });
  }
  allLines.push({ text: '', size: 10 });
  allLines.push({ text: 'OFFICIAL TEXT', bold: true, size: 11 });
  for (const bLine of wrapLines(doc.body, 82)) {
    allLines.push({ text: bLine, size: 10 });
  }
  allLines.push({ text: '', size: 10 });
  allLines.push({ text: '--------------------------------------------------------------------------', size: 10 });
  allLines.push({
    text: 'Issued via the Official Portal of the Ostotch Government (2026-2027).',
    size: 9,
  });

  // Paginate lines (approx 46 lines per page)
  const linesPerPage = 44;
  const lineStreams: string[] = [];

  for (let i = 0; i < allLines.length; i += linesPerPage) {
    const chunk = allLines.slice(i, i + linesPerPage);
    let stream = 'BT\n';
    let y = 745;
    for (const item of chunk) {
      const font = item.bold ? '/F2' : '/F1';
      const size = item.size ?? 10;
      stream += `${font} ${size} Tf\n`;
      stream += `1 0 0 1 54 ${y} Tm\n`;
      stream += `(${escapePdfString(item.text)}) Tj\n`;
      y -= size >= 13 ? 19 : 14;
    }
    const pageIndex = Math.floor(i / linesPerPage) + 1;
    const totalPages = Math.max(1, Math.ceil(allLines.length / linesPerPage));
    stream += `/F1 8 Tf\n1 0 0 1 54 34 Tm\n(${escapePdfString(
      `The Ostotch Government | Ref: ${doc.referenceNumber} | Page ${pageIndex} of ${totalPages}`
    )}) Tj\n`;
    stream += 'ET\n';
    lineStreams.push(stream);
    pageLines.push([]);
  }

  // Construct PDF objects
  // 1: Catalog, 2: Pages, 3: Font Regular, 4: Font Bold, then pairs of (Page, Content)
  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  const pageObjectIds: number[] = [];
  for (let i = 0; i < lineStreams.length; i++) {
    pageObjectIds.push(5 + i * 2);
  }
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjectIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjectIds.length} >>\nendobj\n`
  );
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n');

  for (let i = 0; i < lineStreams.length; i++) {
    const pageObjId = 5 + i * 2;
    const contentObjId = pageObjId + 1;
    const streamData = lineStreams[i];
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObjId} 0 obj\n<< /Length ${Buffer.byteLength(streamData, 'utf8')} >>\nstream\n${streamData}endstream\nendobj\n`
    );
  }

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}
