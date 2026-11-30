/**
 * Where a horizontal month drag should settle.
 * `position` is in page units (1 = one month). Negative `velocityX` is a
 * finger moving left, which advances to the next month.
 */
export function monthPageTarget(startPosition: number, position: number, velocityX: number): number {
  'worklet';
  const startPage = Math.round(startPosition);
  const dragged = position - startPosition;
  let target = startPage;
  if (velocityX <= -700) target = startPage + 1;
  else if (velocityX >= 700) target = startPage - 1;
  else if (dragged >= 0.18) target = startPage + 1;
  else if (dragged <= -0.18) target = startPage - 1;

  // A drag that travels past a full month follows the page under the finger.
  if (dragged >= 1) target = Math.max(target, Math.round(position));
  if (dragged <= -1) target = Math.min(target, Math.round(position));
  return target;
}
