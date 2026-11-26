import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudOff,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  FileText,
  Fingerprint,
  HardDrive,
  Hash,
  Home,
  KeyRound,
  LayoutDashboard,
  Library,
  LockKeyhole,
  LogOut,
  Mic,
  MonitorUp,
  Plus,
  RotateCcw,
  ScanLine,
  Search,
  Settings2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Wifi,
} from 'lucide-react'
import { Badge, Button, Input, Panel, Sheet, Toggle } from './components'
import { GENESIS_HASH, seedEvidence, type Evidence, type EvidenceKind } from './data'
import {
  cn,
  digestFile,
  formatDate,
  randomHash,
  shortHash,
  timeAgo,
} from './lib/utils'

type Route =
  | 'unlock'
  | 'dashboard'
  | 'capture'
  | 'library'
  | 'verify'
  | 'certificate'
  | 'settings'
  | 'safe'

type SettingsState = {
  offline: boolean
  trusted: boolean
  autoLock: boolean
  dummy: boolean
  biometrics: boolean
}

const routeLabels: Record<Route, string> = {
  unlock: 'Unlock',
  dashboard: 'Overview',
  capture: 'Capture evidence',
  library: 'Evidence vault',
  verify: 'Verify integrity',
  certificate: 'Certificate',
  settings: 'Settings',
  safe: 'Public mode',
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-mint to-cyan text-ink-950 shadow-[0_8px_28px_rgba(255,176,0,0.28)]">
        <ShieldCheck className="h-5 w-5" strokeWidth={2.4} />
        <span className="absolute -inset-1 rounded-2xl border border-mint/20" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <p className="font-display text-[15px] font-bold tracking-tight text-white">Evidence Lock</p>
          <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-neutral-500">Tamper-evident vault</p>
        </div>
      )}
    </div>
  )
}

function kindMeta(kind: EvidenceKind) {
  const map = {
    photo: { label: 'Photo', icon: Camera, tone: 'cyan' as const },
    audio: { label: 'Audio', icon: Mic, tone: 'mint' as const },
    video: { label: 'Video', icon: MonitorUp, tone: 'amber' as const },
    screen: { label: 'Screen', icon: ScanLine, tone: 'neutral' as const },
  }
  return map[kind]
}

function statusMeta(status: Evidence['status']) {
  const map = {
    sealed: { label: 'Sealed', tone: 'mint' as const, dot: 'bg-mint' },
    verified: { label: 'Verified', tone: 'cyan' as const, dot: 'bg-cyan' },
    flagged: { label: 'Review', tone: 'amber' as const, dot: 'bg-amber' },
  }
  return map[status]
}

function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-mint">{eyebrow}</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-[34px]">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

