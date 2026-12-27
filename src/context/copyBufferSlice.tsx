import { StateCreator } from 'zustand';
import { HistorySlice } from './historySlice';
import { VieboxSlice } from './viewBoxSlice';
import { PatternSlice } from './patternSlice';
import { IPatternGrid } from '../model/patterncell.model';
import { TCellCoords } from '../model/patterntype.enum';

export const createCopyBufferSlice: StateCreator<
    CopyBufferSlice & PatternSlice & VieboxSlice & HistorySlice, [], [], CopyBufferSlice
> = (set, get) => ({
    bufferdata: [],
    paste: (coords: TCellCoords, full?: boolean) => {
        const state = get();
        const buffer = state.bufferdata;
        const pattern = state.patternState.pattern;
        if (buffer.length === 0 || pattern.length === 0) return;

        const newPattern = pattern.slice();
        const copiedRows = new Set<number>();
        let changed = false;
        for (let row = 0; row < buffer.length; row++) {
            const targetRow = coords.row + row;
            if (targetRow < 0 || targetRow >= pattern.length) continue;
            for (let col = 0; col < buffer[row].length; col++) {
                const targetCol = coords.col + col;
                if (targetCol < 0 || targetCol >= pattern[targetRow].length) continue;

                const sourceCell = buffer[row][col];
                const targetCell = pattern[targetRow][targetCol];
                if (full ? sourceCell.c === targetCell.c && sourceCell.t === targetCell.t : sourceCell.t === targetCell.t) continue;

                if (!copiedRows.has(targetRow)) {
                    newPattern[targetRow] = pattern[targetRow].slice();
                    copiedRows.add(targetRow);
                }
                newPattern[targetRow][targetCol] = full
                    ? sourceCell
                    : { ...targetCell, t: sourceCell.t };
                changed = true;
            }
        }
        if (!changed) return;

        // Keep unchanged rows and cells shared with the previous history snapshot.
        get().addPatternStateToHistory(state.patternState);
        set((currentState) => ({
            patternState: { ...currentState.patternState, pattern: newPattern },
        }));
    },
    startCopy: { row: 0, col: 0 },
    endCopy: { row: 0, col: 0 },
    setStart: (coords: TCellCoords) => set((state) => ({ startCopy: coords })),
    setEnd: (coords: TCellCoords) => {
        let data = get().patternState.pattern.filter((r, rowIndex) => between(rowIndex, get().startCopy.row, coords.row)
        ).map((r) => r.filter((c, colIndex) => between(colIndex, get().startCopy.col, coords.col)));
        set((state) => ({ ...state, endCopy: coords, bufferdata: data }));
    },
    showBufferData: false,
    toggleShowBufferData: () => set((state) => ({ showBufferData: !state.showBufferData })),
    clearBuffer: () => set((state) => ({ bufferdata: [] })),
});
function between(value: number, first: number, last: number) {
    let lower = Math.min(first, last), upper = Math.max(first, last);
    return value >= lower && value <= upper;
}export interface CopyBufferSlice {
    bufferdata: IPatternGrid
    paste: (coords: TCellCoords, full?: boolean) => void
    startCopy: TCellCoords
    endCopy: TCellCoords
    setStart: (coords: TCellCoords) => void
    setEnd: (coords: TCellCoords) => void
    showBufferData: boolean
    toggleShowBufferData: () => void
    clearBuffer: () => void
}

