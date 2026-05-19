export type SlidingBoard = number[];

export function makeSolved(size: number): SlidingBoard {
  const arr: number[] = [];
  for (let i = 0; i < size * size - 1; i++) arr.push(i);
  arr.push(-1);
  return arr;
}

export function isSolved(board: SlidingBoard): boolean {
  for (let i = 0; i < board.length - 1; i++) {
    if (board[i] !== i) return false;
  }
  return board[board.length - 1] === -1;
}

function neighborsOfEmpty(board: SlidingBoard, size: number): number[] {
  const emptyIdx = board.indexOf(-1);
  const r = Math.floor(emptyIdx / size);
  const c = emptyIdx % size;
  const out: number[] = [];
  if (r > 0) out.push(emptyIdx - size);
  if (r < size - 1) out.push(emptyIdx + size);
  if (c > 0) out.push(emptyIdx - 1);
  if (c < size - 1) out.push(emptyIdx + 1);
  return out;
}

export function canMove(board: SlidingBoard, size: number, idx: number): boolean {
  const emptyIdx = board.indexOf(-1);
  const r1 = Math.floor(idx / size);
  const c1 = idx % size;
  const r2 = Math.floor(emptyIdx / size);
  const c2 = emptyIdx % size;
  return (r1 === r2 && Math.abs(c1 - c2) === 1) || (c1 === c2 && Math.abs(r1 - r2) === 1);
}

export function slide(board: SlidingBoard, size: number, idx: number): SlidingBoard {
  if (!canMove(board, size, idx)) return board;
  const next = board.slice();
  const emptyIdx = next.indexOf(-1);
  next[emptyIdx] = next[idx];
  next[idx] = -1;
  return next;
}

export function shuffle(size: number, moves: number, seed = Date.now()): SlidingBoard {
  let s = seed;
  function rand(): number {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  }
  let board = makeSolved(size);
  let prevEmpty = -1;
  for (let m = 0; m < moves; m++) {
    const neighbors = neighborsOfEmpty(board, size).filter((n) => n !== prevEmpty);
    const pick = neighbors[Math.floor(rand() * neighbors.length)];
    prevEmpty = board.indexOf(-1);
    board = slide(board, size, pick);
  }
  if (isSolved(board)) return shuffle(size, moves, seed + 1);
  return board;
}