function UnlockScreen({
  pin,
  error,
  showPin,
  onPinChange,
  onTogglePin,
  onSubmit,
  onDemo,
}: {
  pin: string
  error: string
  showPin: boolean
  onPinChange: (value: string) => void
  onTogglePin: () => void
  onSubmit: () => void
  onDemo: (mode: 'secure' | 'guest') => void
}) {
  return (
    <main className="relative z-10 flex min-h-screen items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="grid w-full max-w-[1080px] overflow-hidden rounded-[30px] border border-white/10 bg-ink-900/70 shadow-[0_40px_120px_rgba(0,0,0,0.6)] backdrop-blur-2xl lg:grid-cols-[1.05fr_0.95fr]"
      >
        <section className="relative hidden overflow-hidden border-r border-white/[0.07] bg-gradient-to-br from-[#0a0a0a] via-[#000000] to-[#070707] p-10 lg:block">
          <div className="grid-bg absolute inset-0" />
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-mint/10 blur-[110px]" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-cyan/10 blur-[120px]" />
          <div className="relative flex h-full flex-col">
            <Badge tone="mint" className="w-fit">
              <ShieldCheck className="h-3 w-3" /> Secure by design
            </Badge>
            <div className="relative my-auto flex flex-1 items-center justify-center py-10">
              <div className="relative flex h-56 w-56 items-center justify-center">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="fingerprint-ring absolute inset-0 rounded-full border border-mint/25"
                    style={{ animationDelay: `${i * 1.05}s` }}
                  />
                ))}
                <div className="absolute inset-8 rounded-full border border-white/[0.08] bg-white/[0.02]" />
                <motion.div
                  animate={{ scale: [1, 1.04, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-mint/20 to-cyan/10 shadow-[0_0_80px_rgba(255,176,0,0.18)]"
                >
                  <Fingerprint className="h-16 w-16 text-mint" strokeWidth={1.2} />
                </motion.div>
                <div className="scan-line absolute left-8 right-8 h-px bg-gradient-to-r from-transparent via-mint to-transparent shadow-[0_0_16px_rgba(255,176,0,0.8)]" />
              </div>
            </div>
            <div>
              <h2 className="text-balance font-display text-4xl font-bold leading-[1.08] tracking-tight text-white">
                Proof that stays <span className="text-mint">untouched.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
                Capture it. Fingerprint it. Seal it. Every record is chained, timestamped and ready to verify.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  ['SHA-256 fingerprints', Hash],
                  ['Offline-first vault', HardDrive],
                  ['Certificate ready', FileCheck2],
                ].map(([label, Icon]) => (
                  <div key={label as string} className="flex items-center gap-3 text-sm text-neutral-300">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-mint/20 bg-mint/[0.07] text-mint">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    {label as string}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="relative bg-[#030303] p-7 sm:p-10 lg:p-12">
          <div className="flex items-center justify-between">
            <BrandMark />
            <Badge tone="neutral"><LockKeyhole className="h-3 w-3" /> Locked</Badge>
          </div>
          <div className="mt-14 lg:mt-20">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-neutral-500">Private access</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">Welcome back</h1>
            <p className="mt-2 text-sm text-neutral-500">Enter your 4-digit code to open your vault.</p>
          </div>
          <div className="mt-8">
            <label className="mb-2 block text-xs font-semibold text-neutral-400">Access code</label>
            <div className="relative">
              <Input
                type={showPin ? 'text' : 'password'}
                inputMode="numeric"
                autoComplete="off"
                maxLength={4}
                value={pin}
                onChange={(e) => onPinChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
                onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
                placeholder="••••"
                className={cn(
                  'hash-mono h-14 pl-5 pr-12 text-2xl tracking-[0.5em]',
                  error && 'border-danger/60 focus:border-danger/60 focus:ring-danger/10',
                )}
              />
              <button
                type="button"
                onClick={onTogglePin}
                className="absolute right-4 top-1/2 -tranneutral-y-1/2 text-neutral-500 transition hover:text-neutral-200"
                aria-label={showPin ? 'Hide code' : 'Show code'}
              >
                {showPin ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <AnimatePresence mode="wait">
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="mt-2 flex items-center gap-2 text-xs text-danger"
                >
                  <AlertTriangle className="h-3 w-3" /> {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <Button size="lg" className="mt-5 w-full" onClick={onSubmit} disabled={pin.length !== 4}>
            Unlock vault <ArrowUpRight className="h-4 w-4" />
          </Button>
          <div className="my-7 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/[0.07]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-600">Demo access</span>
            <span className="h-px flex-1 bg-white/[0.07]" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => onDemo('secure')}>
              <ShieldCheck className="h-4 w-4 text-mint" /> Secure
            </Button>
            <Button variant="secondary" onClick={() => onDemo('guest')}>
              <EyeOff className="h-4 w-4 text-amber" /> Dummy
            </Button>
          </div>
          <p className="mt-6 text-center text-[11px] leading-relaxed text-neutral-600">
            Secure PIN <span className="text-neutral-400">2468</span> · Dummy code <span className="text-neutral-400">1111</span>
          </p>
        </section>
      </motion.div>
    </main>
  )
}

function AppShell({
  route,
  onNavigate,
  guest,
  settings,
  children,
  onQuickExit,
  onUnlock,
}: {
  route: Route
  onNavigate: (route: Route) => void
  guest: boolean
  settings: SettingsState
  children: ReactNode
  onQuickExit: () => void
  onUnlock: () => void
}) {
  const fullNav = [
    { route: 'dashboard' as const, label: 'Overview', icon: LayoutDashboard },
    { route: 'capture' as const, label: 'Capture', icon: Camera },
    { route: 'library' as const, label: 'Evidence', icon: Library },
    { route: 'verify' as const, label: 'Verify', icon: ScanLine },
    { route: 'certificate' as const, label: 'Certificate', icon: FileText },
  ]
  const nav = guest ? fullNav.slice(0, 1) : fullNav

  return (
    <div className="relative z-10 flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-[252px] shrink-0 flex-col border-r border-white/[0.07] bg-ink-950/60 px-5 py-6 backdrop-blur-xl lg:flex">
        <div className="px-2"><BrandMark /></div>
        <div className="mt-10">
          <p className="mb-3 px-3 text-[9px] font-bold uppercase tracking-[0.24em] text-neutral-600">Workspace</p>
          <nav className="space-y-1">
            {nav.map(({ route: item, label, icon: Icon }) => (
              <button
                key={item}
                onClick={() => onNavigate(item)}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition',
                  route === item
                    ? 'bg-mint/[0.1] text-mint-soft shadow-[inset_0_0_0_1px_rgba(255,176,0,0.14)]'
                    : 'text-neutral-500 hover:bg-white/[0.04] hover:text-neutral-200',
                )}
              >
                <Icon className={cn('h-4 w-4', route === item && 'text-mint')} />
                {label}
                {route === item && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-mint" />}
              </button>
            ))}
          </nav>
        </div>
        <div className="mt-auto space-y-3">
          <button
            onClick={() => onNavigate('settings')}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition',
              route === 'settings' ? 'bg-white/[0.07] text-white' : 'text-neutral-500 hover:bg-white/[0.04] hover:text-neutral-200',
            )}
          >
            <Settings2 className="h-4 w-4" /> Settings
          </button>
          {guest && (
            <Button variant="outline" size="sm" className="w-full" onClick={onUnlock}>
              <KeyRound className="h-3.5 w-3.5" /> Unlock full mode
            </Button>
          )}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-300">
              <span className={cn('h-2 w-2 rounded-full', settings.offline ? 'bg-mint' : 'bg-amber')} />
              {settings.offline ? 'Offline mode active' : 'Connected'}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-neutral-600">
              {settings.offline ? 'Local vault only. No evidence leaves this device.' : 'Trusted timestamp service available.'}
            </p>
          </div>
          <Button variant="danger" size="sm" className="w-full" onClick={onQuickExit}>
            <LogOut className="h-3.5 w-3.5" /> Quick exit
          </Button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-950/75 backdrop-blur-xl">
          <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-5 py-4 lg:px-8">
            <div className="lg:hidden"><BrandMark compact /></div>
            <div className="hidden items-center gap-2 text-sm lg:flex">
              <span className="text-neutral-600">Workspace</span>
              <ChevronRight className="h-3 w-3 text-neutral-700" />
              <span className="font-semibold text-neutral-300">{routeLabels[route]}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              {guest && <Badge tone="amber"><EyeOff className="h-3 w-3" /> Dummy mode</Badge>}
              <Badge tone={settings.offline ? 'mint' : 'cyan'}>
                {settings.offline ? <CloudOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
                <span className="hidden sm:inline">{settings.offline ? 'Offline' : 'Online'}</span>
              </Badge>
              <Button variant="ghost" size="icon" onClick={onQuickExit} title="Quick exit (Ctrl+Shift+Q)" className="lg:hidden">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] px-5 pb-28 pt-7 lg:px-8 lg:pb-12">{children}</main>

        <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.08] bg-ink-950/90 px-2 pb-[max(8px,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-md items-center justify-around">
            {nav.map(({ route: item, label, icon: Icon }) => (
              <button
                key={item}
                onClick={() => onNavigate(item)}
                className={cn(
                  'flex min-w-[58px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition',
                  route === item ? 'text-mint' : 'text-neutral-600',
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                {label}
              </button>
            ))}
            <button
              onClick={() => onNavigate('settings')}
              className={cn(
                'flex min-w-[58px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition',
                route === 'settings' ? 'text-mint' : 'text-neutral-600',
              )}
            >
              <Settings2 className="h-[18px] w-[18px]" />
              Settings
            </button>
          </div>
        </nav>
      </div>
    </div>
  )
}

function Dashboard({
  evidence,
  guest,
  onNavigate,
  onOpenEvidence,
  onUnlock,
}: {
  evidence: Evidence[]
  guest: boolean
  onNavigate: (route: Route) => void
  onOpenEvidence: (item: Evidence) => void
  onUnlock: () => void
}) {
  const flagged = evidence.filter((item) => item.status === 'flagged').length
  const chainHead = evidence[0]?.hash ?? GENESIS_HASH

  if (guest) {
    return (
      <>
        <PageHeader
          eyebrow="Plain workspace"
          title="Good to see you."
          description="A simple, quiet space. Nothing private is shown here."
        />
        <Panel className="glass-strong relative overflow-hidden p-8 sm:p-12">
          <div className="grid-bg absolute inset-0" />
          <div className="relative max-w-xl">
            <Badge tone="amber"><EyeOff className="h-3 w-3" /> Dummy session</Badge>
            <h2 className="mt-6 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              This is your safe screen.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-400">
              You entered the dummy code. Evidence, hashes and certificates stay hidden. Press quick exit at any time to leave instantly.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button onClick={onUnlock}><KeyRound className="h-4 w-4" /> Open full workspace</Button>
              <Button variant="secondary" onClick={() => onNavigate('settings')}>Safety settings</Button>
            </div>
          </div>
        </Panel>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {([
            ['Nothing is exposed', EyeOff, 'Your vault disappears in dummy mode.'],
            ['Instant exit', LogOut, 'One tap returns to a neutral screen.'],
            ['Always local', HardDrive, 'No evidence is sent anywhere.'],
          ] as const).map(([title, Icon, text]) => (
            <Panel key={title as string} className="p-5">
              <Icon className="h-5 w-5 text-mint" />
              <p className="mt-4 text-sm font-semibold text-white">{title as string}</p>
              <p className="mt-1 text-xs leading-relaxed text-neutral-500">{text as string}</p>
            </Panel>
          ))}
        </div>
      </>
    )
  }

  const actions = [
    { title: 'Capture new evidence', text: 'Photo, audio, video or screen', icon: Camera, tone: 'mint' as const, route: 'capture' as const },
    { title: 'Verify integrity', text: 'Compare against sealed hash', icon: ScanLine, tone: 'cyan' as const, route: 'verify' as const },
    { title: 'Evidence vault', text: `${evidence.length} sealed records`, icon: Library, tone: 'amber' as const, route: 'library' as const },
    { title: 'Create certificate', text: 'Section 63 style PDF', icon: FileCheck2, tone: 'mint' as const, route: 'certificate' as const },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Your evidence is sealed."
        description="Everything stays on this device. You decide what to verify and what to share."
        actions={<Button onClick={() => onNavigate('capture')}><Plus className="h-4 w-4" /> New capture</Button>}
      />

      <section className="glass-strong relative overflow-hidden rounded-[30px] p-7 sm:p-9">
        <div className="grid-bg absolute inset-0" />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-mint/10 blur-[100px]" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-2xl">
            <Badge tone="mint"><Sparkles className="h-3 w-3" /> Chain head active</Badge>
            <h2 className="text-balance mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-[42px]">
              Seal the moment.<br /><span className="text-mint">Protect the proof.</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-neutral-400">
              Each item receives a SHA-256 fingerprint, a trusted time reference and a link to the previous record. One changed byte is enough to break the chain.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => onNavigate('capture')}>Start recording <ArrowUpRight className="h-4 w-4" /></Button>
              <Button size="lg" variant="secondary" onClick={() => onNavigate('verify')}><ScanLine className="h-4 w-4" /> Check an item</Button>
            </div>
            <div className="mt-7 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/20 px-4 py-3">
              <Hash className="h-4 w-4 shrink-0 text-mint" />
              <span className="hash-mono truncate text-[11px] text-neutral-500">{shortHash(chainHead, 28, 10)}</span>
              <Badge tone="neutral" className="ml-auto shrink-0">Latest</Badge>
            </div>
          </div>
          <div className="relative mx-auto flex h-40 w-40 items-center justify-center lg:mx-0">
            <div
              className="absolute inset-0 rounded-full"
              style={{ background: `conic-gradient(#ffb000 ${Math.max(72, 100 - flagged * 6)}%, rgba(255,255,255,0.06) 0)` }}
            />
            <div className="absolute inset-3 rounded-full bg-ink-900" />
            <div className="relative text-center">
              <p className="font-display text-3xl font-bold text-white">{Math.max(72, 100 - flagged * 6)}%</p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-500">Chain health</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {([
          ['Sealed records', evidence.length, ShieldCheck, 'mint'],
          ['Needs review', flagged, ShieldAlert, 'amber'],
          ['Storage used', '52 MB', HardDrive, 'cyan'],
          ['Last sync', '2m ago', Clock, 'neutral'],
        ] as const).map(([label, value, Icon, tone]) => (
          <Panel key={label as string} className="p-5">
            <div className="flex items-start justify-between">
              <span className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl',
                tone === 'mint' && 'bg-mint/10 text-mint',
                tone === 'amber' && 'bg-amber/10 text-amber',
                tone === 'cyan' && 'bg-cyan/10 text-cyan',
                tone === 'neutral' && 'bg-white/[0.05] text-neutral-400',
              )}>
                <Icon className="h-4 w-4" />
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-neutral-700" />
            </div>
            <p className="mt-5 font-display text-2xl font-bold text-white">{value as string}</p>
            <p className="mt-1 text-xs text-neutral-500">{label as string}</p>
          </Panel>
        ))}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ title, text, icon: Icon, tone, route }) => (
          <button
            key={title}
            onClick={() => onNavigate(route)}
            className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-5 text-left transition hover:-tranneutral-y-0.5 hover:border-mint/25 hover:bg-white/[0.05]"
          >
            <span className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl',
              tone === 'mint' && 'bg-mint/10 text-mint',
              tone === 'cyan' && 'bg-cyan/10 text-cyan',
              tone === 'amber' && 'bg-amber/10 text-amber',
            )}>
              <Icon className="h-4 w-4" />
            </span>
            <p className="mt-5 text-sm font-bold text-white">{title}</p>
            <p className="mt-1 text-xs text-neutral-500">{text}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-mint opacity-0 transition group-hover:opacity-100">
              Open <ChevronRight className="h-3 w-3" />
            </span>
          </button>
        ))}
      </div>

      <Panel className="mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
          <div>
            <h3 className="font-display text-base font-bold text-white">Recent evidence</h3>
            <p className="mt-1 text-xs text-neutral-500">Newest first · hash chained</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onNavigate('library')}>View all <ChevronRight className="h-3.5 w-3.5" /></Button>
        </div>
        <div className="divide-y divide-white/[0.05]">
          {evidence.slice(0, 4).map((item) => {
            const meta = kindMeta(item.kind)
            const status = statusMeta(item.status)
            const Icon = meta.icon
            return (
              <button
                key={item.id}
                onClick={() => onOpenEvidence(item)}
                className="flex w-full items-center gap-4 px-6 py-4 text-left transition hover:bg-white/[0.025]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.04] text-neutral-300">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-neutral-200">{item.title}</span>
                  <span className="hash-mono mt-1 block truncate text-[10px] text-neutral-600">{shortHash(item.hash, 18, 8)}</span>
                </span>
                <span className="hidden text-xs text-neutral-600 sm:block">{timeAgo(item.createdAt)}</span>
                <Badge tone={status.tone}>{status.label}</Badge>
              </button>
            )
          })}
        </div>
      </Panel>
    </>
  )
}

