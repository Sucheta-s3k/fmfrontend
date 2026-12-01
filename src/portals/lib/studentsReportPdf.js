// Class-wide student progress report as a PDF (jsPDF is loaded on demand). Same look as the parent report.
const ORANGE = [249, 115, 22];
const DARK = [30, 41, 59];
const MUTED = [100, 116, 139];
const STATUS_COLOR = {
  Excellent: [22, 163, 74],
  'On Track': [37, 99, 235],
  'Needs Support': [217, 119, 6],
  'Needs Attention': [220, 38, 38],
};

export async function downloadStudentsReportPdf(students) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 40;
  let y = 0;

  const header = () => {
    doc.setFillColor(...ORANGE).rect(0, 0, W, 70, 'F');
    doc.setTextColor(255, 255, 255).setFont('helvetica', 'bold').setFontSize(18).text('FutureMinds AI', M, 32);
    doc.setFont('helvetica', 'normal').setFontSize(11).text('Student Progress Report', M, 52);
    doc.setFontSize(10).text(`Generated ${new Date().toLocaleDateString()}`, W - M, 52, { align: 'right' });
    y = 96;
  };
  const newPage = () => { doc.addPage(); y = M; };
  const ensure = (need) => { if (y + need > H - 50) newPage(); };
  const section = (title) => {
    ensure(40);
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(...ORANGE).text(title.toUpperCase(), M, y);
    y += 6;
    doc.setDrawColor(...ORANGE).setLineWidth(1).line(M, y, W - M, y);
    y += 18;
  };

  header();

  // Summary figures, computed from the roster being exported.
  const num = (v) => parseFloat(String(v)) || 0;
  const avg = (f) => Math.round(students.reduce((a, s) => a + num(f(s)), 0) / Math.max(1, students.length));
  const attention = students.filter((s) => /needs/i.test(s.status)).length;
  const stats = [
    ['Students', String(students.length)],
    ['Avg progress', `${avg((s) => s.overallProgress)}%`],
    ['Avg quiz score', `${avg((s) => s.avgQuiz)}%`],
    ['Needs attention', String(attention)],
  ];
  const gap = 12;
  const cardW = (W - M * 2 - gap * (stats.length - 1)) / stats.length;
  stats.forEach(([label, value], i) => {
    const x = M + i * (cardW + gap);
    doc.setFillColor(248, 250, 252).setDrawColor(226, 232, 240).roundedRect(x, y, cardW, 54, 8, 8, 'FD');
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...MUTED).text(label.toUpperCase(), x + 14, y + 20);
    doc.setFont('helvetica', 'bold').setFontSize(18).setTextColor(...DARK).text(value, x + 14, y + 42);
  });
  y += 54 + 26;

  // Roster table
  section('Class roster');
  const cols = [
    { h: 'Student', x: M, w: 150 },
    { h: 'Grade', x: M + 150, w: 130 },
    { h: 'Progress', x: M + 280, w: 150 },
    { h: 'Modules', x: M + 430, w: 70 },
    { h: 'Avg quiz', x: M + 500, w: 70 },
    { h: 'Streak', x: M + 570, w: 70 },
    { h: 'Last active', x: M + 640, w: 80 },
    { h: 'Status', x: M + 720, w: W - M * 2 - 720 },
  ];
  const tableHead = () => {
    doc.setFillColor(241, 245, 249).rect(M, y - 12, W - M * 2, 22, 'F');
    doc.setFont('helvetica', 'bold').setFontSize(9).setTextColor(...MUTED);
    cols.forEach((c) => doc.text(c.h.toUpperCase(), c.x + 6, y + 2));
    y += 22;
  };
  tableHead();
  students.forEach((s) => {
    if (y + 26 > H - 50) { newPage(); tableHead(); }
    doc.setFont('helvetica', 'bold').setFontSize(10).setTextColor(...DARK).text(String(s.name), cols[0].x + 6, y + 4);
    doc.setFont('helvetica', 'normal').setTextColor(...DARK);
    doc.text(doc.splitTextToSize(String(s.grade), cols[1].w - 10)[0], cols[1].x + 6, y + 4);
    const pct = Math.min(100, Math.max(0, num(s.overallProgress)));
    const bw = cols[2].w - 52;
    doc.setFillColor(226, 232, 240).roundedRect(cols[2].x + 6, y - 2, bw, 7, 3.5, 3.5, 'F');
    doc.setFillColor(...ORANGE).roundedRect(cols[2].x + 6, y - 2, Math.max(7, (bw * pct) / 100), 7, 3.5, 3.5, 'F');
    doc.setFont('helvetica', 'bold').text(`${pct}%`, cols[2].x + 6 + bw + 8, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.text(String(s.modules), cols[3].x + 6, y + 4);
    doc.text(String(s.avgQuiz), cols[4].x + 6, y + 4);
    doc.text(String(s.streak), cols[5].x + 6, y + 4);
    doc.text(String(s.lastActive), cols[6].x + 6, y + 4);
    doc.setFont('helvetica', 'bold').setTextColor(...(STATUS_COLOR[s.status] || DARK)).text(String(s.status), cols[7].x + 6, y + 4);
    y += 12;
    doc.setDrawColor(226, 232, 240).setLineWidth(0.5).line(M, y, W - M, y);
    y += 14;
  });

  // Per-student notes
  y += 6;
  section('Strengths and areas to improve');
  students.forEach((s) => {
    const w = W - M * 2 - 110;
    const strengths = doc.splitTextToSize(String(s.strengths || '-'), w);
    const improve = doc.splitTextToSize(String(s.areasToImprove || '-'), w);
    ensure(24 + (strengths.length + improve.length) * 12 + 14);
    doc.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(...DARK).text(String(s.name), M, y);
    y += 14;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold').setTextColor(22, 163, 74).text('Strengths', M, y);
    doc.setFont('helvetica', 'normal').setTextColor(...DARK).text(strengths, M + 110, y);
    y += strengths.length * 12 + 2;
    doc.setFont('helvetica', 'bold').setTextColor(217, 119, 6).text('To improve', M, y);
    doc.setFont('helvetica', 'normal').setTextColor(...DARK).text(improve, M + 110, y);
    y += improve.length * 12 + 14;
  });

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...MUTED)
      .text(`FutureMinds AI · Page ${i} of ${pages}`, W / 2, H - 24, { align: 'center' });
  }

  doc.save(`Student_Progress_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
}
