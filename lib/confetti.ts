const COLORS = ['#16233F', '#B8915A', '#B23B3B']

export function fireConfetti(opts: {
  particleCount?: number
  spread?: number
  origin?: { x?: number; y?: number }
  scalar?: number
} = {}) {
  void import('canvas-confetti').then(({ default: confetti }) => {
    confetti({ colors: COLORS, disableForReducedMotion: true, ...opts })
  })
}