function CaptureScreen({
  kind,
  onKind,
  hash,
  busy,
  file,
  onFile,
  onSimulate,
  onSeal,
}: {
  kind: EvidenceKind
  onKind: (kind: EvidenceKind) => void
  hash: string | null
  busy: boolean
  file: File | null
  onFile: (file: File) => void
  onSimulate: () => void
  onSeal: () => void
}) {
  const tabs: { kind: EvidenceKind; label: string; icon: typeof Camera; hint: string }[] = [
    { kind: 'photo', label: 'Photo', icon: Camera, hint: 'Image / still frame' },
    { kind: 'audio', label: 'Audio', icon: Mic, hint: 'Voice / conversation' },
    { kind: 'video', label: 'Video', icon: MonitorUp, hint: 'Moving footage' },
    { kind: 'screen', label: 'Screen', icon: ScanLine, hint: 'Screenshot / recording' },
  ]
  const steps = [
    ['Original capture', 'Created on-device, never copied', Camera],
    ['SHA-256 fingerprint', 'Full-file digest in your browser', Hash],
    ['Time reference', 'Local clock + trusted sync when online', Clock],
    ['Encrypted vault', 'Key held by the app, not the cloud', LockKeyhole],
    ['Hash chain', 'Linked to the previous sealed record', ShieldCheck],
  ]

  return (
    <>
      <PageHeader
        eyebrow="Capture"
        title="Seal a new item."
        description="Choose a source, fingerprint the original, then seal it into the chain."
        actions={<Badge tone="mint"><ShieldCheck className="h-3 w-3" /> Local only</Badge>}
      />
      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <Panel className="overflow-hidden p-5 sm:p-7">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {tabs.map(({ kind: tab, label, icon: Icon, hint }) => (
              <button
                key={tab}
                onClick={() => onKind(tab)}
                className={cn(
                  'rounded-2xl border p-3 text-left transition',
                  kind === tab
                    ? 'border-mint/40 bg-mint/[0.09]'
                    : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15',
                )}
              >
                <Icon className={cn('h-4 w-4', kind === tab ? 'text-mint' : 'text-neutral-500')} />
                <p className={cn('mt-3 text-xs font-bold', kind === tab ? 'text-white' : 'text-neutral-400')}>{label}</p>
                <p className="mt-0.5 text-[10px] text-neutral-600">{hint}</p>
              </button>
            ))}
          </div>

          <div className="relative mt-6 flex min-h-[320px] items-center justify-center overflow-hidden rounded-[26px] border border-white/[0.08] bg-[#000000]">
            <div className="grid-bg absolute inset-0 opacity-80" />
            <div className="absolute left-6 top-6 h-12 w-12 rounded-tl-2xl border-l-2 border-t-2 border-mint/60" />
            <div className="absolute right-6 top-6 h-12 w-12 rounded-tr-2xl border-r-2 border-t-2 border-mint/60" />
            <div className="absolute bottom-6 left-6 h-12 w-12 rounded-bl-2xl border-b-2 border-l-2 border-mint/60" />
            <div className="absolute bottom-6 right-6 h-12 w-12 rounded-br-2xl border-b-2 border-r-2 border-mint/60" />
            <div className="scan-line absolute left-10 right-10 h-px bg-gradient-to-r from-transparent via-mint to-transparent" />
            <div className="relative text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-mint/20 bg-mint/[0.06]">
                {(() => { const Icon = tabs.find((t) => t.kind === kind)!.icon; return <Icon className="h-9 w-9 text-mint" strokeWidth={1.4} /> })()}
              </div>
              <p className="mt-5 font-display text-lg font-bold text-white">{tabs.find((t) => t.kind === kind)!.label} capture</p>
              <p className="mt-1 text-xs text-neutral-500">Original stays on this device</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <label htmlFor="capture-file">
                  <span className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-mint to-cyan px-5 text-sm font-semibold text-ink-950 shadow-[0_10px_34px_rgba(255,176,0,0.22)]">
                    <UploadCloud className="h-4 w-4" /> Choose file
                  </span>
                  <input
                    id="capture-file"
                    type="file"
                    className="sr-only"
                    accept={kind === 'photo' ? 'image/*' : kind === 'audio' ? 'audio/*' : kind === 'video' ? 'video/*' : 'image/*,video/*'}
                    onChange={(e) => { const selected = e.target.files?.[0]; if (selected) onFile(selected) }}
                  />
                </label>
                <Button variant="secondary" onClick={onSimulate} disabled={busy}>
                  <Sparkles className="h-4 w-4" /> Simulate capture
                </Button>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {busy && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-5">
                <div className="mb-2 flex justify-between text-xs text-neutral-500"><span>Fingerprinting original</span><span>SHA-256</span></div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]"><div className="shimmer h-full w-full rounded-full" /></div>
              </motion.div>
            )}
            {hash && !busy && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="glass-strong mt-5 rounded-2xl p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="mint"><CheckCircle2 className="h-3 w-3" /> Fingerprint created</Badge>
                  <span className="truncate text-xs text-neutral-500">{file ? file.name : 'Simulated original'}</span>
                </div>
                <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-600">SHA-256 digest</p>
                <div className="mt-2 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/25 px-4 py-3">
                  <code className="hash-mono min-w-0 flex-1 break-all text-[11px] leading-relaxed text-mint-soft">{hash}</code>
                </div>
                <Button className="mt-4 w-full sm:w-auto" size="lg" onClick={onSeal}>
                  <ShieldCheck className="h-4 w-4" /> Seal into vault
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </Panel>

        <div className="space-y-4">
          <Panel className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint/10 text-mint"><Fingerprint className="h-5 w-5" /></span>
              <div>
                <h3 className="font-display text-base font-bold text-white">Integrity pipeline</h3>
                <p className="text-xs text-neutral-500">Runs before anything is stored</p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {steps.map(([title, text, Icon], index) => (
                <motion.div
                  key={title as string}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.07 }}
                  className="relative flex gap-4"
                >
                  <div className="flex flex-col items-center">
                    <span className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border',
                      hash ? 'border-mint/30 bg-mint/[0.08] text-mint' : 'border-white/[0.08] bg-white/[0.03] text-neutral-500',
                    )}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    {index < steps.length - 1 && <span className="mt-2 h-7 w-px bg-white/[0.07]" />}
                  </div>
                  <div className="pt-1">
                    <p className="text-sm font-semibold text-neutral-200">{title as string}</p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">{text as string}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </Panel>
          <Panel className="border-amber/15 bg-amber/[0.035] p-5">
            <div className="flex gap-3">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
              <p className="text-xs leading-relaxed text-amber/80">
                Prototype note: capture and encryption are simulated. Only the SHA-256 digest is computed for real.
              </p>
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}

