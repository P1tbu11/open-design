import { describe, expect, it } from 'vitest';

import type { CanvasPickedElement } from '../../src/components/canvas/artboard-inspect-bridge';
import { nextPickedElements } from '../../src/components/canvas/canvas-selection';

function pick(artboardId: string, selector: string): CanvasPickedElement {
  return {
    artboardId,
    parentArtboardId: artboardId,
    coordinateSpace: 'artboard-local',
    nodeKind: 'element',
    file: `${artboardId}.html`,
    selector,
    label: selector,
    text: '',
    htmlHint: '',
    rect: { x: 0, y: 0, width: 10, height: 10 },
  };
}

describe('canvas selection', () => {
  const title = pick('homepage', '#title');
  const button = pick('homepage', '#button');

  it('clears elements on a plain artboard click', () => {
    expect(nextPickedElements([title], {
      type: 'select-artboard',
      additive: false,
    })).toEqual([]);
  });

  it('keeps elements on a Shift-click on an artboard', () => {
    expect(nextPickedElements([title], {
      type: 'select-artboard',
      additive: true,
    })).toEqual([title]);
  });

  it('replaces the selection on a plain element click', () => {
    expect(nextPickedElements([title], {
      type: 'select-element',
      element: button,
      additive: false,
    })).toEqual([button]);
  });

  it('adds on Shift-click without duplicating an artboard and selector pair', () => {
    const add = (current: readonly CanvasPickedElement[], element: CanvasPickedElement) =>
      nextPickedElements(current, { type: 'select-element', element, additive: true });

    const both = add([title], button);
    expect(both).toEqual([title, button]);
    expect(add(both, pick('homepage', '#title'))).toEqual([title, button]);

    const otherTitle = pick('about', '#title');
    expect(add(both, otherTitle)).toEqual([title, button, otherTitle]);
  });
});
