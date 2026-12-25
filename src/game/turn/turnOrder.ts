// 시작할 때 주사위로 차례 순서 정하기. (2026-12-25 사용자 결정)
// [결정] 각자 주사위 2개를 굴려 합이 큰 사람부터. 1등 자리가 동점이면 그 사람들만 다시 굴린다.
//        1등이 아닌 자리의 동점은 다시 굴리지 않고 입력한 순서(앞사람 먼저)를 따른다.
// [결정] 주사위 값은 밖에서 만들어 넣는다(gameReducer와 같은 원칙). 테스트에서 원하는 눈을 넣을 수 있다.

/** 한 판(라운드)의 굴림. participants는 플레이어 번호(입력 순서), sums는 같은 위치의 합(아직 안 굴렸으면 null) */
export type OrderRound = {
  participants: readonly number[];
  sums: readonly (number | null)[];
};

export type TurnOrderState = { rounds: readonly OrderRound[] };

export function startTurnOrder(playerCount: number): TurnOrderState {
  const everyone = Array.from({ length: playerCount }, (_, index) => index);
  return { rounds: [newRound(everyone)] };
}

/** 지금 굴릴 사람의 플레이어 번호. 순서가 다 정해졌으면 null */
export function nextRoller(state: TurnOrderState): number | null {
  const round = lastRound(state);
  const index = round.sums.indexOf(null);
  return index === -1 ? null : round.participants[index];
}

/** 지금 굴릴 사람의 합을 기록한다. 라운드가 끝났는데 1등이 동점이면 그 사람들로 새 라운드를 연다. */
export function recordOrderRoll(
  state: TurnOrderState,
  sum: number,
): TurnOrderState {
  const round = lastRound(state);
  const index = round.sums.indexOf(null);
  if (index === -1) {
    return state;
  }
  const sums = round.sums.map((value, position) =>
    position === index ? sum : value,
  );
  const rounds = [
    ...state.rounds.slice(0, -1),
    { participants: round.participants, sums },
  ];

  const isRoundComplete = !sums.includes(null);
  if (!isRoundComplete) {
    return { rounds };
  }
  const tiedTop = topTiedParticipants({
    participants: round.participants,
    sums,
  });
  if (tiedTop.length > 1) {
    return { rounds: [...rounds, newRound(tiedTop)] };
  }
  return { rounds };
}

/** 정해진 차례 순서 (플레이어 번호 목록). 아직 정해지지 않았으면 null */
export function decidedOrder(state: TurnOrderState): number[] | null {
  if (nextRoller(state) !== null) {
    return null;
  }
  return orderWithinRound(state, 0);
}

/**
 * roundIndex번째 라운드의 참가자 순서.
 * 1. 합이 큰 순으로 줄 세운다 (같으면 입력 순서)
 * 2. 1등이 동점이면, 그 사람들의 순서는 다음 라운드에서 정한다
 */
function orderWithinRound(state: TurnOrderState, roundIndex: number): number[] {
  const round = state.rounds[roundIndex];
  const sorted = sortBySumDescending(round);
  const tiedTop = topTiedParticipants(round);
  if (tiedTop.length <= 1) {
    return sorted;
  }
  const rest = sorted.filter((player) => !tiedTop.includes(player));
  return [...orderWithinRound(state, roundIndex + 1), ...rest];
}

function sortBySumDescending(round: OrderRound): number[] {
  const entries = round.participants.map((player, position) => ({
    player,
    sum: round.sums[position] ?? 0,
  }));
  // [주의] Array.prototype.sort는 같은 값의 원래 순서를 지킨다(안정 정렬). 그래서 동점이면 입력 순서가 유지된다.
  return entries
    .sort((first, second) => second.sum - first.sum)
    .map((entry) => entry.player);
}

function topTiedParticipants(round: OrderRound): number[] {
  const sums = round.sums.map((value) => value ?? 0);
  const best = Math.max(...sums);
  return round.participants.filter((_, position) => sums[position] === best);
}

function newRound(participants: readonly number[]): OrderRound {
  return { participants, sums: participants.map(() => null) };
}

function lastRound(state: TurnOrderState): OrderRound {
  return state.rounds[state.rounds.length - 1];
}