function LibraryScreen({
  evidence,
  query,
  onQuery,
  filter,
  onFilter,
  onSelect,
  onCapture,
}: {
  evidence: Evidence[]
  query: string
  onQuery: (value: string) => void
  filter: 'all' | EvidenceKind | 'flagged'
  onFilter: (value: 'all' | EvidenceKind | 'flagged') => void
  onSelect: (item: Evidence) => void
  onCapture: () => void
}) {
  const filters: { id: 'all' | EvidenceKind | 'flagged'; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'photo', label: 'Photos' },
    { id: 'audio', label: 'Audio' },
    { id: 'video', label: 'Video' },
    { id: 'screen', label: 'Screen' },
    { id: 'flagged', label: 'Review' },
  ]
  const filtered = evidence.filter((item) => {
    const matchesQuery = `${item.title} ${item.id} ${item.hash}`.toLowerCase().includes(query.toLowerCase())
    const matchesFilter = filter === 'all' || (filter === 'flagged' ? item.status === 'flagged' : item.kind === filter)
    return matchesQuery && matchesFilter
  })

  return (
    <>
      <PageHeader
        eyebrow="Vault"
        title="Evidence library."
        description="Every sealed record, with its digest and chain position."
        actions={<Button onClick={onCapture}><Plus className="h-4 w-4" /> Add evidence</Button>}
      />
      <Panel className="mb-5 flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -tranneutral-y-1/2 text-neutral-600" />
          <Input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search title, ID or hash..." className="pl-11" />
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {filters.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => onFilter(id)}
              className={cn(
                'shrink-0 rounded-lg px-3 py-2 text-xs font-semibold transition',
                filter === id ? 'bg-mint text-ink-950' : 'bg-white/[0.04] text-neutral-500 hover:bg-white/[0.08] hover:text-neutral-300',
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </Panel>

      {filtered.length === 0 ? (
        <Panel className="flex flex-col items-center justify-center p-14 text-center">
          <Search className="h-8 w-8 text-neutral-700" />
          <p className="mt-4 text-sm font-semibold text-neutral-300">No matching records</p>
          <p className="mt-1 text-xs text-neutral-600">Try a different search or filter.</p>
        </Panel>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item, index) => {
            const meta = kindMeta(item.kind)
            const status = statusMeta(item.status)
            const Icon = meta.icon
            return (
              <motion.button
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.3) }}
                onClick={() => onSelect(item)}
                className="group rounded-3xl border border-white/[0.08] bg-white/[0.025] p-5 text-left transition hover:-tranneutral-y-1 hover:border-mint/25 hover:bg-white/[0.05]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-neutral-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <Badge tone={status.tone}><span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />{status.label}</Badge>
                </div>
                <p className="mt-5 truncate text-sm font-bold text-white">{item.title}</p>
                <p className="mt-1 text-[11px] text-neutral-600">{item.id} · {meta.label} · {item.size}</p>
                <div className="mt-4 rounded-xl border border-white/[0.06] bg-black/20 px-3 py-2.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-neutral-600">SHA-256</p>
                  <p className="hash-mono mt-1 truncate text-[10px] text-neutral-400">{item.hash}</p>
                </div>
                <div className="mt-4 flex items-center justify-between text-[11px]">
                  <span className="text-neutral-600">{timeAgo(item.createdAt)}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-mint opacity-0 transition group-hover:opacity-100">
                    Details <ChevronRight className="h-3 w-3" />
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>
      )}
    </>
  )
}

