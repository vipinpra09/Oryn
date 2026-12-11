import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  Target,
  SlidersHorizontal,
  BookOpen,
  BarChart3,
  AlertCircle,
  Sparkles,
  FileText,
  RefreshCw,
} from 'lucide-react';
import { OrynLogo } from '../components/common/OrynLogo';
import { useAuth } from '../contexts/AuthContext';

const PREVIEW_NODES = [
  {
    id: 'functions',
    title: 'Functions',
    score: 92,
    status: 'Strong',
    color: 'border-oryn-green bg-green-50 text-oryn-green',
    detail: 'Solid foundation: 3/3 diagnostic checks passed on domain, range, and loss mapping.',
  },
  {
    id: 'derivatives',
    title: 'Derivatives',
    score: 38,
    status: 'Foundational Gap',
    color: 'border-red-300 bg-red-50 text-red-700',
    detail:
      'Root bottleneck detected: difficulty interpreting negative vs positive tangent slopes. ORYN prioritizes this before Gradients.',
  },
  {
    id: 'partial',
    title: 'Partial Derivatives',
    score: 45,
    status: 'Developing',
    color: 'border-amber-300 bg-amber-50 text-amber-700',
    detail: 'Blocked by Derivatives: holding secondary variables constant is partially understood.',
  },
  {
    id: 'gradients',
    title: 'Gradients',
    score: 35,
    status: 'Blocked',
    color: 'border-red-300 bg-red-50 text-red-700',
    detail: 'Observed weakness driven by earlier gap in Derivatives and Partial Derivatives.',
  },
  {
    id: 'gd',
    title: 'Gradient Descent',
    score: 28,
    status: 'Target Topic',
    color: 'border-oryn-blue bg-blue-50 text-oryn-blue',
    detail:
      'Instead of repeating Gradient Descent explanations, ORYN traces the struggle back to Derivatives first.',
  },
];

