import { contextFactory, selectionFactory } from "../factories/context";
import {
  handleRowHeaderMouseDown,
  handleColumnHeaderMouseDown,
  handleCellAreaMouseDown,
  handleCellAreaDoubleClick,
  handleGlobalWheel,
} from "../../src/events/mouse";

describe("mouse", () => {
  const getContext = () =>
    contextFactory({
      luckysheet_select_save: selectionFactory([0, 0], [0, 0], 0, 0),
    });
  const cache = { editingCommentBoxEle: { dataset: { r: 0, c: 0 } } };
  const container = document.createElement("div");
  const cellInput = document.createElement("div");
  const fxInput = document.createElement("div");

  test("row header mouse down", async () => {
    const ctx = getContext();
    const mouseEvent = new MouseEvent("click", { button: 0 });
    mouseEvent.pageY = 99;
    handleRowHeaderMouseDown(
      ctx,
      cache,
      mouseEvent,
      container,
      cellInput,
      fxInput
    );
    expect(ctx.luckysheet_select_save[0].row_focus).toBe(4);
  });

  test("column header mouse down", async () => {
    const ctx = getContext();
    const mouseEvent = new MouseEvent("click", { button: 0 });
    mouseEvent.pageX = 369;
    handleColumnHeaderMouseDown(
      ctx,
      cache,
      mouseEvent,
      container,
      cellInput,
      fxInput
    );
    expect(ctx.luckysheet_select_save[0].column_focus).toBe(4);
  });

  test("cell mouse down", async () => {
    const ctx = getContext();
    const mouseEvent = new MouseEvent("click", { button: 0 });
    container.getBoundingClientRect = () => ({
      width: 1000,
      height: 400,
      left: 0,
      top: 0,
    });
    mouseEvent.pageX = 369;
    mouseEvent.pageY = 79;
    handleCellAreaMouseDown(
      ctx,
      cache,
      mouseEvent,
      cellInput,
      container,
      fxInput
    );
    expect(ctx.luckysheet_select_save[0].row_focus).toBe(3);
    expect(ctx.luckysheet_select_save[0].column_focus).toBe(4);
  });

  test("cell double click", async () => {
    const settings = { allowEdit: true };
    const ctx = getContext();
    const mouseEvent = new MouseEvent("dblclick", { button: 0 });
    mouseEvent.pageX = 369;
    mouseEvent.pageY = 79;
    ctx.luckysheet_select_save = selectionFactory([0, 4], [0, 4], 3, 4);
    handleCellAreaDoubleClick(ctx, cache, settings, mouseEvent, container);
    expect(ctx.luckysheetCellUpdate).toEqual([3, 4]);
  });

  describe("wheel scroll at a fractional devicePixelRatio (#767)", () => {
    // Browser zoom and OS display scaling never reach handleGlobalWheel directly.
    // They show up only as the scrollTop the browser reads back, rounded to a
    // device pixel, so these tests pass that rounded value in: 40.36 is what a
    // browser at 110% returns after scrollTop is set to 40. ctx.zoomRatio is the
    // sheet's own zoom, which only sets how many rows one wheel event moves.
    const rowEdges = [20, 40, 60, 80, 100, 120, 140, 160];
    const wheel = (scrollTop, deltaY, zoomRatio) => {
      const ctx = getContext();
      ctx.visibledatarow = rowEdges;
      ctx.visibledatacolumn = [100];
      ctx.zoomRatio = zoomRatio;
      const scrollbarY = { scrollTop };
      handleGlobalWheel(
        ctx,
        { deltaX: 0, deltaY, preventDefault: jest.fn() },
        {},
        { scrollLeft: 0 },
        scrollbarY
      );
      return scrollbarY.scrollTop;
    };

    test.each([
      // Sheet zoom 1, one row per wheel event: from an exact edge, as at 100%
      // browser zoom, then from the same edge read back past it, as at 110%.
      [40, -1, 1, 20],
      [40, 1, 1, 60],
      [40.36, -1, 1, 20],
      [40.36, 1, 1, 60],
      // Sheet zoom 0.5, two rows per wheel event.
      [60, -1, 0.5, 20],
      [60, 1, 0.5, 100],
      [60.36, -1, 0.5, 20],
      [60.36, 1, 0.5, 100],
    ])(
      "from scrollTop %p, deltaY %p at sheet zoom %p scrolls to %p",
      (scrollTop, deltaY, zoomRatio, expected) => {
        expect(wheel(scrollTop, deltaY, zoomRatio)).toBe(expected);
      }
    );
  });
});
