import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  Droplets,
  Feather,
  Leaf,
  Map,
  PartyPopper,
  Sparkles,
  Star,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const MASCOT_THEMES = [
  {
    id: 'sage',
    name: 'Sage',
    src: '/dist/assets/sage_roadmap2.gif',
    accent: 'from-emerald-600 via-teal-500 to-cyan-500',
    glow: 'rgba(16, 185, 129, 0.38)',
    ring: 'ring-emerald-300/80 dark:ring-emerald-600/70',
    cardAnim: 'scm-card-sage',
    mascotAnim: 'scm-mascot-sage',
    particleColors: ['#10B981', '#34D399', '#2DD4BF', '#6EE7B7', '#38BDF8', '#A7F3D0'],
  },
  {
    id: 'lumi',
    name: 'Lumi',
    src: '/lumi_roadmap2.gif?v=2',
    accent: 'from-amber-400 via-orange-500 to-violet-600',
    glow: 'rgba(245, 158, 11, 0.4)',
    ring: 'ring-amber-300/85 dark:ring-amber-500/70',
    cardAnim: 'scm-card-lumi',
    mascotAnim: 'scm-mascot-lumi',
    particleColors: ['#FBBF24', '#FDE68A', '#F59E0B', '#C084FC', '#F97316', '#FFFFFF'],
  },
  {
    id: 'orin',
    name: 'Orin',
    src: '/dist/assets/orin_login.gif',
    accent: 'from-blue-600 via-indigo-600 to-cyan-500',
    glow: 'rgba(59, 130, 246, 0.42)',
    ring: 'ring-sky-300/85 dark:ring-blue-500/75',
    cardAnim: 'scm-card-orin',
    mascotAnim: 'scm-mascot-orin',
    particleColors: ['#38BDF8', '#60A5FA', '#818CF8', '#22D3EE', '#2563EB', '#E0F2FE'],
  },
  {
    id: 'eli',
    name: 'Eli',
    src: '/dist/assets/eli_roadmap2.gif',
    accent: 'from-purple-600 via-fuchsia-500 to-pink-500',
    glow: 'rgba(192, 38, 211, 0.38)',
    ring: 'ring-fuchsia-300/85 dark:ring-purple-500/75',
    cardAnim: 'scm-card-eli',
    mascotAnim: 'scm-mascot-eli',
    particleColors: ['#F59E0B', '#EC4899', '#A855F7', '#10B981', '#38BDF8', '#F43F5E'],
  },
];

