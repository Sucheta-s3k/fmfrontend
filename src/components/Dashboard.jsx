import { useEffect, useRef, useMemo, useState } from 'react';
import {
  Atom,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  Flame,
  FlaskConical,
  List,
  Lock,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  PartyPopper,
  UploadCloud,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { getSortedChapters, getSortedUnits, getSortedSubtopics, getSortedAssets } from '../data/courseData';
import ChapterCard from './ChapterCard.jsx';
import AssignmentModal from './AssignmentModal.jsx';
import AllAssignmentsModal from './AllAssignmentsModal.jsx';

export const LEADERBOARD = {
  '3': [
    { rank: 1, initials: 'MA', name: 'Meera A.', level: 'Lvl 8', xp: '6.2k XP', highlight: 'first', avatar: '/assets/avatar2.jpg' },
    { rank: 2, initials: 'TR', name: 'Tanay R.', level: 'Lvl 7', xp: '5.8k XP', avatar: '/assets/avatar1.jpg' },
    { rank: 3, initials: 'ZK', name: 'Zoya K.', level: 'Lvl 7', xp: '5.4k XP', bronze: true, avatar: '/assets/avatar3.jpg' },
  ],
  '4': [
    { rank: 1, initials: 'NB', name: 'Nikhil B.', level: 'Lvl 10', xp: '8.1k XP', highlight: 'first', avatar: '/assets/avatar1.jpg' },
    { rank: 2, initials: 'AD', name: 'Aditi D.', level: 'Lvl 9', xp: '7.6k XP', avatar: '/assets/avatar2.jpg' },
    { rank: 3, initials: 'RS', name: 'Reyansh S.', level: 'Lvl 9', xp: '7.2k XP', bronze: true, avatar: '/assets/avatar3.jpg' },
  ],
  '5': [
    { rank: 1, initials: 'IP', name: 'Isha P.', level: 'Lvl 12', xp: '10.3k XP', highlight: 'first', avatar: '/assets/avatar2.jpg' },
    { rank: 2, initials: 'DV', name: 'Dev V.', level: 'Lvl 11', xp: '9.7k XP', avatar: '/assets/avatar3.jpg' },
    { rank: 3, initials: 'LM', name: 'Lavanya M.', level: 'Lvl 11', xp: '9.2k XP', bronze: true, avatar: '/assets/avatar1.jpg' },
  ],
  '6': [
    { rank: 1, initials: 'AS', name: 'Arjun S.', level: 'Lvl 15', xp: '12.4k XP', highlight: 'first', avatar: '/assets/avatar1.jpg' },
    { rank: 2, initials: 'PV', name: 'Priya V.', level: 'Lvl 14', xp: '11.8k XP', avatar: '/assets/avatar2.jpg' },
    { rank: 3, initials: 'IM', name: 'Ishaan M.', level: 'Lvl 13', xp: '11.2k XP', bronze: true, avatar: '/assets/avatar3.jpg' },
  ],
  '7': [
    { rank: 1, initials: 'RK', name: 'Rohan K.', level: 'Lvl 20', xp: '15.1k XP', highlight: 'first', avatar: '/assets/avatar3.jpg' },
    { rank: 2, initials: 'SJ', name: 'Sia J.', level: 'Lvl 19', xp: '14.2k XP', avatar: '/assets/avatar2.jpg' },
    { rank: 3, initials: 'AK', name: 'Aman K.', level: 'Lvl 18', xp: '13.9k XP', bronze: true, avatar: '/assets/avatar1.jpg' },
  ],
  '8': [
    { rank: 1, initials: 'VM', name: 'Vikram M.', level: 'Lvl 28', xp: '18.4k XP', highlight: 'first', avatar: '/assets/avatar1.jpg' },
    { rank: 2, initials: 'NT', name: 'Neha T.', level: 'Lvl 27', xp: '17.6k XP', avatar: '/assets/avatar2.jpg' },
    { rank: 3, initials: 'KS', name: 'Karan S.', level: 'Lvl 26', xp: '16.9k XP', bronze: true, avatar: '/assets/avatar3.jpg' },
  ]
};

const DEMO_PROFILES = {
  '3': { name: 'Mira Nair', grade: 'Grade 3', xp: 900, streak: 4, levelNumber: 5, email: 'mira@futureminds.demo' },
  '4': { name: 'Rahul Verma', grade: 'Grade 4', xp: 1500, streak: 7, levelNumber: 8, email: 'rahul@futureminds.demo' },
  '5': { name: 'Sana Khan', grade: 'Grade 5', xp: 1900, streak: 9, levelNumber: 10, email: 'sana@futureminds.demo' },
  '6': { name: 'Divya N', grade: 'Grade 6', xp: 2450, streak: 12, levelNumber: 12, email: 'divya@futureminds.demo' },
  '7': { name: 'Aryan Patel', grade: 'Grade 7', xp: 5120, streak: 24, levelNumber: 18, email: 'aryan@futureminds.demo' },
  '8': { name: 'Kiara Mehta', grade: 'Grade 8', xp: 12050, streak: 45, levelNumber: 26, email: 'kiara@futureminds.demo' },
};

const ACHIEVEMENTS = [
  {
    title: 'Perceptron Pioneer',
    icon: Atom,
    className: 'bg-fuchsia-100 dark:bg-fuchsia-950 text-fuchsia-600',
  },
  {
    title: 'Hot Streak',
    icon: Flame,
    className: 'bg-rose-100 dark:bg-rose-950 text-rose-600',
  },
  {
    title: 'Explorer',
    icon: Compass,
    className: 'bg-sky-100 dark:bg-sky-950 text-sky-600',
  },
  {
    title: 'Lab Master',
    icon: FlaskConical,
    className: 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600',
  },
  {
    title: 'Spark of Genius',
    icon: Sparkles,
    className: 'bg-amber-100 dark:bg-amber-950 text-amber-600',
  },
  {
    title: 'Verified Scholar',
    icon: ShieldCheck,
    className: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600',
  },
  {
    title: 'Locked',
    icon: Lock,
    className: 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-dashed border-slate-300 dark:border-slate-700',
    locked: true,
  },
  {
    title: 'Locked',
    icon: Lock,
    className: 'bg-slate-100 dark:bg-slate-800 text-slate-400 border border-dashed border-slate-300 dark:border-slate-700',
    locked: true,
  },
];

const INITIAL_ASSIGNMENTS = [
  {
    id: 'asg-1',
    title: 'Neural Networks Project',
    module: 'Unit 1 Capstone',
    xp: 100,
    dueDate: 'Fri 11:59 PM',
    dueStatus: 'Due Soon',
    dueUrgent: true,
    description: 'Build and train a 2-layer perceptron neural network model on synthetic datasets. Submit your Python script (.py) or Jupyter notebook (.ipynb) along with accuracy evaluation curves.',
    status: 'pending',
  },
  {
    id: 'asg-2',
    title: 'Computer Vision Challenge',
    module: 'Module 02 • In 2 days',
    xp: 80,
    dueDate: 'Wednesday',
    dueStatus: 'Upcoming',
    dueUrgent: false,
    description: 'Implement Sobel and Laplacian edge detection filters and test on sample high-resolution images. Upload your code files and output comparisons in a ZIP or notebook.',
    status: 'pending',
  },
  {
    id: 'asg-3',
    title: 'Prompt Engineering Capstone',
    module: 'Unit 2 Capstone • Next Week',
    xp: 90,
    dueDate: 'Next Monday',
    dueStatus: 'Upcoming',
    dueUrgent: false,
    description: 'Design few-shot and chain-of-thought prompts to solve multi-step reasoning puzzles. Submit your prompt logs, outputs, and reflection report.',
    status: 'pending',
  },
  {
    id: 'asg-4',
    title: 'NLP Sentiment Classifier',
    module: 'Module 03 • Advanced',
    xp: 120,
    dueDate: 'In 2 weeks',
    dueStatus: 'Upcoming',
    dueUrgent: false,
    description: 'Train a Naive Bayes or Transformer classifier to detect sentiment in student course reviews with >=85% accuracy.',
    status: 'pending',
  },
];

export default function Dashboard() {
  const { user, chapters, courseData, completedAssetIds, navigateTo, showToast, updateProfile, clearAllChatSessions } = useApp();
  const scrollerRef = useRef(null);
  const dashVideoRef = useRef(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [needsUnmuteHint, setNeedsUnmuteHint] = useState(false);

  // Autoplay dashboard video once with sound on first visit; stay autopaused on subsequent visits or after ending unless clicked
  useEffect(() => {
    const vid = dashVideoRef.current;
    if (!vid) return;

    let alreadyPlayed = false;
    try {
      alreadyPlayed = sessionStorage.getItem('futureminds_dashboard_video_autoplayed') === '1';
    } catch {}

    if (alreadyPlayed) {
      vid.pause();
      setIsVideoPlaying(false);
      return;
    }

    try {
      sessionStorage.setItem('futureminds_dashboard_video_autoplayed', '1');
    } catch {}

    vid.muted = false;
    setIsVideoMuted(false);
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsVideoPlaying(true);
          setNeedsUnmuteHint(false);
        })
        .catch(() => {
          // Browser blocked unmuted autoplay before a user gesture: fall back to muted autoplay with 1-click Unmute button
          vid.muted = true;
          setIsVideoMuted(true);
          setNeedsUnmuteHint(true);
          vid.play()
            .then(() => setIsVideoPlaying(true))
            .catch(() => setIsVideoPlaying(false));
        });
    }
  }, []);

  const toggleDashboardVideo = () => {
    const vid = dashVideoRef.current;
    if (!vid) return;
    if (vid.paused || vid.ended) {
      if (vid.ended) vid.currentTime = 0;
      vid.play()
        .then(() => setIsVideoPlaying(true))
        .catch(() => setIsVideoPlaying(false));
    } else {
      vid.pause();
      setIsVideoPlaying(false);
    }
  };

  const toggleDashboardMute = (e) => {
    e.stopPropagation();
    const vid = dashVideoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsVideoMuted(vid.muted);
    setNeedsUnmuteHint(false);
  };
  const [assignments, setAssignments] = useState(() => {
    try {
      const saved = localStorage.getItem('futureminds_assignments_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= 2) return parsed;
      }
      return INITIAL_ASSIGNMENTS;
    } catch {
      return INITIAL_ASSIGNMENTS;
    }
  });
  const [activeAssignmentModal, setActiveAssignmentModal] = useState(null);
  const [allAssignmentsOpen, setAllAssignmentsOpen] = useState(false);

  const handleSubmitAssignment = (assignmentId, submissionData) => {
    setAssignments((prev) => {
      const next = prev.map((item) =>
        item.id === assignmentId
          ? {
            ...item,
            status: 'submitted',
            submission: submissionData,
          }
          : item
      );
      try {
        localStorage.setItem('futureminds_assignments_v1', JSON.stringify(next));
      } catch { }
      return next;
    });
    showToast('Assignment Submitted', `"${submissionData.fileName}" submitted successfully (+100 XP)`, 'success');
  };

  const openAssignmentModal = (assignment) => {
    setActiveAssignmentModal(assignment);
  };

  // ── Derive active chapter progress dynamically ──────────────────────────
  const { activeChapterLabel, progressPct, labAssets } = useMemo(() => {
    // Find the first active or in-progress chapter, else first chapter
    const active = chapters.find((c) => c.status === 'active') || chapters[0];
    let totalAssets = 0;
    let doneAssets = 0;
    const labs = [];
    if (active) {
      for (const unit of getSortedUnits(active)) {
        for (const sub of getSortedSubtopics(unit)) {
          for (const asset of getSortedAssets(sub)) {
            totalAssets++;
            if (completedAssetIds.has(asset.id)) doneAssets++;
            if (['lab', 'quiz', 'flashcards', 'game'].includes(asset.type)) {
              labs.push({ title: asset.title, meta: `${sub.title} · ${unit.title}`, assetId: asset.id });
            }
          }
        }
      }
    }
    const pct = totalAssets > 0 ? Math.round((doneAssets / totalAssets) * 100) : 0;
    return {
      activeChapterLabel: active ? `CH. ${active.number || active.id}` : 'CHAPTER',
      progressPct: pct,
      labAssets: labs.slice(0, 2),
    };
  }, [chapters, completedAssetIds]);

  const scrollChapters = (offset) => {
    scrollerRef.current?.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <main id="view-dashboard" className="view-container p-4 sm:p-6 lg:p-10 space-y-8 max-w-7xl mx-auto w-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        <div className="lg:col-span-2 bg-gradient-to-br from-[#342D59] via-[#3E366A] to-[#4E4480] rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-[#3B3464]/20 flex flex-col justify-between">
          <div className="relative z-10">
            <select
              value={user.grade?.replace('Grade ', '') || '6'}
              onChange={(e) => {
                const v = e.target.value;
                if (DEMO_PROFILES[v]) updateProfile(DEMO_PROFILES[v]);
                clearAllChatSessions();
                showToast('Profile Switched', `Loaded student profile for Grade ${v}`, 'info');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-bold text-purple-100 uppercase tracking-wider mb-3 -ml-1 outline-none cursor-pointer border border-white/15"
            >
              {Object.entries(DEMO_PROFILES).map(([g, p]) => (
                <option key={g} value={g} className="text-slate-900 bg-white">Grade {g} · {p.name}</option>
              ))}
            </select>

            <h2 className="text-2xl sm:text-3xl font-extrabold font-display">
              Welcome Back, <span className="global-user-name">{user.name.split(' ')[0]}</span>
            </h2>
            <p className="text-purple-100/90 text-xs sm:text-sm mt-2 max-w-lg leading-relaxed">
              You&apos;re on a legendary {user.streak} day streak! Your momentum is unstoppable, keep pushing those boundaries.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex-1 max-w-xs">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5 text-purple-100/90 uppercase tracking-wider">
                <span>{activeChapterLabel}</span>
                <span>{progressPct}%</span>
              </div>
              <div className="w-full bg-black/25 h-2.5 rounded-full overflow-hidden p-0.5">
                <div
                  className="bg-purple-300 h-full rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                navigateTo('video');
                showToast('Resuming Lesson', 'Now playing: Neural Basics', 'info');
              }}
              className="px-7 py-3 rounded-2xl bg-white text-[#3B3464] font-extrabold text-xs uppercase tracking-wider shadow-md hover:bg-purple-50 transition-all hover:scale-105 active:scale-100 whitespace-nowrap cursor-pointer"
            >
              Continue
            </button>
          </div>

          <div className="absolute right-6 top-6 w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center transform rotate-12 pointer-events-none border border-white/15 text-purple-200">
            <PartyPopper className="h-7 w-7 drop-shadow-sm" aria-label="Celebration" />
          </div>
        </div>

        <div className="relative rounded-3xl p-2.5 bg-gradient-to-br from-white/75 via-purple-100/35 to-indigo-100/40 dark:from-white/15 dark:via-purple-900/25 dark:to-white/5 backdrop-blur-xl border border-white/85 dark:border-white/20 ring-1 ring-purple-300/45 dark:ring-purple-400/20 shadow-[0_10px_32px_rgba(59,52,100,0.14),inset_0_1px_1px_rgba(255,255,255,0.9)] flex flex-col overflow-hidden">
          {/* Subtle glass sheen highlight on frame */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/30 to-white/50 dark:via-white/5 dark:to-white/10 pointer-events-none" />
          <div
            onClick={toggleDashboardVideo}
            className="bg-slate-950 rounded-2xl relative z-10 overflow-hidden flex-1 min-h-[220px] lg:min-h-0 cursor-pointer group ring-1 ring-white/40 dark:ring-white/15 shadow-inner"
            title={isVideoPlaying ? 'Click to pause' : 'Click to play'}
          >
            <video
              ref={dashVideoRef}
              src="/assets/Dashboard%20Video.mp4"
              playsInline
              preload="auto"
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onEnded={() => setIsVideoPlaying(false)}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Subtle glass reflection overlay on top edge */}
            <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />

            {/* Center Frosted Glass Play Overlay when paused */}
            {!isVideoPlaying && (
              <div className="absolute inset-0 bg-black/25 backdrop-blur-[2px] flex items-center justify-center transition-opacity">
                <div className="w-14 h-14 rounded-full bg-white/25 backdrop-blur-md border border-white/50 text-white flex items-center justify-center shadow-[0_8px_24px_rgba(0,0,0,0.25)] group-hover:scale-110 group-hover:bg-white/35 transition-all">
                  <Play className="w-6 h-6 fill-current ml-0.5 drop-shadow-sm" />
                </div>
              </div>
            )}

            {/* Bottom-right Frosted Glass Mute & Play/Pause Controls */}
            <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleDashboardMute}
                className="h-9 px-2.5 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/35 shadow-sm flex items-center justify-center gap-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                aria-label={isVideoMuted ? 'Unmute video' : 'Mute video'}
                title={isVideoMuted ? 'Unmute' : 'Mute'}
              >
                {isVideoMuted ? <VolumeX className="w-4 h-4 drop-shadow-xs" /> : <Volume2 className="w-4 h-4 drop-shadow-xs" />}
                {needsUnmuteHint && isVideoMuted && <span className="drop-shadow-xs">Unmute</span>}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleDashboardVideo();
                }}
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 text-white backdrop-blur-md border border-white/35 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                aria-label={isVideoPlaying ? 'Pause video' : 'Play video'}
                title={isVideoPlaying ? 'Pause' : 'Play'}
              >
                {isVideoPlaying ? <Pause className="w-4 h-4 fill-current drop-shadow-xs" /> : <Play className="w-4 h-4 fill-current ml-0.5 drop-shadow-xs" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white font-display">Chapters</h3>
              <span className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider bg-purple-50 dark:bg-purple-950/60 px-2.5 py-0.5 rounded-full">{progressPct}% UNIT PROGRESS</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => scrollChapters(-340)} className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors shadow-sm" title="Previous Chapters">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => scrollChapters(340)} className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors shadow-sm" title="Next Chapters">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div id="dashboard-chapters-container" ref={scrollerRef} className="horizontal-scroll-container gap-4 pb-3 pt-1">
            {chapters.map((chapter) => (
              <ChapterCard key={chapter.id} chapter={chapter} />
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <FlaskConical className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Lab Activity</h4>
                </div>
                <div className="space-y-3">
                  {labAssets.length > 0 ? labAssets.map((lab) => (
                    <div key={lab.assetId} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer" onClick={() => navigateTo('video')}>
                      <div>
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200">{lab.title}</div>
                        <div className="text-[10px] text-slate-400">{lab.meta}</div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  )) : (
                    <div className="text-xs text-slate-400 text-center py-4">No lab assets yet. Add one via CMS.</div>
                  )}
                </div>
              </div>
              <button type="button" onClick={() => navigateTo('video')} className="w-full mt-4 py-2.5 rounded-2xl bg-emerald-600 dark:bg-emerald-700 text-white font-bold text-xs hover:bg-emerald-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm">
                <List className="w-3.5 h-3.5" />
                <span>VIEW ALL</span>
              </button>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-inner border border-blue-200/50 dark:border-blue-800/40">
                      <ClipboardList className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">Assignments</h4>
                  </div>
                  <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {assignments.filter(a => a.status === 'submitted').length}/{assignments.length} SUBMITTED
                  </span>
                </div>
                <div className="space-y-3">
                  {assignments.slice(0, 2).map((item) => {
                    const isSubmitted = item.status === 'submitted';
                    return (
                      <div
                        key={item.id}
                        id={`assignment-item-${item.id}`}
                        onClick={() => openAssignmentModal(item)}
                        className={`p-3 rounded-2xl border transition-all cursor-pointer group ${isSubmitted
                          ? 'border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/40 dark:bg-emerald-950/20 hover:bg-emerald-50/80'
                          : item.dueUrgent
                            ? 'border-blue-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-50/40 dark:hover:bg-slate-700/50'
                            : 'border-slate-100 dark:border-slate-700/50 bg-white dark:bg-slate-800/20 hover:bg-slate-50 dark:hover:bg-slate-700/30'
                          }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-bold mb-1.5">
                          {isSubmitted ? (
                            <div className="flex items-center gap-1.5">
                              <span className="relative flex h-2 w-2">
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                              </span>
                              <span className="text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Submitted</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              {item.dueUrgent ? (
                                <span className="relative flex h-2 w-2">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                </span>
                              ) : (
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600"></span>
                              )}
                              <span className={item.dueUrgent ? 'text-blue-600 dark:text-blue-400 uppercase tracking-wider' : 'text-slate-500 uppercase tracking-wider'}>
                                {item.dueStatus}
                              </span>
                            </div>
                          )}
                          <span className={isSubmitted ? 'text-emerald-600 dark:text-emerald-400' : item.dueUrgent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}>
                            {isSubmitted ? 'Under Review' : item.dueDate}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <div className={`text-xs font-bold ${isSubmitted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors'}`}>
                              {item.title}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-0.5">
                              {item.module} • {item.xp} XP
                            </div>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-1 rounded-xl transition-all ${isSubmitted
                            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                            : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white'
                            }`}>
                            {isSubmitted ? 'View / Resubmit' : 'Upload & Submit →'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <button
                id="btn-view-all-assignments"
                type="button"
                onClick={() => setAllAssignmentsOpen(true)}
                className="w-full mt-4 py-2.5 rounded-2xl bg-blue-600 dark:bg-blue-700 text-white font-bold text-xs hover:bg-blue-700 transition-colors flex items-center justify-center gap-1.5 shadow-sm hover:scale-[1.01] active:scale-100"
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>VIEW ALL ASSIGNMENTS</span>
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/80 dark:border-slate-700/80">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-display mb-4">Leaderboard</h3>
            <div className="space-y-3">
              {(LEADERBOARD[user.grade?.replace('Grade ', '') || '6'] || LEADERBOARD['6']).map((row) => (
                <div key={row.rank} className={`flex items-center justify-between p-2 rounded-2xl ${row.highlight === 'first' ? 'bg-purple-50/80 dark:bg-purple-900/20 ring-1 ring-purple-100 dark:ring-purple-800/50' : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'}`}>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-black w-4 text-center ${row.rank === 1 ? 'text-amber-500' : row.bronze ? 'text-amber-700' : 'text-slate-400'}`}>{row.rank}</span>
                    {row.avatar ? (
                      <img src={row.avatar} alt={row.name} className={`w-8 h-8 rounded-full object-cover shadow-sm ${row.rank === 1 ? 'ring-2 ring-amber-400 ring-offset-1 p-[1px]' : ''}`} />
                    ) : (
                      <div className={`w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center ${row.rank === 1 ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300' : row.bronze ? 'bg-amber-50 dark:bg-amber-950 text-amber-800' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'}`}>{row.initials}</div>
                    )}
                    <span className={`text-xs ${row.rank === 1 ? 'font-bold' : 'font-semibold'} text-slate-800 dark:text-slate-200`}>{row.name}</span>
                  </div>
                  <span className={`text-xs ${row.rank === 1 ? 'font-extrabold text-slate-700 dark:text-slate-300' : 'font-bold text-slate-600 dark:text-slate-400'}`}>{row.xp}</span>
                </div>
              ))}
              <div className="text-center text-slate-400 text-xs py-0.5">• • •</div>
              <div className="flex items-center justify-between p-2 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black w-4 text-center text-slate-400">6</span>
                  <div className="w-8 h-8 rounded-full font-bold text-xs flex items-center justify-center bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                    {user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                  </div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">{user.name}</span>
                </div>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  {user.xp >= 1000 ? (user.xp / 1000).toFixed(1) + 'k XP' : user.xp + ' XP'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200/80 dark:border-slate-700/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white font-display">Achievements</h3>
              <button type="button" onClick={() => navigateTo('progress')} className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline">View All</button>
            </div>
            <div className="grid grid-cols-4 gap-3">
              {ACHIEVEMENTS.map((badge, index) => {
                const Icon = badge.icon;

                return (
                  <div
                    key={`${badge.title}-${index}`}
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-lg ${badge.className} shadow-inner border border-black/5 dark:border-white/20 ${badge.locked ? '' : 'hover:scale-110 transition-transform cursor-pointer'}`}
                    title={badge.title}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Assignment Upload & Submission Modal */}
      <AssignmentModal
        isOpen={Boolean(activeAssignmentModal)}
        assignment={activeAssignmentModal}
        onClose={() => setActiveAssignmentModal(null)}
        onSubmitAssignment={handleSubmitAssignment}
      />

      {/* All Assignments Popup Modal */}
      <AllAssignmentsModal
        isOpen={allAssignmentsOpen}
        onClose={() => setAllAssignmentsOpen(false)}
        assignments={assignments}
        onOpenSubmission={(asg) => setActiveAssignmentModal(asg)}
      />
    </main>
  );
}
