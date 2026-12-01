import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown, ChevronRight, Circle, Cpu, Eye, FileText,
  Gamepad2, HelpCircle, Layers, Lock, MonitorPlay, PanelLeft, PlayCircle, Presentation, Users, X, Zap,
} from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { DashboardHeader } from '../components/DashboardHeader';
import { Footer } from '../components/Footer';
import { useApp } from '../../context/AppContext.jsx';
import ContentViewer from '../../components/content/ContentViewer.jsx';
import {
  getSortedAssets, getSortedChapters, getSortedSubtopics, getSortedUnits,
} from '../../data/courseData';
import { studentsData } from '../data/studentsData';

// ── Config ───────────────────────────────────────────────────────────────
const BASE_GRADES = ['6', '7', '8'];
const SECTIONS = [{ id: 'A', label: 'Section A', students: 42 }];
const SPECIFIC_KEY = 'futureminds_class_specific_completion_v1';

const TYPE_META = {
  video:      { label: 'Video',   Icon: PlayCircle, cls: 'text-purple-500' },
  summary:    { label: 'Summary', Icon: FileText,   cls: 'text-sky-500' },
  quiz:       { label: 'Quiz',    Icon: HelpCircle, cls: 'text-rose-500' },
  flashcards: { label: 'Cards',   Icon: Layers,     cls: 'text-indigo-500' },
  mindmap:    { label: 'Mindmap', Icon: Cpu,        cls: 'text-teal-500' },
  lab:        { label: 'Lab',     Icon: Zap,        cls: 'text-emerald-500' },
  game:       { label: 'Game',    Icon: Gamepad2,   cls: 'text-amber-500' },
};
const metaOf = (type) => TYPE_META[type] || { label: type, Icon: FileText, cls: 'text-slate-500' };

// ── Course helpers ───────────────────────────────────────────────────────
const unitsOf = (ch) => (ch ? getSortedUnits(ch) : []);
const subsOf = (un) => (un ? getSortedSubtopics(un) : []);
const assetsOf = (st) => (st ? getSortedAssets(st) : []);

/** Flat, ordered list of every asset in a chapter with its unit/subtopic. */
function flattenChapter(ch) {
  const out = [];
  for (const unit of unitsOf(ch)) {
    for (const subtopic of subsOf(unit)) {
      for (const asset of assetsOf(subtopic)) out.push({ asset, unit, subtopic });
    }
  }
  return out;
}

const unitAssetIds = (unit) => subsOf(unit).flatMap((s) => assetsOf(s).map((a) => a.id));

// ── Small UI pieces ──────────────────────────────────────────────────────
const Pill = ({ active, onClick, children, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
      active ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700'
    } ${className}`}
  >
    {children}
  </button>
);

const ProgressBar = ({ pct }) => (
  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
    <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
  </div>
);

const CheckBox = ({ checked, onClick, label }) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={checked}
    onClick={onClick}
    className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border-2 transition-all cursor-pointer ${
      checked ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600 hover:border-emerald-400'
    }`}
  >
    {checked && <Check className="w-3 h-3 stroke-[3]" />}
  </button>
);

