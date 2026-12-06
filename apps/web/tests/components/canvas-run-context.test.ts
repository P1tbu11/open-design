import { describe, expect, it } from 'vitest';

import { buildCanvasWorkspaceContext } from '../../src/components/canvas/canvas-run-context';
import { CANVAS_TAB_ID } from '../../src/types';

describe('canvas workspace context', () => {
  it('uses the selected artboard as the file target', () => {
    expect(buildCanvasWorkspaceContext(CANVAS_TAB_ID, 'Canvas', {
      artboardId: 'artboard-1',
      title: 'Homepage',
      path: 'pages/landing.html',
    })).toEqual({
      id: 'workspace:canvas',
      kind: 'canvas',
      label: 'Homepage',
      tabId: CANVAS_TAB_ID,
      path: 'pages/landing.html',
      title: 'Homepage',
      artboardId: 'artboard-1',
    });
  });

  it('uses the localized tab label and no file target without an artboard', () => {
    expect(buildCanvasWorkspaceContext(CANVAS_TAB_ID, '画布', null)).toEqual({
      id: 'workspace:canvas',
      kind: 'canvas',
      label: '画布',
      tabId: CANVAS_TAB_ID,
    });
  });
});
