import { contextFactory } from "../factories/context";
import {
  handleOverlayTouchStart,
  handleOverlayTouchMove,
  handleOverlayTouchEnd,
} from "../../src/modules/mobile";

describe("mobile touch scroll", () => {
  test("scrolls 1:1 with finger movement across multiple touchmove events", () => {
    const ctx = contextFactory({ scrollLeft: 100, scrollTop: 200 });
    const globalCache = {};
    const scrollbarX = document.createElement("div");
    const scrollbarY = document.createElement("div");
    scrollbarX.scrollLeft = 100;
    scrollbarY.scrollTop = 200;

    handleOverlayTouchStart(
      ctx,
      { targetTouches: [{ pageX: 300, pageY: 400 }] },
      globalCache
    );

    // Move finger left 20px and up 30px
    handleOverlayTouchMove(
      ctx,
      { targetTouches: [{ pageX: 280, pageY: 370 }] },
      globalCache,
      scrollbarX,
      scrollbarY
    );
    expect(scrollbarX.scrollLeft).toBe(120);
    expect(scrollbarY.scrollTop).toBe(230);

    // Simulate onScroll updating ctx.scrollLeft / ctx.scrollTop
    ctx.scrollLeft = scrollbarX.scrollLeft;
    ctx.scrollTop = scrollbarY.scrollTop;

    // Move finger another left 15px and up 10px (total: -35px, -40px)
    handleOverlayTouchMove(
      ctx,
      { targetTouches: [{ pageX: 265, pageY: 360 }] },
      globalCache,
      scrollbarX,
      scrollbarY
    );
    expect(scrollbarX.scrollLeft).toBe(135);
    expect(scrollbarY.scrollTop).toBe(240);

    handleOverlayTouchEnd(globalCache);
    expect(globalCache.touchMoveStatus).toBe(false);
  });

  test("clamps scroll position at 0 and ignores multi-touch", () => {
    const ctx = contextFactory({ scrollLeft: 10, scrollTop: 10 });
    const globalCache = {};
    const scrollbarX = document.createElement("div");
    const scrollbarY = document.createElement("div");

    handleOverlayTouchStart(
      ctx,
      { targetTouches: [{ pageX: 100, pageY: 100 }] },
      globalCache
    );

    // Multi-touch should be ignored
    handleOverlayTouchMove(
      ctx,
      {
        targetTouches: [
          { pageX: 50, pageY: 50 },
          { pageX: 60, pageY: 60 },
        ],
      },
      globalCache,
      scrollbarX,
      scrollbarY
    );
    expect(scrollbarX.scrollLeft).toBe(0);
    expect(scrollbarY.scrollTop).toBe(0);

    // Swipe right/down past 0 should clamp to 0
    handleOverlayTouchMove(
      ctx,
      { targetTouches: [{ pageX: 150, pageY: 150 }] },
      globalCache,
      scrollbarX,
      scrollbarY
    );
    expect(scrollbarX.scrollLeft).toBe(0);
    expect(scrollbarY.scrollTop).toBe(0);
  });
});
