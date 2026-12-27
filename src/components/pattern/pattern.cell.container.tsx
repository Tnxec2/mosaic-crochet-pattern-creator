import { FC, MouseEvent, useCallback } from "react";
import { useStore } from "../../context";
import { hasX } from "../../model/patterntype.enum";
import { PatternDraw } from "../shared/patterndraw";
import { MemoizedPatternCell } from "./pattern_cell";

type PROPS = {
    rowIndex: number;
    colIndex: number;
    onClick: (row: number, col: number, mouseOver: boolean, event: MouseEvent<HTMLElement>) => void;
    onMouseOver: (e: MouseEvent<HTMLElement>, row: number, col: number) => void;
}

export const PatternCellContainer: FC<PROPS> = ({ rowIndex, colIndex, onClick, onMouseOver }) => {
    const cell = useStore((state) => state.patternState.pattern[rowIndex][colIndex]);
    const showCellStitchType = useStore((state) => state.showCellStitchType);
    const scaleFactor = useStore((state) => state.patternState.scaleFactor);
    const patternLength = useStore((state) => state.patternState.pattern.length);
    const rowLength = useStore((state) => state.patternState.pattern[0].length);
    const hasError = useStore((state) => {
        const currentCell = state.patternState.pattern[rowIndex][colIndex];
        const isX = hasX(currentCell.t);
        if (!isX) return false;

        const upperRow = state.patternState.pattern[rowIndex - 1];
        const lowerRow = state.patternState.pattern[rowIndex + 1];

        const hasErrorUp = upperRow && hasX(upperRow[colIndex].t);
        const hasErrorDown = lowerRow && hasX(lowerRow[colIndex].t);

        return hasErrorUp || hasErrorDown;
    });

    const color = useStore((state) => PatternDraw.getCellColor(state.patternState.pattern, state.patternState.colors, rowIndex, colIndex));

    const handleOnClick = useCallback((e: MouseEvent<HTMLElement>) => {
        onClick(rowIndex, colIndex, false, e)
    }, [onClick, rowIndex, colIndex]);

    const handleOnMouseOver = useCallback((e: MouseEvent<HTMLElement>) => {
        onMouseOver(e, rowIndex, colIndex)
    }, [onMouseOver, rowIndex, colIndex]);

    const row = patternLength - rowIndex

    const col = rowLength - colIndex

    return <MemoizedPatternCell
        onClick={handleOnClick}
        onMouseOver={handleOnMouseOver}
        color={color}
        row={row}
        col={col}
        cell={cell}
        showCellCrochetType={showCellStitchType}
        hasError={hasError}
        scaleFactor={scaleFactor}
    />
}
