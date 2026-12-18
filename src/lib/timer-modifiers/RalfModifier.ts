export class RalfModifier {
  getCountdownValues(seconds: number): number[] {
    if (seconds < 5) {
      return this.countDownByOne(seconds)
    }

    const values: number[] = []
    let remaining = seconds

    while (remaining > 10) {
      values.push(remaining)
      remaining -= 2
    }

    if (remaining > 5) {
      values.push(remaining)
    }

    if (remaining >= 5) {
      values.push(5)
    }
    values.push(1)

    return values
  }

  private countDownByOne(seconds: number): number[] {
    const values: number[] = []

    for (let remaining = seconds; remaining > 0; remaining -= 1) {
      values.push(remaining)
    }

    return values
  }
}