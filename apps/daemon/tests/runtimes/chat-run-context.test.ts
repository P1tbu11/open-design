import { describe, expect, it } from 'vitest';

import {
  mergeRunContextSelections,
  normalizeWorkspaceContextItems,
  renderRunContextPrompt,
} from '../../src/runtimes/chat-run-context.js';

describe('chat run context helpers', () => {
  it('normalizes workspace context items and dedupes by kind/id', () => {
    expect(normalizeWorkspaceContextItems([
      { kind: 'browser', id: ' tab-1 ', label: ' Docs ', url: ' https://example.com/docs ' },
      { kind: 'browser', id: 'tab-1', label: 'Duplicate' },
      { kind: 'unknown', id: 'x', label: 'Ignored' },
      { kind: 'file', id: 'file-1', label: 'App', path: 'src/app.ts' },
      null,
    ])).toEqual([
      {
        kind: 'browser',
        id: 'tab-1',
        label: 'Docs',
        url: 'https://example.com/docs',
      },
      {
        kind: 'file',
        id: 'file-1',
        label: 'App',
        path: 'src/app.ts',
      },
    ]);
  });

  it('merges project metadata context before per-run context without duplicate ids', () => {
    expect(mergeRunContextSelections(
      { pluginIds: ['brand-kit'], connectorIds: ['figma'] },
      { pluginIds: ['brand-kit', 'motion'], mcpServerIds: ['browser'] },
    )).toEqual({
      pluginIds: ['brand-kit', 'motion'],
      mcpServerIds: ['browser'],
      connectorIds: ['figma'],
    });
  });

  it('retains the selected canvas artboard and drops unknown kinds', () => {
    expect(normalizeWorkspaceContextItems([
      {
        id: 'workspace:canvas',
        kind: 'canvas',
        label: 'Homepage',
        path: ' foo.html ',
        title: ' Homepage ',
        artboardId: ' artboard-1 ',
      },
      { kind: 'unknown', id: 'x', label: 'Ignored' },
    ])).toEqual([
      {
        id: 'workspace:canvas',
        kind: 'canvas',
        label: 'Homepage',
        path: 'foo.html',
        title: 'Homepage',
        artboardId: 'artboard-1',
      },
    ]);
  });

  it('gives the agent a file target for the selected canvas artboard', () => {
    const prompt = renderRunContextPrompt({
      workspaceItems: [{
        id: 'workspace:canvas',
        kind: 'canvas',
        label: 'Homepage',
        path: 'foo.html',
        title: 'Homepage',
        artboardId: 'artboard-1',
      }],
    }, {});

    expect(prompt).toContain('path: `foo.html`');
    expect(prompt).toContain('title: Homepage');
    expect(prompt).toContain('artboard: `artboard-1`');
    expect(prompt).toContain('the selected artboard is the default target');
  });

  it('keeps canvas element selectors and tells the agent what to edit', () => {
    const item = {
      id: 'workspace:canvas:element:artboard-1:%23title',
      kind: 'canvas',
      label: 'Title · Homepage',
      path: 'foo.html',
      artboardId: 'artboard-1',
      selector: ' #title ',
    };

    expect(normalizeWorkspaceContextItems([item])).toEqual([{ ...item, selector: '#title' }]);

    const prompt = renderRunContextPrompt({
      workspaceItems: [item, { ...item, id: 'button', selector: '#button' }],
    }, {});
    expect(prompt).toContain('selector: `#title`');
    expect(prompt).toContain('selector: `#button`');
    expect(prompt).toContain('the selected artboard is the default target');
    const elementHints = prompt.split('\n').filter((line) => line.includes('"this element" or "these"'));
    expect(elementHints).toHaveLength(1);
    expect(elementHints[0]).toContain('project-relative path');
    expect(elementHints[0]).toContain('edit the node with that selector');
  });

  it('renders selected workspace and connector context for the agent prompt', () => {
    const prompt = renderRunContextPrompt(
      {
        workspaceItems: [
          {
            kind: 'terminal',
            id: 'term-1',
            label: 'Dev server',
            tabId: 'terminal-tab',
          },
        ],
        connectorIds: ['figma'],
      },
      {
        contextConnectors: [
          {
            id: 'figma',
            name: 'Figma',
            provider: 'figma',
            status: 'connected',
          },
        ],
      },
    );

    expect(prompt).toContain('## Selected run context');
    expect(prompt).toContain('terminal: Dev server (`term-1`)');
    expect(prompt).toContain('Selected connectors');
    expect(prompt).toContain('- Figma (`figma`)');
  });
});
