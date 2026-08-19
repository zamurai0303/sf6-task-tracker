const GAMES = [1, 2, 3];
const ROUNDS = [1, 2, 3];

export const ROUND_LABELS = GAMES.flatMap((game) => ROUNDS.map((round) => `${game}-${round}`));