export function LandingPage() {
  const { user } = useAuth();
  const [selectedNodeId, setSelectedNodeId] = useState('derivatives');
  const selectedNode =
    PREVIEW_NODES.find((n) => n.id === selectedNodeId) ?? PREVIEW_NODES[1]!;

  return (
    <div className="min-h-screen bg-white text-oryn-text">
      {/* 1. Premium Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-oryn-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" aria-label="ORYN Home">
            <OrynLogo />
          </Link>
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-oryn-slate">
            <a href="#how-it-works" className="hover:text-oryn-navy transition-colors">
              How It Works
            </a>
            <a href="#features" className="hover:text-oryn-navy transition-colors">
              Features
            </a>
            <a href="#accessibility" className="hover:text-oryn-navy transition-colors">
              Accessibility
            </a>
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-oryn-navy text-white text-sm font-medium hover:bg-slate-800 transition-colors"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-medium text-oryn-navy hover:bg-oryn-soft transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-oryn-blue text-white text-sm font-medium hover:bg-blue-600 transition-colors"
                >
                  <span>Start Learning</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero Section */}
        <section className="pt-16 pb-20 sm:pt-24 sm:pb-28 bg-gradient-to-b from-oryn-soft to-white border-b border-oryn-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-oryn-border text-xs font-medium text-oryn-navy mb-6 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-oryn-blue" aria-hidden="true" />
              <span>Prerequisite-Aware Adaptive Learning Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-oryn-navy max-w-4xl mx-auto leading-[1.1]">
              Understand What You Need to Learn Next.
            </h1>

            <p className="mt-6 text-lg sm:text-xl text-oryn-slate max-w-2xl mx-auto leading-relaxed">
              ORYN discovers the knowledge gaps behind your learning struggles and
              creates an adaptive path to mastery.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-oryn-blue text-white font-semibold text-base hover:bg-blue-600 transition-colors shadow-sm"
              >
                <span>Start Learning</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href="#how-it-works"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-white border border-oryn-border text-oryn-navy font-semibold text-base hover:bg-oryn-soft transition-colors"
              >
                <span>Explore How It Works</span>
              </a>
            </div>

            <p className="mt-4 text-xs text-oryn-slate">
              Includes a guided Guest Demonstration on{' '}
              <span className="font-medium text-oryn-navy">
                Understanding Gradient Descent
              </span>{' '}
              — no setup required.
            </p>
          </div>

          {/* 4. Interactive Product Preview */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 mt-14">
            <div className="bg-white border border-oryn-border rounded-2xl shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-oryn-navy text-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <GitBranch className="w-4 h-4 text-oryn-blue" aria-hidden="true" />
                  <span className="text-sm font-semibold">
                    Interactive Diagnostic Preview — Gradient Descent Dependency Chain
                  </span>
                </div>
                <span className="text-xs text-slate-300">
                  Click any concept node to inspect ORYN&apos;s diagnosis
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                  {PREVIEW_NODES.map((node, idx) => (
                    <div key={node.id} className="flex items-center gap-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        className={`px-4 py-3 rounded-xl border text-left transition-all ${
                          selectedNodeId === node.id
                            ? 'ring-2 ring-oryn-blue border-oryn-blue bg-white shadow-sm'
                            : 'border-oryn-border bg-oryn-soft hover:bg-white'
                        }`}
                      >
                        <div className="text-xs font-semibold text-oryn-navy">
                          {node.title}
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-medium border ${node.color}`}
                          >
                            {node.score}% · {node.status}
                          </span>
                        </div>
                      </button>
                      {idx < PREVIEW_NODES.length - 1 && (
                        <ArrowRight
                          className="w-4 h-4 text-oryn-slate shrink-0 hidden sm:block"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 rounded-xl bg-oryn-soft border border-oryn-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-oryn-slate">
                      Selected Concept Diagnosis: {selectedNode.title}
                    </div>
                    <p className="mt-1 text-sm text-oryn-text">{selectedNode.detail}</p>
                  </div>
                  <Link
                    to="/login"
                    className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-oryn-navy text-white text-xs font-semibold hover:bg-slate-800"
                  >
                    <span>Try Full Demo</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 & 6. Product Positioning: Problem & Solution */}
        <section className="py-20 border-b border-oryn-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold text-oryn-navy tracking-tight">
                Why generic AI tutors fall short
              </h2>
              <p className="mt-3 text-base text-oryn-slate">
                When a student struggles with an advanced concept, repeating the same
                explanation wastes time. Real mastery requires diagnosing what came before it.
              </p>
            </div>

            <div className="mt-10 grid md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl border border-oryn-border bg-oryn-soft">
                <div className="flex items-center gap-2 text-sm font-semibold text-oryn-slate">
                  <AlertCircle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  <span>Conventional AI Chatbots</span>
                </div>
                <ul className="mt-4 space-y-3 text-sm text-oryn-slate">
                  <li>• Re-explain the same advanced topic over and over.</li>
                  <li>• Have no structured model of concept prerequisites.</li>
                  <li>• Cannot distinguish observed weakness from missing foundations.</li>
                  <li>• Offer no deterministic, auditable mastery tracking.</li>
                </ul>
              </div>

              <div className="p-6 rounded-xl border border-blue-200 bg-blue-50/40">
                <div className="flex items-center gap-2 text-sm font-semibold text-oryn-navy">
                  <CheckCircle2 className="w-4 h-4 text-oryn-green" aria-hidden="true" />
                  <span>ORYN Learning Intelligence</span>
                </div>
                <ul className="mt-4 space-y-3 text-sm text-oryn-text">
                  <li>• Extracts concepts and validates a directed prerequisite DAG.</li>
                  <li>• Runs targeted diagnostics to gather real concept evidence.</li>
                  <li>• Traces struggles back to the earliest unresolved prerequisite.</li>
                  <li>• Generates targeted lessons, practice, and reassessment loops.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. How ORYN Works */}
        <section id="how-it-works" className="py-20 bg-oryn-soft border-b border-oryn-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl font-bold text-oryn-navy tracking-tight">
                From raw material to verified mastery
              </h2>
              <p className="mt-3 text-base text-oryn-slate">
                Every step in ORYN connects AI semantic analysis with deterministic
                backend validation.
              </p>
            </div>

            <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  step: '01',
                  title: 'Ingest Material',
                  desc: 'Upload a PDF, paste notes, or enter a topic. ORYN extracts and cleans text safely.',
                  icon: FileText,
                },
                {
                  step: '02',
                  title: 'Map Prerequisites',
                  desc: 'Concepts and directed dependencies are extracted and cycle-checked into a valid DAG.',
                  icon: GitBranch,
                },
                {
                  step: '03',
                  title: 'Diagnose & Detect Gaps',
                  desc: 'Weighted assessments calculate deterministic mastery and pinpoint root prerequisite gaps.',
                  icon: Target,
                },
                {
                  step: '04',
                  title: 'Learn & Reassess',
                  desc: 'Study multi-level lessons, complete practice, and reassess to verify real progress.',
                  icon: RefreshCw,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="p-6 rounded-xl bg-white border border-oryn-border shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-oryn-blue">
                        STEP {item.step}
                      </span>
                      <Icon className="w-5 h-5 text-oryn-navy" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-oryn-navy">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-oryn-slate leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7 & 8. Feature Showcase + Concept Graph Preview */}
        <section id="features" className="py-20 border-b border-oryn-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <h2 className="text-3xl font-bold text-oryn-navy tracking-tight">
              Built for clarity, rigor, and measurable progress
            </h2>
            <div className="mt-10 grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: Layers,
                  title: 'Interactive Concept Graph',
                  desc: 'Explore directed prerequisite chains with mastery color-coding, node inspection, and a full textual alternative.',
                },
                {
                  icon: BarChart3,
                  title: 'Evidence-Based Gap Report',
                  desc: 'Clearly separates observed weaknesses from inferred prerequisite gaps, complete with confidence indicators.',
                },
                {
                  icon: BookOpen,
                  title: 'Multi-Level Adaptive Lessons',
                  desc: 'Switch seamlessly between Simple, Detailed, and Technical explanations, plus common misconceptions and practice.',
                },
              ].map((feat) => {
                const Icon = feat.icon;
                return (
                  <div
                    key={feat.title}
                    className="p-6 rounded-xl border border-oryn-border bg-white"
                  >
                    <div className="w-10 h-10 rounded-lg bg-oryn-soft border border-oryn-border flex items-center justify-center text-oryn-blue">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-oryn-navy">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm text-oryn-slate leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9 & 10. Accessibility Section + Benefits for Learners */}
        <section id="accessibility" className="py-20 bg-oryn-navy text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-medium text-blue-200 mb-4">
                <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Accessible Education Track</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                Accessibility built into the core architecture
              </h2>
              <p className="mt-4 text-slate-300 leading-relaxed">
                Learning intelligence should never be locked behind visual-only graphs
                or rigid interfaces. ORYN adapts how content is presented to support
                diverse learners and low-bandwidth environments.
              </p>
              <div className="mt-6 grid sm:grid-cols-2 gap-3 text-sm text-slate-200">
                {[
                  'Full keyboard navigation',
                  'Adjustable font scaling',
                  'High-contrast mode',
                  'Reduced-motion toggle',
                  'Text-first low-bandwidth mode',
                  'Textual concept graph alternative',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-oryn-green shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl bg-white/5 border border-white/15">
              <h3 className="text-lg font-semibold">Who ORYN Helps</h3>
              <ul className="mt-4 space-y-4 text-sm text-slate-200">
                <li>
                  <strong className="text-white">Students tackling STEM & technical courses:</strong>{' '}
                  Stop guessing why a lecture feels overwhelming—find the exact prerequisite holding you back.
                </li>
                <li>
                  <strong className="text-white">Self-directed learners:</strong>{' '}
                  Turn any textbook PDF or study notes into a structured, personalized curriculum.
                </li>
                <li>
                  <strong className="text-white">Neurodivergent & low-bandwidth learners:</strong>{' '}
                  Switch to Text-First mode, scale typography, and navigate every workflow without a mouse.
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* 11. Final Call to Action */}
        <section className="py-20 bg-white">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-3xl font-bold text-oryn-navy tracking-tight">
              Ready to find your next breakthrough?
            </h2>
            <p className="mt-3 text-base text-oryn-slate">
              Launch a workspace with your own study material or explore the guided
              Gradient Descent demonstration in seconds.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-oryn-blue text-white font-semibold hover:bg-blue-600 transition-colors"
              >
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg border border-oryn-border text-oryn-navy font-semibold hover:bg-oryn-soft transition-colors"
              >
                <span>Launch Guest Demo</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Footer */}
      <footer className="border-t border-oryn-border bg-oryn-soft py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <OrynLogo size="sm" />
          <p className="text-xs text-oryn-slate">
            ORYN — Make Every Insight Count. Built for Ryze Hacks 2026 (AI in Education & Accessible Education).
          </p>
        </div>
      </footer>
    </div>
  );
}
