export function historyPath(points: { x: number; y: number }[]) {
  let line = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const previous = points[i - 1];
    const next = points[i];
    const middle = (previous.x + next.x) / 2;
    line += ` C ${middle} ${previous.y}, ${middle} ${next.y}, ${next.x} ${next.y}`;
  }
  return line;
}
