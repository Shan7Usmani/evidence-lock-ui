export type EvidenceKind = 'photo' | 'audio' | 'video' | 'screen'
export type EvidenceStatus = 'sealed' | 'flagged' | 'verified'

export type Evidence = {
  id: string
  title: string
  kind: EvidenceKind
  createdAt: string
  hash: string
  prevHash: string
  size: string
  device: string
  status: EvidenceStatus
  notes: string
}

function pseudoHash(seed: string) {
  let x = 2166136261
  for (const char of seed) x = Math.imul(x ^ char.charCodeAt(0), 16777619)
  let out = ''
  for (let i = 0; i < 8; i++) {
    x = Math.imul(x ^ (i + 0x9e3779b9), 16777619)
    out += x.toString(16).padStart(8, '0')
  }
  return out.slice(0, 64)
}

const ago = (hours: number) => new Date(Date.now() - hours * 3600_000).toISOString()

const base = [
  {
    id: 'EV-2048',
    title: 'Verbal exchange · corridor',
    kind: 'audio' as const,
    createdAt: ago(2),
    size: '4.2 MB',
    device: 'Pixel 8 · offline',
    status: 'sealed' as const,
    notes: 'Captured during scheduled check-in. Original retained in encrypted vault.',
  },
  {
    id: 'EV-2047',
    title: 'Screenshot · chat thread',
    kind: 'screen' as const,
    createdAt: ago(27),
    size: '1.8 MB',
    device: 'Pixel 8 · Wi-Fi',
    status: 'sealed' as const,
    notes: 'Trusted timestamp added after reconnection.',
  },
  {
    id: 'EV-2046',
    title: 'Parking area · still image',
    kind: 'photo' as const,
    createdAt: ago(74),
    size: '6.4 MB',
    device: 'Pixel 8 · offline',
    status: 'flagged' as const,
    notes: 'Re-digest mismatch detected. Compare with original before submission.',
  },
  {
    id: 'EV-2045',
    title: 'Voice note · 00:42',
    kind: 'audio' as const,
    createdAt: ago(121),
    size: '2.1 MB',
    device: 'Pixel 8 · Wi-Fi',
    status: 'sealed' as const,
    notes: 'Hash chain entry confirmed.',
  },
  {
    id: 'EV-2044',
    title: 'Screen recording · profile',
    kind: 'video' as const,
    createdAt: ago(190),
    size: '38.7 MB',
    device: 'Pixel 8 · Wi-Fi',
    status: 'verified' as const,
    notes: 'Manually re-verified by the user.',
  },
]

export const GENESIS_HASH = pseudoHash('evidence-lock-genesis-block')

export const seedEvidence: Evidence[] = base.map((item, index) => ({
  ...item,
  hash: pseudoHash(`${item.id}:${item.title}:hash`),
  prevHash: index === base.length - 1 ? GENESIS_HASH : pseudoHash(`${base[index + 1].id}:${base[index + 1].title}:hash`),
}))
