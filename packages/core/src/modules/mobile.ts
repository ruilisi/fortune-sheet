import { Context } from "..";
import { GlobalCache } from "../types";

// export default function mobileinit(ctx: Context) {
//   ctx.cellMainSrollBarSize = 0;
//   // let luckysheet_touchmove_status = false;
//   // let luckysheet_touchmove_startPos = {};
//   // const luckysheet_touchhandle_status = false;
// }

export function handleOverlayTouchStart(
  ctx: Context,
  e: TouchEvent,
  globalCache: GlobalCache
) {
  if (e.targetTouches.length !== 1) return;
  const touch = e.targetTouches[0];
  if (!touch) return;
  globalCache.touchMoveStatus = true;
  globalCache.touchMoveStartPos = {
    x: touch.pageX,
    y: touch.pageY,
    vy: 0,
    moveType: "y",
    scrollTop: ctx.scrollTop,
    scrollLeft: ctx.scrollLeft,
  };
}

export function handleOverlayTouchMove(
  ctx: Context,
  e: TouchEvent,
  globalCache: GlobalCache,
  scrollbarX: HTMLDivElement,
  scrollbarY: HTMLDivElement
) {
  if (e.targetTouches.length > 1) return;
  const touch = e.targetTouches[0];
  if (!touch) return;
  if (globalCache.touchMoveStatus) {
    if (!globalCache.touchMoveStartPos) return;
    const slideX = touch.pageX - globalCache.touchMoveStartPos.x;
    const slideY = touch.pageY - globalCache.touchMoveStartPos.y;
    const startScrollLeft =
      globalCache.touchMoveStartPos.scrollLeft ?? ctx.scrollLeft;
    const startScrollTop =
      globalCache.touchMoveStartPos.scrollTop ?? ctx.scrollTop;
    const scrollLeft = Math.max(0, startScrollLeft - slideX);
    const scrollTop = Math.max(0, startScrollTop - slideY);
    scrollbarY.scrollTop = scrollTop;
    scrollbarX.scrollLeft = scrollLeft;

    globalCache.touchMoveStartPos.vy_y = slideY;
    globalCache.touchMoveStartPos.vy_x = slideX;
  }
}

export function handleOverlayTouchEnd(globalCache: GlobalCache) {
  globalCache.touchMoveStatus = false;
  globalCache.touchHandleStatus = false;
}
