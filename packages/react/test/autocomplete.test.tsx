import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { defaultContext, defaultSettings } from "@fortune-sheet/core";
import WorkbookContext from "../src/context";
import AutocompleteList from "../src/components/SheetOverlay/AutocompleteList";

jest.mock("@fortune-sheet/core", () => ({
  ...jest.requireActual("@fortune-sheet/core"),
  jfrefreshgrid: jest.fn(),
}));

const createContext = () =>
  ({
    ...defaultContext({
      globalCache: { undoList: [], redoList: [] },
    } as any),
    currentSheetId: "sheet1",
    luckysheetfile: [
      {
        id: "sheet1",
        name: "Sheet1",
        data: [[{ v: "" }], [{ v: "apple" }], [{ v: "avocado" }]],
        dataVerification: {},
      },
    ],
    luckysheet_select_save: [
      { row: [0, 0], column: [0, 0], row_focus: 0, column_focus: 0 },
    ],
    visibledatacolumn: [100, 200],
    visibledatarow: [20, 40],
  } as any);

describe("AutocompleteList", () => {
  let input: HTMLDivElement;

  beforeEach(() => {
    input = document.createElement("div");
    input.id = "luckysheet-rich-text-editor";
    input.textContent = "";
    document.body.appendChild(input);
  });

  afterEach(() => {
    input.remove();
  });

  it("does not let suggestion clicks bubble to the cell area", async () => {
    const context = createContext();
    const setContext = jest.fn((recipe: (ctx: any) => void) => recipe(context));
    const parentMouseDown = jest.fn();

    const { getByText } = render(
      <WorkbookContext.Provider
        value={{
          context,
          setContext,
          settings: defaultSettings,
          refs: {} as any,
          handleUndo: jest.fn(),
          handleRedo: jest.fn(),
        }}
      >
        <div onMouseDown={parentMouseDown}>
          <AutocompleteList />
        </div>
      </WorkbookContext.Provider>
    );

    input.textContent = "a";

    const suggestion = await waitFor(() => getByText("apple"));
    fireEvent.mouseDown(suggestion);
    fireEvent.click(suggestion);

    expect(parentMouseDown).not.toHaveBeenCalled();
    expect(setContext).toHaveBeenCalled();
    expect(context.luckysheet_select_save[0].row_focus).toBe(0);
    expect(context.luckysheet_select_save[0].column_focus).toBe(0);
    expect(context.luckysheetfile[0].data[0][0].v).toBe("apple");
    expect(context.luckysheetCellUpdate).toEqual([]);
  });
});
