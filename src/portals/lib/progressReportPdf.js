// Builds the parent progress report as a real PDF (jsPDF is loaded on demand so it stays out of the main bundle).
export async function downloadProgressReportPdf(d) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  const ORANGE = [249, 115, 22];
  const DARK = [30, 41, 59];
  const MUTED = [100, 116, 139];
  let y = 0;

  const ensure = (need) => {
    if (y + need > H - 60) {
      doc.addPage();
      y = M;
    }
  };
  const section = (title) => {
    ensure(40);
    y += 14;
    doc.setFont('helvetica', 'bold').setFontSize(12).setTextColor(...ORANGE);
    doc.text(title.toUpperCase(), M, y);
    y += 6;
    doc.setDrawColor(...ORANGE).setLineWidth(1).line(M, y, W - M, y);
    y += 16;
  };
  const row = (label, value, color = DARK) => {
    ensure(18);
    doc.setFont('helvetica', 'normal').setFontSize(10.5).setTextColor(...MUTED).text(label, M, y);
    doc.setFont('helvetica', 'bold').setTextColor(...color).text(String(value), M + 150, y);
    y += 18;
  };
  // Label on its own line above a full-width bar, so long subject names never collide with the bar.
  const bar = (label, pct) => {
    ensure(34);
    const full = W - M * 2;
    doc.setFont('helvetica', 'normal').setFontSize(10.5).setTextColor(...DARK);
    const [name] = doc.splitTextToSize(String(label), full - 50);
    doc.text(name, M, y);
    doc.setFont('helvetica', 'bold').text(`${pct}%`, W - M, y, { align: 'right' });
    y += 7;
    doc.setFillColor(226, 232, 240).roundedRect(M, y, full, 7, 3.5, 3.5, 'F');
    const fill = Math.max(7, (full * Math.min(100, Math.max(0, pct))) / 100);
    doc.setFillColor(...ORANGE).roundedRect(M, y, fill, 7, 3.5, 3.5, 'F');
    y += 22;
  };

  // Header band
  doc.setFillColor(...ORANGE).rect(0, 0, W, 90, 'F');
  doc.setTextColor(255, 255, 255).setFont('helvetica', 'bold').setFontSize(20).text('FutureMinds AI', M, 42);
  doc.setFont('helvetica', 'normal').setFontSize(12).text('Parent Progress Report', M, 64);
  doc.setFontSize(10).text(`Generated ${new Date().toLocaleDateString()}`, W - M, 64, { align: 'right' });
  y = 120;

  doc.setTextColor(...DARK).setFont('helvetica', 'bold').setFontSize(18).text(d.childName, M, y);
  y += 18;
  doc.setFont('helvetica', 'normal').setFontSize(10.5).setTextColor(...MUTED)
    .text(`${d.gradeSection} · ${d.school}`, M, y);
  y += 6;

  section('Overview');
  row('Status', d.status, d.status === 'On Track' ? [22, 163, 74] : DARK);
  row('Last active', d.lastActive);

  section('Key performance indicators');
  row('Overall progress', `${d.overallProgress}% (+${d.overallChange}% this month)`);
  row('Module completion', `${d.modulesCompleted}/${d.totalModules} (${Math.round((d.modulesCompleted / d.totalModules) * 100)}%)`);
  row('Average quiz score', `${d.avgQuizScore}% (+${d.quizScoreChange}% this month)`);
  row('Learning streak', `${d.learningStreak} days`);

  section('Subject breakdown');
  d.subjects.forEach((s) => bar(s.name, s.progress));

  section('Needs attention');
  d.needsAttention.forEach((n) => {
    ensure(46);
    doc.setFont('helvetica', 'bold').setFontSize(10.5).setTextColor(...DARK).text(`${n.title} (${n.score}%)`, M, y);
    y += 14;
    doc.setFont('helvetica', 'normal').setTextColor(...MUTED);
    const lines = doc.splitTextToSize(String(n.subtitle || ''), W - M * 2);
    ensure(lines.length * 13);
    doc.text(lines, M, y);
    y += lines.length * 13 + 10;
  });

  section('Class position');
  row('Rank', `#${d.childRank}`);
  row('Vs class average', `${d.rankAboveAvgPercent}% above the class average of ${d.classAverage}%`);

  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal').setFontSize(9).setTextColor(...MUTED)
      .text(`FutureMinds AI · Page ${i} of ${pages}`, W / 2, H - 28, { align: 'center' });
  }

  doc.save(`${d.childName.replace(/\s+/g, '_')}_Progress_Report.pdf`);
}
