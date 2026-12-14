import { AgeGroup, AttendanceSession, Player } from '../types';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toPersianDigits(input: string | number | null | undefined): string {
  if (input === null || input === undefined) return '';
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function toEnglishDigits(input: string): string {
  let out = input;
  PERSIAN_DIGITS.forEach((pd, idx) => {
    out = out.replace(new RegExp(pd, 'g'), String(idx));
  });
  ARABIC_DIGITS.forEach((ad, idx) => {
    out = out.replace(new RegExp(ad, 'g'), String(idx));
  });
  return out;
}

export function formatToman(amount: number): string {
  const formatted = Math.max(0, Math.round(amount)).toLocaleString('en-US');
  return `${toPersianDigits(formatted)} تومان`;
}

export function formatNumberFa(num: number): string {
  return toPersianDigits(Math.round(num).toLocaleString('en-US'));
}

export function isValidIranMobile(value: string): boolean {
  const normalized = toEnglishDigits(value).replace(/\s|-/g, '');
  return /^09\d{9}$/.test(normalized);
}

export function isValidJalaliDate(value: string): boolean {
  const normalized = toEnglishDigits(value).trim();
  const match = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(normalized);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return year >= 1390 && year <= 1450 && month >= 1 && month <= 12 && day >= 1 && day <= 31;
}

export function getAgeGroupLabel(group: AgeGroup): string {
  switch (group) {
    case 'U10':
      return 'زیر ۱۰ سال';
    case 'U13':
      return 'نونهالان (۱۰ تا ۱۳)';
    case 'U16':
      return 'نوجوانان (۱۴ تا ۱۶)';
    case 'U19':
      return 'جوانان (۱۷ تا ۱۹)';
  }
}

export function getAgeGroupShortLabel(group: AgeGroup): string {
  switch (group) {
    case 'U10':
      return 'زیر ۱۰ سال';
    case 'U13':
      return 'نونهالان';
    case 'U16':
      return 'نوجوانان';
    case 'U19':
      return 'جوانان';
  }
}

export function calculatePlayerAttendance(playerId: string, sessions: AttendanceSession[]) {
  let present = 0;
  let late = 0;
  let absent = 0;
  let total = 0;

  for (const session of sessions) {
    const status = session.records[playerId];
    if (!status) continue;
    total += 1;
    if (status === 'present') present += 1;
    else if (status === 'late') late += 1;
    else if (status === 'absent') absent += 1;
  }

  const hasRecords = total > 0;
  const attendanceRate = hasRecords
    ? Math.min(100, Math.max(0, Math.round(((present + late * 0.7) / total) * 100)))
    : 0;
  return { present, late, absent, total, attendanceRate, hasRecords };
}

export function getNowJalaliDate(): string {
  try {
    const formatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(new Date());
  } catch {
    return '۱۴۰۵/۰۹/۲۵';
  }
}

export function getNowJalaliDateTime(): string {
  try {
    const datePart = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const timePart = new Intl.DateTimeFormat('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
    return `${datePart} — ساعت ${timePart}`;
  } catch {
    return '۱۴۰۵/۰۹/۲۵ — ساعت ۱۷:۳۰';
  }
}

export function generateTrackingCode(): string {
  const num = Math.floor(100000 + Math.random() * 899999);
  return `HZB-${toPersianDigits(num)}`;
}

export function exportPlayersToExcelCSV(players: Player[], sessions: AttendanceSession[]): void {
  const headers = [
    'نام و نام خانوادگی',
    'رده سنی',
    'پست بازی',
    'شماره موبایل',
    'سن',
    'قد (سانتی‌متر)',
    'وزن (کیلوگرم)',
    'اعتبار باقی‌مانده (روز)',
    'درصد حضور',
    'تعداد حاضر',
    'تعداد تأخیر',
    'تعداد غیبت',
    'برنامه تمرینی فعال',
  ];

  const rows = players.map((p) => {
    const stats = calculatePlayerAttendance(p.id, sessions);
    return [
      p.fullName,
      getAgeGroupLabel(p.ageGroup),
      p.position,
      toPersianDigits(p.phone),
      toPersianDigits(p.age),
      toPersianDigits(p.heightCm),
      toPersianDigits(p.weightKg),
      toPersianDigits(p.remainingDays),
      stats.hasRecords ? `${toPersianDigits(stats.attendanceRate)}٪` : 'ثبت نشده',
      toPersianDigits(stats.present),
      toPersianDigits(stats.late),
      toPersianDigits(stats.absent),
      p.program ? p.program.title : 'ثبت نشده',
    ];
  });

  const escapeCell = (val: string) => `"${String(val).replace(/"/g, '""')}"`;
  const csvContent =
    '\uFEFF' + [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'لیست-بازیکنان-آکادمی-حزباوی.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Downloads either the uploaded real PDF (dataUrl) or generates a clean valid PDF document
 * so the player's direct download button always produces a real openable .pdf file.
 */
export function downloadProgramPDF(player: Player): void {
  if (!player.program) return;

  if (player.program.dataUrl) {
    const link = document.createElement('a');
    link.href = player.program.dataUrl;
    link.download = player.program.fileName.endsWith('.pdf')
      ? player.program.fileName
      : `${player.program.fileName}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  // Generate a minimal valid PDF binary with ASCII summary so any PDF viewer opens it cleanly
  const safeTitle = `Hazbavi Football Academy Ahvaz - Weekly Program (${player.ageGroup})`;
  const safeMeta = `Player ID: ${player.id.toUpperCase()} | Jersey: #${player.jerseyNumber} | Period: ${player.remainingDays} days remaining`;
  const safeFile = `Program File: ${player.program.fileName}`;
  const lines = [
    safeTitle,
    '----------------------------------------------------------------',
    safeMeta,
    safeFile,
    ' ',
    'EVEN DAYS TRAINING SCHEDULE (Sat / Mon / Wed):',
    '1. Dynamic Warmup & Mobility Flow (15 min)',
    '2. Tactical Ball Mastery & First-Touch Rondo (25 min)',
    '3. Positional Finishing & Defensive Compactness (30 min)',
    '4. High-Intensity Interval Conditioning & Cool Down (20 min)',
    ' ',
    'Supervised by Mohammad Amin Hazbavi Football Academy - Ahvaz',
    'Complex: Soltan Manesh 16-Hectare Sports Ground',
    'Office: 09161160166 | 09904668094',
  ];

  const escapePdfText = (s: string) => s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  const streamLines = [
    'BT',
    '/F1 13 Tf',
    '50 760 Td',
    ...lines.map((line, i) => `${i === 0 ? '' : '0 -22 Td '}(${escapePdfText(line)}) Tj`),
    'ET',
  ].join('\n');

  const objects: string[] = [];
  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  objects.push(
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n'
  );
  objects.push(
    `4 0 obj\n<< /Length ${streamLines.length} >>\nstream\n${streamLines}\nendstream\nendobj\n`
  );
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = player.program.fileName.endsWith('.pdf')
    ? player.program.fileName
    : `${player.program.fileName}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
