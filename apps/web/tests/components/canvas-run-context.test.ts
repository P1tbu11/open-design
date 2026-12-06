import { describe, expect, it } from 'vitest';

import {
  buildCanvasWorkspaceContext,
  canvasWorkspaceItems,
} from '../../src/components/canvas/canvas-run-context';
import { CANVAS_TAB_ID } from '../../src/types';

describe('canvas workspace context', () => {
  const homepage = { artboardId: 'artboard-1', title: 'Homepage', path: 'pages/landing.html' };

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

  it('uses one page chip when no element is selected', () => {
    expect(canvasWorkspaceItems(CANVAS_TAB_ID, 'Canvas', homepage, [])).toEqual([{
      ...homepage,
      id: 'workspace:canvas',
      kind: 'canvas',
      label: 'Homepage',
      tabId: CANVAS_TAB_ID,
    }]);
  });

  it('uses one tab chip when there is no artboard or element', () => {
    expect(canvasWorkspaceItems(CANVAS_TAB_ID, '画布', null, [])).toEqual([{
      id: 'workspace:canvas',
      kind: 'canvas',
      label: '画布',
      tabId: CANVAS_TAB_ID,
    }]);
  });

  it('uses one chip per picked element and omits the page chip', () => {
    expect(canvasWorkspaceItems(CANVAS_TAB_ID, 'Canvas', homepage, [
      { ...homepage, selector: '#title', label: 'Title' },
      { ...homepage, selector: 'main > button', label: 'Button' },
    ])).toEqual([
      {
        ...homepage,
        id: 'workspace:canvas:element:artboard-1:%23title',
        kind: 'canvas',
        label: 'Title · Homepage',
        tabId: CANVAS_TAB_ID,
        selector: '#title',
      },
      {
        ...homepage,
        id: 'workspace:canvas:element:artboard-1:main%20%3E%20button',
        kind: 'canvas',
        label: 'Button · Homepage',
        tabId: CANVAS_TAB_ID,
        selector: 'main > button',
      },
    ]);
  });
});