function VerifyScreen({
  input,
  onInput,
  file,
  state,
  result,
  onFile,
  onHash,
  onSample,
  onCertificate,
}: {
  input: string
  onInput: (value: string) => void
  file: File | null
  state: 'idle' | 'scanning' | 'result'
  result: { ok: boolean; hash: string; match?: Evidence } | null
  onFile: (file: File) => void
  onHash: () => void
  onSample: () => void
  onCertificate: () => void
}) {
  const [dragging, setDragging] = useState(false)
  const onDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    const dropped = event.dataTransfer.files?.[0]
    if (dropped) onFile(dropped)
  }

  return (
    <>
      <PageHeader
        eyebrow="Integrity"
        title="Verify an original."
        description="Re-digest the file and compare it with the sealed hash. Only the digest is computed — the file never leaves your device."
        actions={<Badge tone="cyan"><ScanLine className="h-3 w-3" /> Web Crypto</Badge>}
      />
      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <label
            htmlFor="verify-file"
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              'flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed p-8 text-center transition',
              dragging ? 'border-mint bg-mint/[0.07]' : 'border-white/[0.1] bg-white/[0.02] hover:border-mint/40 hover:bg-mint/[0.03]',
            )}
          >
            <input id="verify-file" type="file" className="sr-only" onChange={(e) => { const chosen = e.target.files?.[0]; if (chosen) onFile(chosen) }} />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-mint/20 bg-mint/[0.06]">
              <UploadCloud className="h-9 w-9 text-mint" strokeWidth={1.4} />
              {state === 'scanning' && <span className="fingerprint-ring absolute inset-0 rounded-3xl border border-mint/40" />}
            </div>
            <p className="mt-6 font-display text-lg font-bold text-white">Drop the original here</p>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-neutral-500">
              We compute its SHA-256 digest locally and compare it with your sealed records.
            </p>
            <span className="mt-6 inline-flex h-10 items-center rounded-xl border border-white/10 bg-white/[0.05] px-4 text-xs font-semibold text-neutral-300">
              Browse files
            </span>
            {file && <p className="hash-mono mt-4 max-w-full truncate text-[10px] text-neutral-600">{file.name}</p>}
          </label>
          <Panel className="p-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-600">Or paste a digest</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <Input value={input} onChange={(e) => onInput(e.target.value)} placeholder="64-character SHA-256 hash" className="hash-mono text-xs" />
              <Button variant="secondary" onClick={onHash} disabled={!input.trim() || state === 'scanning'}>Compare</Button>
            </div>
            <button onClick={onSample} className="mt-3 text-xs font-semibold text-neutral-500 transition hover:text-mint">
              Try a tampered sample →
            </button>
          </Panel>
        </div>

        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {state === 'idle' && (
              <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Panel className="flex min-h-[330px] flex-col items-center justify-center p-8 text-center">
                  <div className="relative flex h-28 w-28 items-center justify-center">
                    {[0, 1].map((i) => <span key={i} className="fingerprint-ring absolute inset-0 rounded-full border border-white/[0.07]" style={{ animationDelay: `${i * 1.4}s` }} />)}
                    <Fingerprint className="h-14 w-14 text-neutral-700" strokeWidth={1} />
                  </div>
                  <p className="mt-6 font-display text-lg font-bold text-neutral-300">Awaiting original</p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-neutral-600">The result will appear here with the exact digest and matching record.</p>
                </Panel>
              </motion.div>
            )}
            {state === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <Panel className="flex min-h-[330px] flex-col items-center justify-center p-8 text-center">
                  <div className="relative flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border border-mint/20 bg-mint/[0.04]">
                    <div className="scan-line absolute left-4 right-4 h-px bg-mint shadow-[0_0_16px_rgba(255,176,0,0.8)]" />
                    <Hash className="h-12 w-12 text-mint" strokeWidth={1.2} />
                  </div>
                  <p className="mt-6 font-display text-lg font-bold text-white">Computing digest…</p>
                  <p className="mt-2 text-xs text-neutral-500">Reading bytes locally · SHA-256</p>
                </Panel>
              </motion.div>
            )}
            {state === 'result' && result && (
              <motion.div key="result" initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}>
                <Panel className={cn('min-h-[330px] overflow-hidden p-7', result.ok ? 'border-mint/25' : 'border-amber/25')}>
                  <div className={cn(
                    'flex h-14 w-14 items-center justify-center rounded-2xl',
                    result.ok ? 'bg-mint/12 text-mint' : 'bg-amber/12 text-amber',
                  )}>
                    {result.ok ? <CheckCircle2 className="h-7 w-7" /> : <AlertTriangle className="h-7 w-7" />}
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold text-white">
                    {result.ok ? 'Integrity confirmed' : 'No sealed match'}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                    {result.ok
                      ? 'The digest matches a sealed record. This file has not changed since it was fingerprinted.'
                      : 'This digest does not match any sealed record. The file may have been altered, or it is a new original.'}
                  </p>
                  {result.match && (
                    <div className="mt-5 rounded-2xl border border-mint/15 bg-mint/[0.04] p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-white">{result.match.title}</span>
                        <Badge tone="mint"><BadgeCheck className="h-3 w-3" /> Match</Badge>
                      </div>
                      <p className="hash-mono mt-2 break-all text-[10px] leading-relaxed text-mint-soft">{result.match.hash}</p>
                      <p className="mt-2 text-[11px] text-neutral-500">Sealed {formatDate(result.match.createdAt)}</p>
                    </div>
                  )}
                  <div className="mt-5">
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">Computed digest</p>
                    <p className="hash-mono mt-2 break-all rounded-xl border border-white/[0.07] bg-black/25 px-3 py-2.5 text-[10px] leading-relaxed text-neutral-400">{result.hash}</p>
                  </div>
                  {result.ok && (
                    <Button variant="secondary" className="mt-5" onClick={onCertificate}>
                      <FileCheck2 className="h-4 w-4" /> Add to certificate
                    </Button>
                  )}
                </Panel>
              </motion.div>
            )}
          </AnimatePresence>
          <Panel className="p-5">
            <div className="flex gap-3">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-mint" />
              <p className="text-xs leading-relaxed text-neutral-500">
                A matching hash proves the bytes are unchanged. It does not prove the event happened — that remains for a court to decide.
              </p>
            </div>
          </Panel>
        </div>
      </div>
    </>
  )
}

