import type { CanvasPickedElement } from './artboard-inspect-bridge';

export function nextPickedElements(
  current: readonly CanvasPickedElement[],
  gesture:
    | { type: 'select-artboard'; additive: boolean }
    | { type: 'select-element'; element: CanvasPickedElement; additive: boolean },
): CanvasPickedElement[] {
  if (gesture.type === 'select-artboard') return gesture.additive ? [...current] : [];

  const { element, additive } = gesture;
  if (!additive) return [element];
  if (current.some((pick) => pick.artboardId === element.artboardId && pick.selector === element.selector)) {
    return [...current];
  }
  return [...current, element];
}
