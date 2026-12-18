export type AlexRoundPlan = {
  firstRound: number
  lastRound: number
  rounds: number
  halvesLastRound: boolean
}

export class AlexModifier {
  getRoundPlan(requestedRounds: number): AlexRoundPlan {
    const removesTwoRounds = requestedRounds > 10
    const rounds = Math.max(0, requestedRounds - (removesTwoRounds ? 2 : 1))
    const firstRound = 2

    return {
      firstRound,
      lastRound: rounds > 0 ? firstRound + rounds - 1 : firstRound - 1,
      rounds,
      halvesLastRound: removesTwoRounds,
    }
  }
}