function CertificateScreen({
  evidence,
  selectedIds,
  onToggle,
  onSelectAll,
  onDownload,
}: {
  evidence: Evidence[]
  selectedIds: string[]
  onToggle: (id: string) => void
  onSelectAll: () => void
  onDownload: () => void
}) {
  const items = evidence.filter((item) => selectedIds.includes(item.id))
  const reference = `EL-${new Date().getFullYear()}-${String(evidence.length).padStart(3, '0')}`

  return (
    <>
      <PageHeader
        eyebrow="Certificate"
        title="Build a certificate."
        description="Select verified items and generate a Section 63-style evidence summary for a solicitor or support worker."
        actions={<Button onClick={onDownload} disabled={items.length === 0}><Download className="h-4 w-4" /> Download PDF</Button>}
      />
      <div className="grid gap-5 xl:grid-cols-[0.72fr_1.28fr]">
        <Panel className="h-fit p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">Select records</h3>
              <p className="mt-1 text-xs text-neutral-500">{selectedIds.length} of {evidence.length} selected</p>
            </div>
            <Button variant="ghost" size="sm" onClick={onSelectAll}>Select all</Button>
          </div>
          <div className="no-scrollbar mt-5 max-h-[560px] space-y-2 overflow-y-auto pr-1">
            {evidence.map((item) => {
              const checked = selectedIds.includes(item.id)
              const flagged = item.status === 'flagged'
              return (
                <button
                  key={item.id}
                  onClick={() => onToggle(item.id)}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition',
                    checked ? 'border-mint/30 bg-mint/[0.055]' : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15',
                  )}
                >
                  <span className={cn(
                    'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                    checked ? 'border-mint bg-mint text-ink-950' : 'border-white/20',
                  )}>
                    {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-neutral-200">{item.title}</span>
                    <span className="hash-mono mt-1 block truncate text-[10px] text-neutral-600">{shortHash(item.hash, 14, 6)}</span>
                  </span>
                  {flagged && <Badge tone="amber">Review</Badge>}
                </button>
              )
            })}
          </div>
        </Panel>

        <Panel className="print-sheet overflow-hidden p-4 sm:p-7">
          <div className="no-print mb-5 flex items-center justify-between gap-3">
            <Badge tone="neutral"><FileText className="h-3 w-3" /> Live preview</Badge>
            <span className="text-[11px] text-neutral-600">A4 · printable</span>
          </div>
          <div className="mx-auto max-w-[760px] bg-[#faf6ed] p-7 text-neutral-900 shadow-[0_18px_60px_rgba(0,0,0,0.35)] sm:p-11">
            <div className="flex items-start justify-between border-b-2 border-neutral-900 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-amber-700" />
                  <p className="text-sm font-bold tracking-tight">EVIDENCE LOCK</p>
                </div>
                <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-neutral-500">Digital evidence summary</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">Reference</p>
                <p className="hash-mono text-sm font-bold">{reference}</p>
                <p className="mt-1 text-[10px] text-neutral-500">{new Date().toLocaleDateString()}</p>
              </div>
            </div>

            <div className="mt-7">
              <h2 className="font-display text-2xl font-bold tracking-tight">Certificate of digital fingerprints</h2>
              <p className="mt-3 max-w-2xl text-[11px] leading-relaxed text-neutral-600">
                This record lists electronic items sealed by the user. Each SHA-256 digest identifies the exact bytes of the original file at the time of capture. Integrity can be re-checked by re-digesting the original.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-5 border-y border-neutral-300 py-4 text-[11px] sm:grid-cols-3">
              <div><p className="font-bold uppercase tracking-wider text-neutral-500">Prepared by</p><p className="mt-1 font-semibold">Evidence Lock user</p></div>
              <div><p className="font-bold uppercase tracking-wider text-neutral-500">Items listed</p><p className="mt-1 font-semibold">{items.length}</p></div>
              <div><p className="font-bold uppercase tracking-wider text-neutral-500">Chain head</p><p className="hash-mono mt-1 break-all font-semibold">{shortHash(evidence[0]?.hash ?? GENESIS_HASH, 12, 6)}</p></div>
            </div>

            <div className="mt-6 space-y-4">
              {items.length === 0 && <p className="text-xs italic text-neutral-500">No records selected.</p>}
              {items.map((item, index) => (
                <div key={item.id} className="break-inside-avoid rounded-lg border border-neutral-300 bg-white p-4">
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-xs font-bold">{String(index + 1).padStart(2, '0')}. {item.title}</p>
                    <span className="whitespace-nowrap text-[10px] text-neutral-500">{formatDate(item.createdAt)}</span>
                  </div>
                  <div className="mt-3 grid gap-2 text-[10px] sm:grid-cols-2">
                    <p><span className="font-bold">ID:</span> {item.id}</p>
                    <p><span className="font-bold">Type:</span> {kindMeta(item.kind).label}</p>
                    <p><span className="font-bold">Device:</span> {item.device}</p>
                    <p><span className="font-bold">Size:</span> {item.size}</p>
                  </div>
                  <div className="mt-3 rounded border border-neutral-200 bg-neutral-50 p-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-500">SHA-256 (original)</p>
                    <p className="hash-mono mt-1 break-all text-[10px] leading-relaxed">{item.hash}</p>
                  </div>
                  <div className="mt-2 rounded border border-neutral-200 bg-neutral-50 p-2.5">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-neutral-500">Previous chain digest</p>
                    <p className="hash-mono mt-1 break-all text-[10px] leading-relaxed">{item.prevHash}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-9 border-t border-neutral-300 pt-5 text-[10px] leading-relaxed text-neutral-500">
              <p className="font-bold text-neutral-700">Note for legal review</p>
              <p className="mt-1">
                This summary is a tool to assist solicitors and support workers. It does not determine admissibility. A certificate under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023 should be obtained through the proper legal process.
              </p>
            </div>
            <div className="mt-10 flex items-end justify-between gap-8">
              <div className="flex-1 border-t border-neutral-400 pt-2 text-[10px] text-neutral-500">User signature</div>
              <div className="flex-1 border-t border-neutral-400 pt-2 text-[10px] text-neutral-500">Date / place</div>
            </div>
          </div>
        </Panel>
      </div>
    </>
  )
}

function SettingsScreen({
  settings,
  onSetting,
  onUnlock,
}: {
  settings: SettingsState
  onSetting: (key: keyof SettingsState, value: boolean) => void
  onUnlock: () => void
}) {
  return (
    <>
      <PageHeader
        eyebrow="Preferences"
        title="Security settings."
        description="Offline-first defaults. Nothing here uploads or shares evidence."
        actions={<Badge tone="mint"><LockKeyhole className="h-3 w-3" /> Protected</Badge>}
      />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <Panel className="p-5 sm:p-7">
          <h3 className="font-display text-base font-bold text-white">Privacy controls</h3>
          <p className="mt-1 text-xs text-neutral-500">Tune how the app behaves in public and private spaces.</p>
          <div className="mt-6 space-y-3">
            <Toggle checked={settings.offline} onChange={(v) => onSetting('offline', v)} label="Offline-first operation" description="Keep all evidence and metadata on this device." />
            <Toggle checked={settings.trusted} onChange={(v) => onSetting('trusted', v)} label="Trusted timestamp when online" description="Add a signed time reference for the hash only." />
            <Toggle checked={settings.autoLock} onChange={(v) => onSetting('autoLock', v)} label="Auto-lock after 2 minutes" description="Return to the unlock screen when idle." />
            <Toggle checked={settings.dummy} onChange={(v) => onSetting('dummy', v)} label="Dummy-code mode" description="1111 opens a plain interface with no evidence." />
            <Toggle checked={settings.biometrics} onChange={(v) => onSetting('biometrics', v)} label="Biometric unlock" description="Prototype only — no real biometric integration." />
          </div>
        </Panel>
        <div className="space-y-4">
          <Panel className="glass-strong p-6">
            <Badge tone="mint"><ShieldCheck className="h-3 w-3" /> Local vault</Badge>
            <h3 className="mt-5 font-display text-xl font-bold text-white">Your data stays here.</h3>
            <p className="mt-2 text-xs leading-relaxed text-neutral-400">
              This prototype stores only evidence metadata in browser storage. File bytes are read to calculate a digest and then discarded.
            </p>
            <div className="mt-5 space-y-2 text-xs">
              {['SHA-256 via Web Crypto', 'No network upload', 'Quick exit shortcut'].map((item) => (
                <p key={item} className="flex items-center gap-2 text-neutral-400"><Check className="h-3 w-3 text-mint" /> {item}</p>
              ))}
            </div>
          </Panel>
          <Panel className="p-6">
            <h3 className="font-display text-base font-bold text-white">Demo access</h3>
            <p className="mt-2 text-xs text-neutral-500">Secure PIN 2468 · Dummy code 1111</p>
            <Button variant="outline" className="mt-4 w-full" onClick={onUnlock}><KeyRound className="h-4 w-4" /> Return to unlock</Button>
          </Panel>
        </div>
      </div>
    </>
  )
}

function SafeScreen({ onReturn }: { onReturn: () => void }) {
  const [clock, setClock] = useState(new Date())
  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 30_000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <main className="relative z-10 min-h-screen bg-black p-5 text-neutral-100">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300"><Home className="h-4 w-4" /> Public browser</div>
          <button onClick={onReturn} className="text-xs font-medium text-neutral-500 underline-offset-4 hover:underline">Return</button>
        </div>
        <div className="mt-16 rounded-3xl border border-white/10 bg-[#080808] p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-neutral-400">Today</p>
          <p className="mt-3 font-display text-6xl font-bold tracking-tight text-white">
            {clock.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
          <p className="mt-2 text-sm text-neutral-400">{clock.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <div className="mt-10 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/[0.035] p-5">
              <p className="text-xs text-neutral-500">Weather</p>
              <p className="mt-2 font-display text-2xl font-bold text-amber-300">22°</p>
              <p className="mt-1 text-xs text-neutral-400">Mostly clear</p>
            </div>
            <div className="rounded-2xl bg-white/[0.035] p-5">
              <p className="text-xs text-neutral-500">Notes</p>
              <p className="mt-2 text-sm text-neutral-500">Nothing saved on this device.</p>
            </div>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-neutral-600">Evidence Lock is hidden. You are safe to browse.</p>
      </div>
    </main>
  )
}

export default function App() {
  const [route, setRoute] = useState<Route>('unlock')
  const [unlocked, setUnlocked] = useState(false)
  const [guest, setGuest] = useState(false)
  const [pin, setPin] = useState('')
  const [pinError, setPinError] = useState('')
  const [showPin, setShowPin] = useState(false)
  const [evidence, setEvidence] = useState<Evidence[]>(() => {
    try {
      const raw = localStorage.getItem('el.evidence')
      return raw ? (JSON.parse(raw) as Evidence[]) : seedEvidence
    } catch {
      return seedEvidence
    }
  })
  const [selected, setSelected] = useState<Evidence | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [captureKind, setCaptureKind] = useState<EvidenceKind>('photo')
  const [captureHash, setCaptureHash] = useState<string | null>(null)
  const [captureBusy, setCaptureBusy] = useState(false)
  const [captureFile, setCaptureFile] = useState<File | null>(null)
  const [libraryQuery, setLibraryQuery] = useState('')
  const [libraryFilter, setLibraryFilter] = useState<'all' | EvidenceKind | 'flagged'>('all')
  const [verifyInput, setVerifyInput] = useState('')
  const [verifyFile, setVerifyFile] = useState<File | null>(null)
  const [verifyState, setVerifyState] = useState<'idle' | 'scanning' | 'result'>('idle')
  const [verifyResult, setVerifyResult] = useState<{ ok: boolean; hash: string; match?: Evidence } | null>(null)
  const [certificateIds, setCertificateIds] = useState<string[]>(() =>
    seedEvidence.filter((item) => item.status !== 'flagged').map((item) => item.id),
  )
  const [settings, setSettings] = useState<SettingsState>({
    offline: true,
    trusted: true,
    autoLock: true,
    dummy: true,
    biometrics: false,
  })
  const hashInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem('el.evidence', JSON.stringify(evidence))
  }, [evidence])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const quickExit = () => {
    setSelected(null)
    setDetailOpen(false)
    setRoute('safe')
    window.scrollTo({ top: 0 })
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'q') {
        event.preventDefault()
        quickExit()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const notify = (message: string) => setToast(message)

  const navigate = (next: Route) => {
    if (guest && !['dashboard', 'settings', 'safe'].includes(next)) {
      notify('Open the full workspace to use this feature.')
      return
    }
    setRoute(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const enter = (mode: 'secure' | 'guest') => {
    setUnlocked(true)
    setGuest(mode === 'guest')
    setPin('')
    setPinError('')
    setRoute('dashboard')
    window.scrollTo({ top: 0 })
    notify(mode === 'guest' ? 'Dummy workspace opened' : 'Secure workspace unlocked')
  }

  const handlePinChange = (value: string) => {
    setPin(value)
    setPinError('')
    if (value.length === 4) {
      if (value === '2468') enter('secure')
      else if (value === '1111') enter('guest')
      else {
        setPinError('That code is not recognised.')
        window.setTimeout(() => setPin(''), 450)
      }
    }
  }

  const openEvidence = (item: Evidence) => {
    setSelected(item)
    setDetailOpen(true)
  }

  const addEvidence = (title: string, kind: EvidenceKind, size: string, hash: string) => {
    const previous = evidence[0]?.hash ?? GENESIS_HASH
    const item: Evidence = {
      id: `EV-${2050 + evidence.length}`,
      title,
      kind,
      createdAt: new Date().toISOString(),
      hash,
      prevHash: previous,
      size,
      device: settings.offline ? 'This device · offline' : 'This device · online',
      status: 'sealed',
      notes: 'Sealed in this browser. Original bytes were not stored.',
    }
    setEvidence((current) => [item, ...current])
    setCertificateIds((current) => [item.id, ...current])
    return item
  }

  const handleCaptureFile = async (file: File) => {
    setCaptureFile(file)
    setCaptureBusy(true)
    try {
      const hash = await digestFile(file)
      setCaptureHash(hash)
      notify('SHA-256 fingerprint created')
    } catch {
      notify('Could not read that file')
    } finally {
      setCaptureBusy(false)
    }
  }

  const simulateCapture = async () => {
    setCaptureFile(null)
    setCaptureBusy(true)
    await new Promise((resolve) => window.setTimeout(resolve, 850))
    setCaptureHash(randomHash())
    setCaptureBusy(false)
    notify('Simulated capture fingerprinted')
  }

  const sealCapture = () => {
    if (!captureHash) return
    const titles: Record<EvidenceKind, string> = {
      photo: 'New photo evidence',
      audio: 'New audio evidence',
      video: 'New video evidence',
      screen: 'New screen evidence',
    }
    const size = captureFile ? `${(captureFile.size / 1024 / 1024).toFixed(1)} MB` : 'Simulated'
    const item = addEvidence(titles[captureKind], captureKind, size, captureHash)
    setCaptureHash(null)
    setCaptureFile(null)
    setLibraryFilter('all')
    setLibraryQuery('')
    navigate('library')
    notify(`${item.id} sealed into the chain`)
  }

  const runFileVerification = async (file: File) => {
    setVerifyFile(file)
    setVerifyState('scanning')
    setVerifyResult(null)
    try {
      const hash = await digestFile(file)
      const match = evidence.find((item) => item.hash.toLowerCase() === hash.toLowerCase())
      setVerifyResult({ ok: Boolean(match), hash, match })
      setVerifyState('result')
    } catch {
      setVerifyState('idle')
      notify('Could not read that file')
    }
  }

  const runHashVerification = () => {
    const hash = verifyInput.trim()
    if (!hash) return
    setVerifyFile(null)
    setVerifyState('scanning')
    window.setTimeout(() => {
      const match = evidence.find((item) => item.hash.toLowerCase() === hash.toLowerCase())
      setVerifyResult({ ok: Boolean(match), hash, match })
      setVerifyState('result')
    }, 700)
  }

  const loadTamperedSample = () => {
    setVerifyFile(null)
    setVerifyState('scanning')
    window.setTimeout(() => {
      const hash = randomHash()
      setVerifyResult({ ok: false, hash })
      setVerifyState('result')
      setVerifyInput(hash)
    }, 700)
  }

  const copyHash = async (hash: string) => {
    try {
      await navigator.clipboard.writeText(hash)
      notify('Digest copied')
    } catch {
      notify('Clipboard unavailable')
    }
  }

  const downloadCertificate = async () => {
    const items = evidence.filter((item) => certificateIds.includes(item.id))
    if (items.length === 0) {
      notify('Select at least one record')
      return
    }
    const { jsPDF } = await import('jspdf')
    const doc = new jsPDF('p', 'mm', 'a4')
    doc.setFillColor(10, 16, 27)
    doc.rect(0, 0, 210, 34, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(16)
    doc.text('EVIDENCE LOCK', 16, 16)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text('Digital Evidence Summary - Section 63 support document', 16, 24)
    doc.setTextColor(30, 41, 59)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text('Certificate of digital fingerprints', 16, 48)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    const intro = doc.splitTextToSize(
      'This record lists electronic items sealed by the user. Each SHA-256 digest identifies the exact bytes of the original at the time of capture. Integrity may be re-checked by re-digesting the original. This summary does not determine admissibility.',
      178,
    )
    doc.text(intro, 16, 57)
    let y = 57 + intro.length * 4.5 + 4
    doc.setFont('helvetica', 'bold')
    doc.text(`Reference: EL-${new Date().getFullYear()}-${String(evidence.length).padStart(3, '0')}`, 16, y)
    doc.text(`Items: ${items.length}    Date: ${new Date().toLocaleDateString()}`, 110, y)
    y += 8
    items.forEach((item, index) => {
      if (y > 255) {
        doc.addPage()
        y = 20
      }
      doc.setDrawColor(210)
      doc.roundedRect(16, y, 178, 38, 2, 2)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(10)
      doc.text(`${String(index + 1).padStart(2, '0')}. ${item.title}`.slice(0, 72), 21, y + 7)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      doc.text(`${item.id}  |  ${kindMeta(item.kind).label}  |  ${item.size}  |  ${formatDate(item.createdAt)}`, 21, y + 13)
      doc.text('SHA-256:', 21, y + 20)
      doc.setFont('courier', 'normal')
      doc.text(doc.splitTextToSize(item.hash, 165), 21, y + 25)
      doc.setFont('helvetica', 'normal')
      doc.text(`Previous chain digest: ${shortHash(item.prevHash, 18, 8)}`, 21, y + 34)
      y += 44
    })
    if (y > 235) {
      doc.addPage()
      y = 20
    }
    doc.setFont('helvetica', 'bold')
    doc.text('Note for legal review', 16, y)
    doc.setFont('helvetica', 'normal')
    const note = doc.splitTextToSize('Obtain a certificate under Section 63 of the Bharatiya Sakshya Adhiniyam, 2023 through the proper legal process. User signature: ____________________   Date/place: ____________________', 178)
    doc.text(note, 16, y + 6)
    doc.save('Evidence-Lock-Certificate.pdf')
    notify('Certificate PDF downloaded')
  }

  const setSetting = (key: keyof SettingsState, value: boolean) =>
    setSettings((current) => ({ ...current, [key]: value }))

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return <Dashboard evidence={evidence} guest={guest} onNavigate={navigate} onOpenEvidence={openEvidence} onUnlock={() => navigate('unlock')} />
      case 'capture':
        return <CaptureScreen kind={captureKind} onKind={setCaptureKind} hash={captureHash} busy={captureBusy} file={captureFile} onFile={handleCaptureFile} onSimulate={simulateCapture} onSeal={sealCapture} />
      case 'library':
        return <LibraryScreen evidence={evidence} query={libraryQuery} onQuery={setLibraryQuery} filter={libraryFilter} onFilter={setLibraryFilter} onSelect={openEvidence} onCapture={() => navigate('capture')} />
      case 'verify':
        return <VerifyScreen input={verifyInput} onInput={setVerifyInput} file={verifyFile} state={verifyState} result={verifyResult} onFile={runFileVerification} onHash={runHashVerification} onSample={loadTamperedSample} onCertificate={() => navigate('certificate')} />
      case 'certificate':
        return <CertificateScreen evidence={evidence} selectedIds={certificateIds} onToggle={(id) => setCertificateIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])} onSelectAll={() => setCertificateIds(evidence.map((item) => item.id))} onDownload={downloadCertificate} />
      case 'settings':
        return <SettingsScreen settings={settings} onSetting={setSetting} onUnlock={() => { setUnlocked(false); setRoute('unlock') }} />
      default:
        return null
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950">
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-60" />
      <div className="pointer-events-none fixed -left-40 top-0 h-[520px] w-[520px] rounded-full bg-mint/[0.07] blur-[140px]" />
      <div className="pointer-events-none fixed -right-40 top-1/3 h-[520px] w-[520px] rounded-full bg-cyan/[0.06] blur-[150px]" />
      <div className="noise pointer-events-none fixed inset-0 opacity-[0.018]" />

      {!unlocked ? (
        <UnlockScreen
          pin={pin}
          error={pinError}
          showPin={showPin}
          onPinChange={handlePinChange}
          onTogglePin={() => setShowPin((value) => !value)}
          onSubmit={() => {
            if (pin === '2468') enter('secure')
            else if (pin === '1111') enter('guest')
            else {
              setPinError('That code is not recognised.')
              window.setTimeout(() => setPin(''), 450)
            }
          }}
          onDemo={enter}
        />
      ) : route === 'safe' ? (
        <SafeScreen onReturn={() => navigate('dashboard')} />
      ) : (
        <AppShell route={route} onNavigate={navigate} guest={guest} settings={settings} onQuickExit={quickExit} onUnlock={() => navigate('unlock')}>
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </AppShell>
      )}

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="fixed bottom-24 left-1/2 z-[60] flex -tranneutral-x-1/2 items-center gap-2 rounded-full border border-mint/25 bg-ink-800/95 px-5 py-3 text-xs font-semibold text-neutral-100 shadow-[0_18px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:bottom-8"
          >
            <CheckCircle2 className="h-4 w-4 text-mint" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet
        open={detailOpen && Boolean(selected)}
        onOpenChange={setDetailOpen}
        eyebrow={selected ? `${selected.id} · sealed record` : ''}
        title={selected?.title ?? 'Evidence detail'}
        footer={selected && (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => copyHash(selected.hash)}><Copy className="h-4 w-4" /> Copy digest</Button>
            <Button onClick={() => { setDetailOpen(false); navigate('verify') }}><ScanLine className="h-4 w-4" /> Verify integrity</Button>
          </div>
        )}
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <Badge tone={statusMeta(selected.status).tone}><span className={cn('h-1.5 w-1.5 rounded-full', statusMeta(selected.status).dot)} />{statusMeta(selected.status).label}</Badge>
              <span className="text-xs text-neutral-500">{timeAgo(selected.createdAt)}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"><p className="text-[9px] uppercase tracking-wider text-neutral-600">Type</p><p className="mt-1 font-semibold text-neutral-200">{kindMeta(selected.kind).label}</p></div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"><p className="text-[9px] uppercase tracking-wider text-neutral-600">Size</p><p className="mt-1 font-semibold text-neutral-200">{selected.size}</p></div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"><p className="text-[9px] uppercase tracking-wider text-neutral-600">Captured</p><p className="mt-1 font-semibold text-neutral-200">{formatDate(selected.createdAt)}</p></div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3"><p className="text-[9px] uppercase tracking-wider text-neutral-600">Device</p><p className="mt-1 font-semibold text-neutral-200">{selected.device}</p></div>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">Original SHA-256</p>
              <div className="mt-2 rounded-xl border border-mint/15 bg-mint/[0.035] p-3">
                <p className="hash-mono break-all text-[11px] leading-relaxed text-mint-soft">{selected.hash}</p>
              </div>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">Previous chain digest</p>
              <p className="hash-mono mt-2 break-all rounded-xl border border-white/[0.07] bg-black/20 p-3 text-[11px] leading-relaxed text-neutral-400">{selected.prevHash}</p>
            </div>
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">Integrity timeline</p>
              <div className="mt-3 space-y-3">
                {[
                  ['Original captured', 'Device clock recorded'],
                  ['Fingerprint created', 'SHA-256 digest stored'],
                  ['Chain link added', 'Previous digest attached'],
                  ['Sealed in vault', 'Ready for verification'],
                ].map(([title, text], index) => (
                  <div key={title} className="flex gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-mint/25 bg-mint/[0.06] text-[10px] font-bold text-mint">{index + 1}</span>
                    <div><p className="text-xs font-semibold text-neutral-200">{title}</p><p className="mt-0.5 text-[11px] text-neutral-600">{text}</p></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-neutral-600">Notes</p>
              <p className="mt-2 text-xs leading-relaxed text-neutral-400">{selected.notes}</p>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  )
}
