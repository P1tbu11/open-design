import type { WorkspaceContextItem } from '@open-design/contracts';
import type { CanvasTabId } from '../../types';

export const CANVAS_PAGE_WORKSPACE_ID = 'workspace:canvas';

export type CanvasArtboardContext = {
  artboardId: string;
  title: string;
  path: string;
} | null;

type CanvasElementContext = NonNullable<CanvasArtboardContext> & {
  selector: string;
  label: string;
};

export type CanvasSelectionContext = {
  artboard: CanvasArtboardContext;
  picks: readonly CanvasElementContext[];
};

export function buildCanvasWorkspaceContext(
  tabId: CanvasTabId,
  tabLabel: string,
  artboard: CanvasArtboardContext,
): WorkspaceContextItem {
  return {
    id: CANVAS_PAGE_WORKSPACE_ID,
    kind: 'canvas',
    label: artboard?.title ?? tabLabel,
    tabId,
    ...artboard,
  };
}

export function canvasPickWorkspaceId(artboardId: string, selector: string): string {
  return `workspace:canvas:element:${artboardId}:${encodeURIComponent(selector)}`;
}

export function canvasWorkspaceItems(
  tabId: CanvasTabId,
  tabLabel: string,
  artboard: CanvasArtboardContext,
  picks: readonly CanvasElementContext[],
): WorkspaceContextItem[] {
  if (picks.length === 0) return [buildCanvasWorkspaceContext(tabId, tabLabel, artboard)];

  return picks.map((pick) => ({
    ...pick,
    id: canvasPickWorkspaceId(pick.artboardId, pick.selector),
    kind: 'canvas',
    label: `${pick.label} · ${pick.title}`,
    tabId,
  }));
}