function Modal({ children, onClose, wide }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${wide ? 'max-w-lg' : 'max-w-md'} max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-6`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────
export const TeacherStudentMaterialPage = () => {
  const { courseData, completedAssetIds, setAssetsCompleted, showToast } = useApp();

  const [grade, setGrade] = useState('6');
  const [sectionId, setSectionId] = useState('A');
  const [target, setTarget] = useState({ mode: 'all', ids: [] });
  const [chapterId, setChapterId] = useState(null);
  const [assetId, setAssetId] = useState(null);
  const [openUnits, setOpenUnits] = useState(() => new Set());
  const [openSubs, setOpenSubs] = useState(() => new Set());
  const [projector, setProjector] = useState(false);
  const [curriculumOpen, setCurriculumOpen] = useState(true);
  const [targetModal, setTargetModal] = useState(false);
  const [draftTarget, setDraftTarget] = useState(target);
  const [verifyOpen, setVerifyOpen] = useState(false);

  // Completions for "specific students" mode: { [studentId]: assetId[] }.
  const [specific, setSpecific] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SPECIFIC_KEY)) || {}; } catch { return {}; }
  });
  useEffect(() => {
    try { localStorage.setItem(SPECIFIC_KEY, JSON.stringify(specific)); } catch { /* ignore quota */ }
  }, [specific]);

  const section = SECTIONS.find((s) => s.id === sectionId) || SECTIONS[0];
  const targetLabel = target.mode === 'all'
    ? `Grade ${grade} - ${section.label} (All Students)`
    : `Grade ${grade} - ${section.label} (${target.ids.length} selected student${target.ids.length === 1 ? '' : 's'})`;

  // ── Course data for the chosen grade ───────────────────────────────────
  const allChapters = useMemo(() => getSortedChapters(courseData), [courseData]);
  const grades = useMemo(() => {
    const found = new Set(allChapters.map((c) => String(c.grade || '6')));
    return [...new Set([...BASE_GRADES, ...found])].sort((a, b) => Number(a) - Number(b));
  }, [allChapters]);
  const chapters = useMemo(() => allChapters.filter((c) => String(c.grade || '6') === grade), [allChapters, grade]);
  const chapter = chapters.find((c) => c.id === chapterId) || chapters[0] || null;
  const flat = useMemo(() => flattenChapter(chapter), [chapter]);
  const current = flat.find((f) => f.asset.id === assetId) || flat[0] || null;
  const currentIndex = current ? flat.indexOf(current) : -1;

  // ── Completion under the current target ────────────────────────────────
  const isDone = useCallback((id) => {
    if (target.mode === 'all') return completedAssetIds.has(id);
    return target.ids.length > 0 && target.ids.every((sid) => (specific[sid] || []).includes(id));
  }, [target, completedAssetIds, specific]);

  const setDone = useCallback((ids, done) => {
    if (!ids.length) return;
    if (target.mode === 'all') {
      setAssetsCompleted(ids, done);
    } else {
      setSpecific((prev) => {
        const next = { ...prev };
        for (const sid of target.ids) {
          const set = new Set(next[sid] || []);
          for (const id of ids) (done ? set.add(id) : set.delete(id));
          next[sid] = [...set];
        }
        return next;
      });
    }
    showToast(
      done ? 'Marked complete for students' : 'Completion removed for students',
      `Automatically synced ${ids.length} asset${ids.length === 1 ? '' : 's'} as ${done ? 'completed' : 'not completed'} for ${targetLabel}`,
      done ? 'success' : 'info',
    );
  }, [target, targetLabel, setAssetsCompleted, showToast]);

  const countDone = (ids) => ids.filter(isDone).length;
  const pctOf = (done, total) => (total ? Math.round((done / total) * 100) : 0);
  const chapterStats = (ch) => {
    const ids = flattenChapter(ch).map((f) => f.asset.id);
    const done = countDone(ids);
    return { done, total: ids.length, pct: pctOf(done, ids.length) };
  };

  // ── Selection / navigation ─────────────────────────────────────────────
  const selectAsset = useCallback((item) => {
    setAssetId(item.asset.id);
    setOpenUnits((p) => new Set(p).add(item.unit.id));
    setOpenSubs((p) => new Set(p).add(item.subtopic.id));
  }, []);

  const selectChapter = (ch) => {
    setChapterId(ch.id);
    const first = flattenChapter(ch)[0];
    setAssetId(first?.asset.id ?? null);
    setOpenUnits(new Set(first ? [first.unit.id] : []));
    setOpenSubs(new Set(first ? [first.subtopic.id] : []));
  };

  const changeGrade = (g) => {
    setGrade(g);
    setChapterId(null);
    setAssetId(null);
    setOpenUnits(new Set());
    setOpenSubs(new Set());
  };

  // Open the first unit/subtopic when a chapter is first shown.
  useEffect(() => {
    if (!current) return;
    setOpenUnits((p) => (p.size ? p : new Set([current.unit.id])));
    setOpenSubs((p) => (p.size ? p : new Set([current.subtopic.id])));
  }, [current]);

  const toggleIn = (setter, id) => setter((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  // Projector mode: hide the portal chrome (and the curriculum until asked); Esc leaves it.
  const enterProjector = () => { setProjector(true); setCurriculumOpen(false); };
  const exitProjector = useCallback(() => { setProjector(false); setCurriculumOpen(true); }, []);
  useEffect(() => {
    if (!projector) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') exitProjector(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [projector, exitProjector]);

  const openTargetModal = () => { setDraftTarget(target); setTargetModal(true); };
  const confirmTarget = () => { setTarget(draftTarget); setTargetModal(false); };
  const toggleDraftStudent = (id) => setDraftTarget((d) => ({
    mode: 'specific',
    ids: d.ids.includes(id) ? d.ids.filter((x) => x !== id) : [...d.ids, id],
  }));

  // ── Derived for the right-hand panel ───────────────────────────────────
  const siblings = current ? assetsOf(current.subtopic) : [];
  const siblingTabs = siblings.map((a, i) => {
    const sameType = siblings.filter((s) => s.type === a.type);
    const n = sameType.length > 1 ? ` ${sameType.indexOf(a) + 1}` : '';
    return { asset: a, label: `${metaOf(a.type).label}${n}`, i };
  });
  const subtopicIds = siblings.map((a) => a.id);
  const subtopicDone = countDone(subtopicIds);
  const currentDone = current ? isDone(current.asset.id) : false;
  const stats = chapter ? chapterStats(chapter) : { done: 0, total: 0, pct: 0 };

  const manifest = current ? {
    id: current.asset.id,
    type: current.asset.type,
    title: current.asset.title,
    description: current.asset.description || '',
    data: current.asset.data || {},
  } : null;

  const targetChip = target.mode === 'all' ? 'Entire Class' : `${target.ids.length} Student${target.ids.length === 1 ? '' : 's'}`;
  const chapterHidden = chapter && ['locked', 'draft'].includes(String(chapter.status || '').toLowerCase());

  // ── Render ─────────────────────────────────────────────────────────────
  const curriculum = chapter && (
    <aside className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600">Chapter {chapter.number || ''} Curriculum</span>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white font-display mt-1 leading-snug">{chapter.title}</h3>
        </div>
        <button type="button" onClick={() => setCurriculumOpen(false)} aria-label="Hide curriculum" title="Hide curriculum" className="text-slate-400 hover:text-emerald-600 cursor-pointer">
          <PanelLeft className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
        <div className="flex justify-between text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1.5">
          <span>Class Chapter Completion</span>
          <span className="text-emerald-600">{stats.done}/{stats.total} ({stats.pct}%)</span>
        </div>
        <ProgressBar pct={stats.pct} />
      </div>

      <div className="mt-4 space-y-2">
        {unitsOf(chapter).map((unit, ui) => {
          const ids = unitAssetIds(unit);
          const done = countDone(ids);
          const allDone = ids.length > 0 && done === ids.length;
          const open = openUnits.has(unit.id);
          return (
            <div key={unit.id} className="rounded-xl border border-slate-200/80 dark:border-slate-700/80">
              <div className="flex items-center gap-2 p-2.5">
                <span className="w-6 h-6 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold flex items-center justify-center flex-shrink-0">U{ui + 1}</span>
                <button type="button" onClick={() => toggleIn(setOpenUnits, unit.id)} className="flex-1 min-w-0 text-left cursor-pointer">
                  <p className="text-xs font-bold text-slate-800 dark:text-white truncate">{unit.title}</p>
                  <p className="text-[10px] text-slate-400">{done}/{ids.length} completed ({pctOf(done, ids.length)}%)</p>
                </button>
                <button type="button" onClick={() => toggleIn(setOpenUnits, unit.id)} aria-label={open ? 'Collapse unit' : 'Expand unit'} className="text-slate-400 cursor-pointer">
                  {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  disabled={!ids.length}
                  onClick={() => setDone(ids, !allDone)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-bold cursor-pointer disabled:opacity-40 ${
                    allDone ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" /> {allDone ? 'Unit Done' : 'Complete Unit'}
                </button>
              </div>

              {open && (
                <div className="px-2.5 pb-2.5 space-y-1">
                  {subsOf(unit).map((st) => {
                    const sAssets = assetsOf(st);
                    const sDone = countDone(sAssets.map((a) => a.id));
                    const sOpen = openSubs.has(st.id);
                    return (
                      <div key={st.id}>
                        <button type="button" onClick={() => toggleIn(setOpenSubs, st.id)} className="w-full flex items-center gap-2 py-1.5 text-left cursor-pointer">
                          {sOpen ? <ChevronDown className="w-3 h-3 text-slate-400" /> : <ChevronRight className="w-3 h-3 text-slate-400" />}
                          <span className="flex-1 min-w-0 text-[11px] font-semibold text-slate-700 dark:text-slate-300 truncate">{st.title}</span>
                          <span className="text-[10px] font-bold text-slate-400">{sDone}/{sAssets.length}</span>
                          {sAssets.length > 0 && sDone === sAssets.length
                            ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            : <Circle className="w-3.5 h-3.5 text-slate-300" />}
                        </button>
                        {sOpen && (
                          <div className="ml-4 space-y-1">
                            {sAssets.map((a) => {
                              const { Icon, label, cls } = metaOf(a.type);
                              const selected = current?.asset.id === a.id;
                              return (
                                <div key={a.id} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${selected ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'}`}>
                                  <button
                                    type="button"
                                    onClick={() => selectAsset({ asset: a, unit, subtopic: st })}
                                    className="flex-1 min-w-0 flex items-center gap-2 text-left cursor-pointer"
                                  >
                                    <Icon className={`w-3.5 h-3.5 flex-shrink-0 ${cls}`} />
                                    <span className="min-w-0">
                                      <span className="block text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">{a.title}</span>
                                      <span className="block text-[9px] text-slate-400">{label}</span>
                                    </span>
                                  </button>
                                  <CheckBox checked={isDone(a.id)} label={`Mark ${a.title} complete`} onClick={() => setDone([a.id], !isDone(a.id))} />
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );

  const lesson = (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 min-w-0">
      {current ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {!curriculumOpen && (
                <button type="button" onClick={() => setCurriculumOpen(true)} className="flex items-center gap-1 px-2 py-1 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 cursor-pointer mr-2">
                  <PanelLeft className="w-3 h-3" /> Show Curriculum
                </button>
              )}
              <span>{chapter.title}</span><ChevronRight className="w-3 h-3" />
              <span>{current.unit.title}</span><ChevronRight className="w-3 h-3" />
              <span className="text-emerald-600">{current.subtopic.title}</span>
            </nav>
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 text-[11px] font-bold text-emerald-700">
              <CheckCircle2 className="w-3 h-3" /> Topic Completed ({subtopicDone}/{subtopicIds.length})
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {siblingTabs.map(({ asset, label }) => {
              const active = asset.id === current.asset.id;
              const { Icon } = metaOf(asset.type);
              return (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => selectAsset({ asset, unit: current.unit, subtopic: current.subtopic })}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active ? 'bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                  }`}
                >
                  {isDone(asset.id) ? <Check className="w-3 h-3 text-emerald-500 stroke-[3]" /> : <Icon className="w-3 h-3" />} {label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-600">{metaOf(current.asset.type).label} Lesson</span>
              {currentDone && (
                <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-emerald-200 bg-emerald-50 text-[10px] font-bold text-emerald-700 align-middle">
                  <CheckCircle2 className="w-3 h-3" /> Completed in class ({targetLabel})
                </span>
              )}
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-display mt-1">{current.asset.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex <= 0}
                onClick={() => selectAsset(flat[currentIndex - 1])}
                className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold text-slate-500 disabled:opacity-40 hover:text-emerald-600 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" /> Prev
              </button>
              <button
                type="button"
                disabled={currentIndex >= flat.length - 1}
                onClick={() => selectAsset(flat[currentIndex + 1])}
                className="flex items-center gap-1 px-2 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-40 hover:text-emerald-600 cursor-pointer"
              >
                Next <ArrowRight className="w-3 h-3" />
              </button>
              <button
                type="button"
                onClick={() => setDone([current.asset.id], !currentDone)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold text-white shadow-sm cursor-pointer ${
                  currentDone ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-slate-700 hover:bg-emerald-600'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                {currentDone ? 'Completed for Students (Click to Undo)' : 'Mark Complete for Students'}
              </button>
            </div>
          </div>

          <div className="mt-5">
            <ContentViewer key={current.asset.id} manifest={manifest} />
          </div>
        </>
      ) : (
        <div className="py-16 text-center text-sm text-slate-400">No material has been added to this chapter yet.</div>
      )}
    </section>
  );

  const body = (
    <main className={`flex-1 p-6 md:p-8 w-full mx-auto space-y-6 ${projector ? 'max-w-[1600px]' : 'max-w-7xl'}`}>
      {/* Header */}
      <div className="bg-white/70 dark:bg-slate-900/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-900/20 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                <MonitorPlay className="w-3 h-3" /> Classroom Teaching &amp; Student Material
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500">Auto-Syncs with Student Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white font-display mt-3">Student Material &amp; Classroom Mode</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2">
              Present videos, quizzes, games, labs, and summaries in class. Marking any material complete here automatically marks it complete for your students.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-slate-800">
                {grades.map((g) => <Pill key={g} active={g === grade} onClick={() => changeGrade(g)}>Grade {g}</Pill>)}
              </div>
              <div className="relative">
                <select
                  value={sectionId}
                  onChange={(e) => setSectionId(e.target.value)}
                  aria-label="Section"
                  className="appearance-none pl-3 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.label} ({s.students} Students)</option>)}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              <button
                type="button"
                onClick={openTargetModal}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-900/20 text-xs font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" /> Target: {targetChip}
              </button>
            </div>
            <div className="flex items-center gap-3">
              {projector ? (
                <button type="button" onClick={exitProjector} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer">
                  <Presentation className="w-3.5 h-3.5" /> Exit Projector Mode
                </button>
              ) : (
                <button type="button" onClick={enterProjector} className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-400 cursor-pointer">
                  <Presentation className="w-3.5 h-3.5" /> Projector Mode
                </button>
              )}
              <button type="button" onClick={() => setVerifyOpen(true)} className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-purple-200 bg-purple-50 dark:bg-purple-900/20 text-xs font-bold text-purple-700 hover:bg-purple-100 cursor-pointer">
                <Eye className="w-3.5 h-3.5" /> Verify as Student
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter tabs */}
      {chapters.length > 0 ? (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {chapters.map((ch) => {
            const s = chapterStats(ch);
            const active = chapter?.id === ch.id;
            const hidden = ['locked', 'draft'].includes(String(ch.status || '').toLowerCase());
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => selectChapter(ch)}
                className={`flex items-center gap-3 min-w-[210px] max-w-[260px] text-left px-4 py-3 rounded-2xl border transition-all cursor-pointer ${
                  active ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-emerald-300'
                }`}
              >
                <span className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center flex-shrink-0 ${active ? 'bg-white/20' : 'bg-slate-100 dark:bg-slate-800 text-slate-500'}`}>
                  {hidden ? <Lock className="w-3 h-3" /> : String(ch.number || '').padStart(2, '0')}
                </span>
                <span className="min-w-0">
                  <span className={`block text-xs font-bold truncate ${active ? 'text-white' : 'text-slate-800 dark:text-white'}`}>{ch.title}</span>
                  <span className={`block text-[10px] ${active ? 'text-white/80' : 'text-slate-400'}`}>{s.done}/{s.total} Assets Done ({s.pct}%)</span>
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-400">
          No chapters have been created for Grade {grade} yet. Add them in the Content CMS.
        </div>
      )}

      {chapterHidden && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
          <Lock className="w-3.5 h-3.5" /> This chapter is {chapter.status}, so students can't see it yet. You can still present it here.
        </div>
      )}

      {chapter && (
        <div className={`grid gap-6 items-start ${curriculumOpen ? 'lg:grid-cols-[360px_minmax(0,1fr)]' : 'grid-cols-1'}`}>
          {curriculumOpen && curriculum}
          {lesson}
        </div>
      )}
    </main>
  );

  const verifyRows = chapter && current ? [
    { ok: !chapterHidden, label: 'Chapter visible to students', detail: chapterHidden ? `Status is "${chapter.status}"; students won't see it.` : `Grade ${grade} students can open this chapter.` },
    { ok: completedAssetIds.has(current.asset.id), label: 'Shows as completed on the student dashboard', detail: completedAssetIds.has(current.asset.id) ? 'Marked complete for the entire class.' : 'Not completed class-wide yet.' },
  ] : [];

  return (
    <div id="app-shell" className="min-h-screen flex flex-col md:flex-row">
      {!projector && <Sidebar />}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F8F9FD] dark:bg-[#0F172A]">
        {!projector && <DashboardHeader />}
        {body}
        <Footer />
      </div>

      {targetModal && (
        <Modal onClose={() => setTargetModal(false)} wide>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-600">In-Class Completion Sync</span>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-display mt-1">Who attended this classroom session?</h3>
          <p className="text-xs text-slate-500 mt-1">Assets marked complete will automatically reflect as completed on these students' dashboards.</p>

          <div className="grid sm:grid-cols-2 gap-3 mt-5">
            <button
              type="button"
              onClick={() => setDraftTarget({ mode: 'all', ids: [] })}
              className={`text-left p-4 rounded-xl border-2 cursor-pointer transition-all ${draftTarget.mode === 'all' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'}`}
            >
              <p className="text-sm font-bold text-slate-800 dark:text-white">Entire Class ({section.students} Students)</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Everyone in Grade {grade} – {section.label}</p>
            </button>
            <button
              type="button"
              onClick={() => setDraftTarget((d) => ({ mode: 'specific', ids: d.mode === 'specific' ? d.ids : [] }))}
              className={`text-left p-4 rounded-xl border-2 cursor-pointer transition-all ${draftTarget.mode === 'specific' ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'}`}
            >
              <p className="text-sm font-bold text-slate-800 dark:text-white">Select Specific Students</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Only selected students' dashboards</p>
            </button>
          </div>

          {draftTarget.mode === 'specific' && (
            <ul className="mt-4 max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              {studentsData.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-3 py-2">
                  <CheckBox checked={draftTarget.ids.includes(s.id)} label={`Select ${s.name}`} onClick={() => toggleDraftStudent(s.id)} />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{s.name}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex justify-end mt-6">
            <button
              type="button"
              onClick={confirmTarget}
              disabled={draftTarget.mode === 'specific' && draftTarget.ids.length === 0}
              className="px-6 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
            >
              Done
            </button>
          </div>
        </Modal>
      )}

      {verifyOpen && (
        <Modal onClose={() => setVerifyOpen(false)}>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-purple-600">Verify as Student</span>
          <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-display mt-1">What Grade {grade} students see</h3>
          {chapter && current ? (
            <>
              <p className="text-xs text-slate-500 mt-1">{chapter.title} › {current.asset.title}</p>
              <ul className="mt-4 space-y-3">
                {verifyRows.map((r) => (
                  <li key={r.label} className="flex gap-3">
                    {r.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5" /> : <Circle className="w-4 h-4 text-amber-500 mt-0.5" />}
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white">{r.label}</p>
                      <p className="text-[11px] text-slate-500">{r.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] text-slate-400 mt-4">
                Chapter progress for students: {chapterStats(chapter).done}/{chapterStats(chapter).total} assets ({chapterStats(chapter).pct}%).
              </p>
            </>
          ) : (
            <p className="text-xs text-slate-500 mt-3">Select a chapter with material to verify it.</p>
          )}
          <div className="flex justify-end mt-6">
            <button type="button" onClick={() => setVerifyOpen(false)} className="px-6 py-2 rounded-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold cursor-pointer">Close</button>
          </div>
        </Modal>
      )}
    </div>
  );
};
