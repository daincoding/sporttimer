export class JensModifier {
  getCountdownValues(random: () => number): number[] {
    const randomValue = random()
    const normalizedValue = Number.isFinite(randomValue)
      ? Math.min(0.999999999, Math.max(0, randomValue))
      : 0
    const divisor = Math.floor(normalizedValue * 9) + 2

    return Array.from({ length: divisor - 1 }, (_, index) => {
      const tenths = divisor - index - 1
      return Number((tenths / divisor).toFixed(1))
    })
  }
}