export default function SubtopicCompleteModal() {
  const {
    user,
    subtopicCelebration,
    dismissSubtopicCelebration,
    navigateAdjacentAsset,
    navigateTo,
  } = useApp();

  const mascot = useMemo(() => {
    if (!subtopicCelebration) return MASCOT_THEMES[0];
    return MASCOT_THEMES[(subtopicCelebration.mascotIndex || 0) % MASCOT_THEMES.length];
  }, [subtopicCelebration]);

  // Generate mascot-specific celebration particles
  const particles = useMemo(() => {
    if (!subtopicCelebration) return [];
    const colors = mascot.particleColors;

    if (mascot.id === 'sage') {
      // Rising pond bubbles & swaying emerald leaves
      return Array.from({ length: 22 }, (_, i) => {
        const isLeaf = i % 3 === 0;
        const leftPct = 10 + ((i * 37) % 80);
        const sway = (i % 2 === 0 ? 1 : -1) * (18 + (i % 4) * 10);
        const size = isLeaf ? 12 + (i % 3) * 3 : 8 + (i % 4) * 4;
        return {
          id: i,
          kind: isLeaf ? 'leaf' : 'bubble',
          left: `${leftPct}%`,
          sway: `${sway}px`,
          size: `${size}px`,
          delay: `${((i % 8) * 0.14).toFixed(2)}s`,
          duration: `${(1.8 + (i % 4) * 0.35).toFixed(2)}s`,
          color: colors[i % colors.length],
        };
      });
    }

    if (mascot.id === 'lumi') {
      // Shooting starlight streaks & glowing firefly sparkles
      return Array.from({ length: 24 }, (_, i) => {
        const angle = (i / 24) * Math.PI * 2;
        const dist = 160 + (i % 4) * 55;
        return {
          id: i,
          kind: i % 2 === 0 ? 'star' : 'firefly',
          dx: `${Math.round(Math.cos(angle) * dist)}px`,
          dy: `${Math.round(Math.sin(angle) * dist - 20)}px`,
          rot: `${Math.round((angle * 180) / Math.PI)}deg`,
          size: `${i % 2 === 0 ? 12 : 7}px`,
          delay: `${((i % 6) * 0.06).toFixed(2)}s`,
          duration: `${(1.3 + (i % 4) * 0.25).toFixed(2)}s`,
          color: colors[i % colors.length],
        };
      });
    }

    if (mascot.id === 'orin') {
      // Fast radial electric cyber sparks & energy pulses
      return Array.from({ length: 26 }, (_, i) => {
        const angle = (i / 26) * Math.PI * 2;
        const dist = 175 + (i % 3) * 55;
        return {
          id: i,
          kind: 'spark',
          dx: `${Math.round(Math.cos(angle) * dist)}px`,
          dy: `${Math.round(Math.sin(angle) * dist)}px`,
          rot: `${Math.round((angle * 180) / Math.PI)}deg`,
          delay: `${((i % 5) * 0.04).toFixed(2)}s`,
          duration: `${(0.95 + (i % 3) * 0.2).toFixed(2)}s`,
          color: colors[i % colors.length],
        };
      });
    }

    // Eli: festive party confetti cannon
    return Array.from({ length: 30 }, (_, i) => {
      const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.1;
      const dist = 155 + (i % 5) * 40;
      const isCircle = i % 3 === 0;
      return {
        id: i,
        kind: 'confetti',
        dx: `${Math.round(Math.cos(angle) * dist)}px`,
        dy: `${Math.round(Math.sin(angle) * dist - 45)}px`,
        rot: `${(i % 2 === 0 ? 1 : -1) * (200 + (i % 4) * 85)}deg`,
        delay: `${((i % 7) * 0.04).toFixed(2)}s`,
        duration: `${(1.4 + (i % 4) * 0.25).toFixed(2)}s`,
        color: colors[i % colors.length],
        width: isCircle ? 9 : 8,
        height: isCircle ? 9 : 14,
        radius: isCircle ? '9999px' : '2px',
      };
    });
  }, [subtopicCelebration, mascot]);

  if (!subtopicCelebration) return null;

  const firstName = user?.name ? user.name.split(' ')[0] : 'Learner';

  const handleNextLesson = () => {
    dismissSubtopicCelebration();
    navigateAdjacentAsset('next');
  };

  const handleBackToRoadmap = () => {
    dismissSubtopicCelebration();
    navigateTo('roadmap-2');
  };

  return (
    <div
      id="subtopic-complete-modal"
      onClick={dismissSubtopicCelebration}
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-sm scm-backdrop"
    >
      <style>{`
        @keyframes scmBackdropIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scmSlideUp {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes scmShine {
          0% { transform: translateX(-140%) skewX(-20deg); }
          100% { transform: translateX(260%) skewX(-20deg); }
        }
        @keyframes scmSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* ── 1. SAGE (Wise Turtle: calm wave rise, pond ripples & buoyant bob) ── */
        @keyframes scmCardSage {
          0% { opacity: 0; transform: translateY(36px) scale(0.92); }
          65% { opacity: 1; transform: translateY(-4px) scale(1.01); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes scmMascotSageIn {
          0% { opacity: 0; transform: translateY(24px) scale(0.7); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes scmMascotSageBob {
          0%, 100% { transform: translateY(0px) rotate(-1.5deg); }
          50% { transform: translateY(-7px) rotate(1.5deg); }
        }
        @keyframes scmPondRipple {
          0% { transform: translate(-50%, -50%) scale(0.25); opacity: 0.7; }
          100% { transform: translate(-50%, -50%) scale(2.3); opacity: 0; }
        }
        @keyframes scmSageFloatUp {
          0% { opacity: 0; transform: translateY(60vh) translateX(0) rotate(0deg) scale(0.6); }
          20% { opacity: 0.9; }
          80% { opacity: 0.85; }
          100% { opacity: 0; transform: translateY(-45vh) translateX(var(--sway)) rotate(140deg) scale(1.1); }
        }

        /* ── 2. LUMI (Curious Owl: aerial swoop-in, starry hover & shooting starlight) ── */
        @keyframes scmCardLumi {
          0% { opacity: 0; transform: translateY(-44px) scale(0.86) rotate(-2deg); }
          65% { opacity: 1; transform: translateY(5px) scale(1.02) rotate(0.6deg); }
          100% { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); }
        }
        @keyframes scmMascotLumiIn {
          0% { opacity: 0; transform: translateY(-32px) scale(0.55) rotate(12deg); }
          70% { opacity: 1; transform: translateY(4px) scale(1.06) rotate(-3deg); }
          100% { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); }
        }
        @keyframes scmMascotLumiHover {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-8px) rotate(-3deg); }
          75% { transform: translateY(-4px) rotate(3deg); }
        }
        @keyframes scmStarShoot {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.2) rotate(var(--rot)); }
          25% { opacity: 1; }
          100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.25) rotate(calc(var(--rot) + 120deg)); }
        }

        /* ── 3. ORIN (Bold AI Mentor: cyber zoom-punch, neon shockwaves & electric sparks) ── */
        @keyframes scmCardOrin {
          0% { opacity: 0; transform: scale(0.62); filter: brightness(1.35); }
          55% { opacity: 1; transform: scale(1.04); filter: brightness(1.05); }
          100% { opacity: 1; transform: scale(1); filter: brightness(1); }
        }
        @keyframes scmMascotOrinIn {
          0% { opacity: 0; transform: scale(0.35); }
          60% { opacity: 1; transform: scale(1.12); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes scmMascotOrinPulse {
          0%, 100% { transform: scale(1); }
          15% { transform: scale(1.06); }
          30% { transform: scale(0.98); }
          45% { transform: scale(1.04); }
          60% { transform: scale(1); }
        }
        @keyframes scmShockwave {
          0% { transform: translate(-50%, -50%) scale(0.3); opacity: 0.9; border-width: 4px; }
          100% { transform: translate(-50%, -50%) scale(2.4); opacity: 0; border-width: 1px; }
        }
        @keyframes scmElectricSpark {
          0% { opacity: 1; transform: translate(-50%, -50%) rotate(var(--rot)) scaleX(0.3); }
          55% { opacity: 1; transform: translate(calc(-50% + var(--dx) * 0.75), calc(-50% + var(--dy) * 0.75)) rotate(var(--rot)) scaleX(1.3); }
          100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--rot)) scaleX(0.4); }
        }

        /* ── 4. ELI (Playful Buddy: joyful stomp-squish bounce & rainbow confetti cannon) ── */
        @keyframes scmCardEli {
          0% { opacity: 0; transform: scale(0.75) translateY(34px); }
          55% { opacity: 1; transform: scaleX(1.05) scaleY(0.95) translateY(-4px); }
          78% { transform: scaleX(0.98) scaleY(1.03) translateY(2px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes scmMascotEliIn {
          0% { opacity: 0; transform: scale(0.4) rotate(-14deg) translateY(24px); }
          60% { opacity: 1; transform: scaleX(1.1) scaleY(0.92) rotate(5deg) translateY(-6px); }
          100% { opacity: 1; transform: scale(1) rotate(0deg) translateY(0); }
        }
        @keyframes scmMascotEliBounce {
          0%, 100% { transform: translateY(0) scaleX(1) scaleY(1); }
          25% { transform: translateY(-9px) scaleX(0.97) scaleY(1.04); }
          50% { transform: translateY(0) scaleX(1.04) scaleY(0.96); }
          75% { transform: translateY(-4px) scaleX(0.99) scaleY(1.01); }
        }
        @keyframes scmConfettiBurst {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(0.3) rotate(0deg); }
          45% { opacity: 1; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(1.05) rotate(calc(var(--rot) * 0.5)); }
          100% { opacity: 0; transform: translate(calc(-50% + var(--dx) * 1.2), calc(-50% + var(--dy) + 145px)) scale(0.85) rotate(var(--rot)); }
        }

        @keyframes scmTwinkle {
          0%, 100% { opacity: 0.35; transform: scale(0.78) rotate(0deg); }
          50% { opacity: 1; transform: scale(1.25) rotate(20deg); }
        }

        .scm-backdrop { animation: scmBackdropIn 0.22s ease-out forwards; }
        .scm-card-sage { animation: scmCardSage 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
        .scm-card-lumi { animation: scmCardLumi 0.52s cubic-bezier(0.34, 1.45, 0.64, 1) forwards; }
        .scm-card-orin { animation: scmCardOrin 0.38s cubic-bezier(0.2, 0.9, 0.3, 1.15) forwards; }
        .scm-card-eli  { animation: scmCardEli  0.52s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }

        .scm-mascot-sage {
          animation: scmMascotSageIn 0.55s ease-out 0.1s both, scmMascotSageBob 3.4s ease-in-out 0.7s infinite;
        }
        .scm-mascot-lumi {
          animation: scmMascotLumiIn 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both, scmMascotLumiHover 2.8s ease-in-out 0.7s infinite;
        }
        .scm-mascot-orin {
          animation: scmMascotOrinIn 0.42s cubic-bezier(0.2, 0.9, 0.3, 1.2) 0.08s both, scmMascotOrinPulse 2.2s ease-in-out 0.65s infinite;
        }
        .scm-mascot-eli {
          animation: scmMascotEliIn 0.58s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both, scmMascotEliBounce 2.2s ease-in-out 0.75s infinite;
        }

        .scm-slide-1 { animation: scmSlideUp 0.42s ease-out 0.2s both; }
        .scm-slide-2 { animation: scmSlideUp 0.42s ease-out 0.3s both; }
        .scm-spin-slow { animation: scmSpinSlow 14s linear infinite; }
        .scm-twinkle-1 { animation: scmTwinkle 2.1s ease-in-out infinite; }
        .scm-twinkle-2 { animation: scmTwinkle 2.4s ease-in-out 0.55s infinite; }
        .scm-twinkle-3 { animation: scmTwinkle 1.9s ease-in-out 1.05s infinite; }

        .scm-ripple {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 140px;
          height: 140px;
          border-radius: 9999px;
          border: 2px solid rgba(255, 255, 255, 0.5);
          pointer-events: none;
          animation: scmPondRipple 2.8s ease-out infinite;
        }
        .scm-shockwave {
          position: absolute;
          left: 50%;
          top: 50%;
          width: 120px;
          height: 120px;
          border-radius: 9999px;
          border: 3px solid rgba(125, 211, 252, 0.7);
          pointer-events: none;
          animation: scmShockwave 1.5s cubic-bezier(0.1, 0.8, 0.2, 1) infinite;
        }
        .scm-sage-particle {
          position: fixed;
          bottom: 0;
          pointer-events: none;
          z-index: 10001;
          animation: scmSageFloatUp var(--dur) ease-in-out var(--delay) infinite;
        }
        .scm-lumi-particle {
          position: fixed;
          top: 50%;
          left: 50%;
          pointer-events: none;
          z-index: 10001;
          animation: scmStarShoot var(--dur) ease-out var(--delay) forwards;
        }
        .scm-orin-particle {
          position: fixed;
          top: 50%;
          left: 50%;
          width: 24px;
          height: 3px;
          border-radius: 9999px;
          pointer-events: none;
          z-index: 10001;
          box-shadow: 0 0 10px currentColor;
          animation: scmElectricSpark var(--dur) cubic-bezier(0.15, 0.85, 0.25, 1) var(--delay) forwards;
        }
        .scm-eli-particle {
          position: fixed;
          top: 50%;
          left: 50%;
          pointer-events: none;
          z-index: 10001;
          animation: scmConfettiBurst var(--dur) cubic-bezier(0.2, 0.8, 0.3, 1) var(--delay) forwards;
        }
        .scm-shine-btn::after {
          content: '';
          position: absolute;
          inset: 0;
          width: 45%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent);
          animation: scmShine 2.6s ease-in-out 0.8s infinite;
          pointer-events: none;
        }
      `}</style>

      {/* Mascot-specific Ambient Celebration Particles */}
      {mascot.id === 'sage' &&
        particles.map((p) => (
          <span
            key={p.id}
            className="scm-sage-particle"
            style={{
              left: p.left,
              width: p.size,
              height: p.size,
              borderRadius: p.kind === 'leaf' ? '2px 70% 2px 70%' : '9999px',
              backgroundColor: p.kind === 'leaf' ? p.color : 'rgba(167, 243, 208, 0.35)',
              border: p.kind === 'bubble' ? `1.5px solid ${p.color}` : 'none',
              '--sway': p.sway,
              '--delay': p.delay,
              '--dur': p.duration,
            }}
          />
        ))}

      {mascot.id === 'lumi' &&
        particles.map((p) => (
          <span
            key={p.id}
            className="scm-lumi-particle"
            style={{
              width: p.size,
              height: p.size,
              borderRadius: p.kind === 'firefly' ? '9999px' : '2px',
              backgroundColor: p.color,
              boxShadow: `0 0 12px ${p.color}`,
              clipPath:
                p.kind === 'star'
                  ? 'polygon(50% 0%, 63% 36%, 100% 50%, 63% 64%, 50% 100%, 37% 64%, 0% 50%, 37% 36%)'
                  : undefined,
              '--dx': p.dx,
              '--dy': p.dy,
              '--rot': p.rot,
              '--delay': p.delay,
              '--dur': p.duration,
            }}
          />
        ))}

      {mascot.id === 'orin' &&
        particles.map((p) => (
          <span
            key={p.id}
            className="scm-orin-particle"
            style={{
              backgroundColor: p.color,
              color: p.color,
              '--dx': p.dx,
              '--dy': p.dy,
              '--rot': p.rot,
              '--delay': p.delay,
              '--dur': p.duration,
            }}
          />
        ))}

      {mascot.id === 'eli' &&
        particles.map((p) => (
          <span
            key={p.id}
            className="scm-eli-particle"
            style={{
              width: `${p.width}px`,
              height: `${p.height}px`,
              borderRadius: p.radius,
              backgroundColor: p.color,
              '--dx': p.dx,
              '--dy': p.dy,
              '--rot': p.rot,
              '--delay': p.delay,
              '--dur': p.duration,
            }}
          />
        ))}

      <div
        onClick={(e) => e.stopPropagation()}
        className={`${mascot.cardAnim} relative w-full max-w-md bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-purple-200/70 dark:border-slate-700 overflow-hidden`}
        style={{ boxShadow: `0 24px 60px -12px ${mascot.glow}, 0 12px 28px rgba(15, 23, 42, 0.3)` }}
      >
        {/* Top Gradient Celebration Strip — Unique Backdrop Effect per Mascot */}
        <div className={`bg-gradient-to-r ${mascot.accent} px-6 pt-5 pb-16 text-white text-center relative overflow-hidden`}>
          {mascot.id === 'sage' && (
            <>
              <div className="scm-ripple" style={{ animationDelay: '0s' }} />
              <div className="scm-ripple" style={{ animationDelay: '0.95s' }} />
              <div className="scm-ripple" style={{ animationDelay: '1.9s' }} />
            </>
          )}

          {mascot.id === 'lumi' && (
            <div
              className="scm-spin-slow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] opacity-25 pointer-events-none"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(254,243,199,0.55) 0deg 12deg, transparent 12deg 36deg)',
              }}
            />
          )}

          {mascot.id === 'orin' && (
            <>
              <div className="scm-shockwave" style={{ animationDelay: '0s' }} />
              <div className="scm-shockwave" style={{ animationDelay: '0.75s' }} />
            </>
          )}

          {mascot.id === 'eli' && (
            <div
              className="scm-spin-slow absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[420px] h-[420px] opacity-20 pointer-events-none"
              style={{
                background:
                  'repeating-conic-gradient(from 0deg, rgba(255,255,255,0.5) 0deg 18deg, transparent 18deg 36deg)',
              }}
            />
          )}

          <button
            type="button"
            onClick={dismissSubtopicCelebration}
            aria-label="Close celebration popup"
            className="absolute top-3.5 right-3.5 z-20 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-extrabold uppercase tracking-widest border border-white/25 shadow-xs">
            <Trophy className="w-3.5 h-3.5 text-amber-200" />
            <span>Subtopic Completed!</span>
          </div>

          <h2 className="relative z-10 text-2xl sm:text-3xl font-extrabold font-display mt-2 drop-shadow-xs">
            Way to go, {firstName}!
          </h2>
        </div>

        {/* Floating Mascot Frame with Character-Matched Orbit Icons & Motion */}
        <div className="px-6 pb-6 -mt-12 relative z-10 flex flex-col items-center text-center">
          <div className="relative flex items-center justify-center">
            <div
              className="absolute w-40 h-40 rounded-full blur-2xl opacity-45 animate-pulse pointer-events-none"
              style={{ background: mascot.glow }}
            />

            {/* Character-specific orbiting accent icons */}
            {mascot.id === 'sage' && (
              <>
                <Leaf className="scm-twinkle-1 absolute -top-2 -left-6 w-5 h-5 text-emerald-500 fill-emerald-300/60 pointer-events-none" />
                <Droplets className="scm-twinkle-2 absolute top-6 -right-7 w-5 h-5 text-teal-400 pointer-events-none" />
                <Leaf className="scm-twinkle-3 absolute -bottom-1 -right-4 w-4 h-4 text-emerald-400 fill-emerald-200/70 pointer-events-none" />
              </>
            )}

            {mascot.id === 'lumi' && (
              <>
                <Star className="scm-twinkle-1 absolute -top-2 -left-6 w-5 h-5 text-amber-400 fill-amber-300 pointer-events-none" />
                <Feather className="scm-twinkle-2 absolute top-6 -right-7 w-5 h-5 text-violet-400 pointer-events-none" />
                <Sparkles className="scm-twinkle-3 absolute -bottom-1 -right-4 w-5 h-5 text-amber-500 pointer-events-none" />
              </>
            )}

            {mascot.id === 'orin' && (
              <>
                <Zap className="scm-twinkle-1 absolute -top-2 -left-6 w-5 h-5 text-sky-400 fill-sky-300 pointer-events-none" />
                <Cpu className="scm-twinkle-2 absolute top-6 -right-7 w-5 h-5 text-indigo-400 pointer-events-none" />
                <Zap className="scm-twinkle-3 absolute -bottom-1 -right-4 w-4 h-4 text-cyan-400 fill-cyan-300 pointer-events-none" />
              </>
            )}

            {mascot.id === 'eli' && (
              <>
                <PartyPopper className="scm-twinkle-1 absolute -top-2 -left-6 w-5 h-5 text-fuchsia-500 pointer-events-none" />
                <Sparkles className="scm-twinkle-2 absolute top-6 -right-7 w-5 h-5 text-purple-400 pointer-events-none" />
                <Star className="scm-twinkle-3 absolute -bottom-1 -right-4 w-4 h-4 text-pink-400 fill-pink-300 pointer-events-none" />
              </>
            )}

            <div className={`${mascot.mascotAnim} relative w-36 h-36 rounded-3xl p-1.5 bg-white dark:bg-slate-800 shadow-2xl ring-4 ${mascot.ring}`}>
              <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900">
                <img
                  src={mascot.src}
                  alt={mascot.name}
                  className="w-full h-full object-cover object-[center_20%]"
                />
              </div>
            </div>
          </div>

          {/* Completed Subtopic Summary Card */}
          <div className="scm-slide-1 mt-6 w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/60 text-left shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 shadow-sm">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  {subtopicCelebration.unitTitle}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {subtopicCelebration.subtopicTitle}
                </div>
              </div>
            </div>
            <span className="relative overflow-hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[11px] font-black flex-shrink-0 shadow-sm scm-shine-btn">
              <Sparkles className="w-3 h-3" />
              +50 XP
            </span>
          </div>

          {/* Action Buttons */}
          <div className="scm-slide-2 mt-5 w-full flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={handleBackToRoadmap}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-extrabold transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Map className="w-4 h-4" />
              <span>View Roadmap</span>
            </button>
            <button
              type="button"
              onClick={handleNextLesson}
              className={`scm-shine-btn relative overflow-hidden w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-2xl bg-gradient-to-r ${mascot.accent} text-white text-xs font-extrabold shadow-lg hover:opacity-95 transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer`}
            >
              <span>Next Lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
