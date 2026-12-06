import type { WorkspaceContextItem } from '@open-design/contracts';
import type { CanvasTabId } from '../../types';

export type CanvasArtboardContext = {
  artboardId: string;
  title: string;
  path: string;
} | null;

export function buildCanvasWorkspaceContext(
  tabId: CanvasTabId,
  tabLabel: string,
  artboard: CanvasArtboardContext,
): WorkspaceContextItem {
  return {
    id: 'workspace:canvas',
    kind: 'canvas',
    label: artboard?.title ?? tabLabel,
    tabId,
    ...artboard,
  };
}
