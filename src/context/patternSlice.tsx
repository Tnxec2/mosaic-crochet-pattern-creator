import { StateCreator } from 'zustand';
import { IPattern } from '.';
import { HistorySlice } from './historySlice';
import { VieboxSlice } from './viewBoxSlice';
import { getNewCell } from '../components/pattern/getnewcell';
import { ACTION_TYPES, actionKeys, keyToActionType, mirrorActionType } from '../model/actiontype.enum';
import { BACKGROUND_COLOR_WRITTEN_PATTERN_SEQUENCE, DEFAULT_COLOR, UNDO_LIMIT } from '../model/constats';
import { initialPattern, IPatternCell } from '../model/patterncell.model';
import { CELL_TYPE } from '../model/patterntype.enum';

export const createPatternSlice: StateCreator<
    PatternSlice & VieboxSlice & HistorySlice, [], [], PatternSlice
> = (set, get) => {
    const commitPatternUpdate = (update: (state: PatternSlice & VieboxSlice & HistorySlice) => IPattern, recordHistory = true) =>
        set((state) => {
            const nextPatternState = update(state);
            if (nextPatternState === state.patternState) return state;

            return {
                patternState: nextPatternState,
                ...(recordHistory ? {
                    past: [...(state.past.length >= UNDO_LIMIT ? state.past.slice(1) : state.past), state.patternState],
                    future: [],
                } : {}),
            };
        });

    return ({
    isPatternWindowed: true,
    toggleIsPatternWindowed: () => set((state) => ({ isPatternWindowed: !state.isPatternWindowed })),
    patternState: initialPattern,
    toggleStitch: true,
    setToggleStitch: (s: boolean) => set((state) => state.toggleStitch === s ? state : ({ toggleStitch: s })),
    showCellStitchType: true,
    setShowCellStitchType: (s: boolean) => set((state) => state.showCellStitchType === s ? state : ({ showCellStitchType: s })),
    mirrorVertical: false,
    setMirrorVertical: (s: boolean) => set((state) => state.mirrorVertical === s ? state : ({ mirrorVertical: s })),
    mirrorHorizontal: false,
    setMirrorHorizontal: (s: boolean) => set((state) => state.mirrorHorizontal === s ? state : ({ mirrorHorizontal: s })),
    savePattern: (pattern: IPattern, ignoreHistory?: boolean) => {
        if (get().viewBox.row >= pattern.pattern.length || get().viewBox.col >= pattern.pattern[0].length) {
            get().gotoViewBox(0, 0);
            get().gotoViewBox(0, 0, 2);
        }
        commitPatternUpdate(() => pattern, !ignoreHistory);
    },
    newPattern: () => commitPatternUpdate(() => initialPattern),
    addColumn: (at: number) => {
        commitPatternUpdate((state) => ({
            ...state.patternState,
            pattern: state.patternState.pattern.map((row) => [
                ...row.slice(0, at + 1),
                { c: row[at].c, t: CELL_TYPE.EMPTY },
                ...row.slice(at + 1),
            ]),
        }));
    },
    addRow: (atRow: number) => {
        commitPatternUpdate((state) => {
            const pattern = state.patternState.pattern;
            const newRow: IPatternCell[] = Array.from({ length: pattern[0].length }, () => ({
                c: state.patternState.selectedColorIndex,
                t: CELL_TYPE.EMPTY,
            }));
            return {
                ...state.patternState,
                pattern: [...pattern.slice(0, atRow + 1), newRow, ...pattern.slice(atRow + 1)],
            };
        });
    },
    fillColumn: (col: number) => {
        commitPatternUpdate((state) => {
            const pattern = state.patternState.pattern;
            let changed = false;
            const nextPattern = pattern.map((row) => {
                if (col < 0 || col >= row.length) return row;
                const nextCell = getNewCell(row[col], state.patternState.selectedAction, state.patternState.selectedColorIndex, false, state.toggleStitch);
                if (nextCell.c === row[col].c && nextCell.t === row[col].t) return row;
                const nextRow = row.slice();
                nextRow[col] = nextCell;
                changed = true;
                return nextRow;
            });
            return changed ? { ...state.patternState, pattern: nextPattern } : state.patternState;
        });
    },
    changeCell: (row: number, col: number, mouseOver: boolean) => {
        commitPatternUpdate((state) => {
            const pattern = state.patternState.pattern;
            if (!pattern[row] || col < 0 || col >= pattern[row].length) return state.patternState;

            const newPattern = pattern.slice();
            const copiedRows = new Set<number>();
            const { selectedAction, selectedColorIndex } = state.patternState;
            const { toggleStitch, mirrorHorizontal, mirrorVertical } = state;

            const updateCell = (r: number, c: number, action: ACTION_TYPES) => {
                if (r >= 0 && r < newPattern.length && c >= 0 && c < newPattern[r].length) {
                    const nextCell = getNewCell(pattern[r][c], action, selectedColorIndex, mouseOver, toggleStitch);
                    const currentCell = pattern[r][c];
                    if (nextCell.c === currentCell.c && nextCell.t === currentCell.t) return;

                    if (!copiedRows.has(r)) {
                        newPattern[r] = pattern[r].slice();
                        copiedRows.add(r);
                    }
                    newPattern[r][c] = nextCell;
                }
            };

            updateCell(row, col, selectedAction);
            if (mirrorHorizontal) {
                updateCell(pattern.length - 1 - row, col, selectedAction);
            }
            if (mirrorVertical) {
                updateCell(row, pattern[0].length - 1 - col, mirrorActionType(selectedAction));
            }
            if (mirrorHorizontal && mirrorVertical) {
                updateCell(pattern.length - 1 - row, pattern[0].length - 1 - col, mirrorActionType(selectedAction));
            }

            return newPattern.every((nextRow, index) => nextRow === pattern[index])
                ? state.patternState
                : { ...state.patternState, pattern: newPattern };
        });
    },
    deleteColumn: (col: number) => {
        if (!window.confirm(`Do you really want to delete whole column ${get().patternState.pattern[0].length - col}?`)) return;
        commitPatternUpdate((state) => ({
            ...state.patternState,
            pattern: state.patternState.pattern.map((row) => row.filter((_cell, index) => index !== col)),
        }));
    },
    deleteRow: (row: number) => {
        if (!window.confirm(`Do you really want to delete whole row ${get().patternState.pattern.length - row}?`)) return;
        commitPatternUpdate((state) => ({
            ...state.patternState,
            pattern: state.patternState.pattern.filter((_patternRow, index) => index !== row),
        }));
    },
    fillRow: (row: number) => {
        commitPatternUpdate((state) => {
            const pattern = state.patternState.pattern;
            if (!pattern[row]) return state.patternState;
            let changed = false;
            const nextRow = pattern[row].map((cell) => {
                const nextCell = getNewCell(cell, state.patternState.selectedAction, state.patternState.selectedColorIndex, false, state.toggleStitch);
                if (nextCell.c === cell.c && nextCell.t === cell.t) return cell;
                changed = true;
                return nextCell;
            });
            if (!changed) return state.patternState;
            const nextPattern = pattern.slice();
            nextPattern[row] = nextRow;
            return { ...state.patternState, pattern: nextPattern };
        });
    },
    fillRight: (row: number, col: number) => {
        commitPatternUpdate((state) => {
            const { pattern, selectedAction, selectedColorIndex } = state.patternState;
            if (!pattern[row] || col < 0 || col >= pattern[row].length) return state.patternState;
            const { toggleStitch, mirrorVertical } = state;
            let nextRow = fillRowRight(pattern[row], row, col, selectedAction, selectedColorIndex, toggleStitch);
            if (mirrorVertical) {
                nextRow = fillRowLeft(nextRow, row, pattern[row].length - 1 - col, mirrorActionType(selectedAction), selectedColorIndex, toggleStitch);
            }
            return nextRow === pattern[row] ? state.patternState : {
                ...state.patternState,
                pattern: pattern.map((currentRow, index) => index === row ? nextRow : currentRow),
            };
        });
    },

    fillLeft: (row: number, col: number) => {
        commitPatternUpdate((state) => {
            const { pattern, selectedAction, selectedColorIndex } = state.patternState;
            if (!pattern[row] || col < 0 || col >= pattern[row].length) return state.patternState;
            const { toggleStitch, mirrorVertical } = state;
            let nextRow = fillRowLeft(pattern[row], row, col, selectedAction, selectedColorIndex, toggleStitch);
            if (mirrorVertical) {
                nextRow = fillRowRight(nextRow, row, pattern[row].length - 1 - col, mirrorActionType(selectedAction), selectedColorIndex, toggleStitch);
            }
            return nextRow === pattern[row] ? state.patternState : {
                ...state.patternState,
                pattern: pattern.map((currentRow, index) => index === row ? nextRow : currentRow),
            };
        });
    },
    changeColor: (newColor: string, index: number) => {
        commitPatternUpdate((state) => {
            const colors = state.patternState.colors;
            if (index < 0 || index >= colors.length || colors[index] === newColor || colors.includes(newColor)) {
                return state.patternState;
            }
            return {
                ...state.patternState,
                colors: colors.map((color, colorIndex) => colorIndex === index ? newColor : color),
            };
        });
    },
    addColor: () => {
        commitPatternUpdate((state) => ({
            ...state.patternState,
            colors: [...state.patternState.colors, DEFAULT_COLOR],
        }));
    },
    setSelectedColor: (index: number) => set((state) =>
        state.patternState.selectedColorIndex === index && state.patternState.selectedAction === ACTION_TYPES.COLOR
            ? state
            : ({
                patternState: {
                    ...state.patternState,
                    selectedColorIndex: index,
                    selectedAction: ACTION_TYPES.COLOR,
                },
            })
    ),
    deleteColor: (index: number) => {
        commitPatternUpdate((state) => {
            if (index < 0 || index >= state.patternState.colors.length) return state.patternState;
            return {
                ...state.patternState,
                colors: state.patternState.colors.filter((_color, colorIndex) => colorIndex !== index),
            };
        });
    },
    saveFontSize: (fontSize: number) => {
        set((state) => state.patternState.previewFontSize === fontSize ? state : ({
            patternState: { ...state.patternState, previewFontSize: fontSize },
        }));
    },
    setAction: (action: ACTION_TYPES) => {
        set((state) => state.patternState.selectedAction === action ? state : ({
            patternState: { ...state.patternState, selectedAction: action },
        }));
    },
    changeScale: (increase: boolean) => {
        set((state) => {
            const factor = state.patternState.scaleFactor || 1;
            const nextFactor = Math.round(Math.max(0.1, Math.min(10, factor + (increase ? 0.1 : -0.1))) * 10) / 10;
            return nextFactor === factor
                ? state
                : { patternState: { ...state.patternState, scaleFactor: nextFactor } };
        });
    },
    resetScale: () => {
        set((state) => state.patternState.scaleFactor === 1 ? state : ({
            patternState: { ...state.patternState, scaleFactor: 1 },
        }));
    },
    handleKeyDown: (event: KeyboardEvent) => {
        const key = event.key; // Normalize key to lowercase
        if (event.ctrlKey || event.altKey) return;

        // dont take action on edit pattern name 
        if (document.activeElement?.id === 'pattern-name-edit') return;
        
        if (actionKeys.includes(key)) {
            get().setAction(keyToActionType(key));
            return;
        }

        if (key.length === 1 && key >= '0' && key <= '9') {
            const index = Number(key);
            const colorIndex = index === 0 ? 9 : index - 1; // map '0' to index 9
            if (get().patternState.colors.length > colorIndex) {
                get().setSelectedColor(colorIndex);
            }
            return;
        }

        switch (key) {
            case 'v':
                set((state) => ({ mirrorVertical: !state.mirrorVertical }));
                break;
            case 'h':
                set((state) => ({ mirrorHorizontal: !state.mirrorHorizontal }));
                break;
            case 't':
                set((state) => ({ toggleStitch: !state.toggleStitch }));
                break;
            default:
                break;
        }
    },
    changeName: (name: string) => {
        commitPatternUpdate((state) => state.patternState.name === name
            ? state.patternState
            : { ...state.patternState, name });
    },
    sequencedColor: BACKGROUND_COLOR_WRITTEN_PATTERN_SEQUENCE,
    setSequencedColor: (color: string | undefined) => {
        set((state) => state.sequencedColor === color ? state : ({ sequencedColor: color }))
    },
    });
}

export interface PatternSlice {
    isPatternWindowed: boolean
    toggleIsPatternWindowed: () => void
    patternState: IPattern
    showCellStitchType: boolean
    setShowCellStitchType: (s: boolean) => void
    mirrorVertical: boolean
    setMirrorVertical: (s: boolean) => void
    mirrorHorizontal: boolean
    setMirrorHorizontal: (s: boolean) => void
    toggleStitch: boolean
    setToggleStitch: (s: boolean) => void
    savePattern: (pattern: IPattern, ignoreHistory?: boolean) => void
    newPattern: () => void
    addColumn: (at: number) => void
    addRow: (at: number) => void
    changeCell: (row: number, col: number, mouseOver: boolean) => void
    deleteColumn: (col: number) => void
    deleteRow: (row: number) => void
    fillRow: (row: number) => void
    fillColumn: (col: number) => void
    fillRight: (row: number, col: number) => void
    fillLeft: (row: number, col: number) => void
    changeColor: (newColor: string, index: number) => void
    addColor: () => void
    setSelectedColor: (index: number) => void
    deleteColor: (index: number) => void
    saveFontSize: (fontSize: number) => void
    setAction: (action: ACTION_TYPES) => void
    changeScale: (increase: boolean) => void
    resetScale: () => void
    handleKeyDown: (event: KeyboardEvent) => void
    changeName: (name: string) => void,
    sequencedColor: string | undefined
    setSequencedColor: (color: string | undefined) => void
}

export const fillRowLeft = (r: IPatternCell[], row: number, col: number, selectedAction: ACTION_TYPES, selectedColorIndex: number, toggleStitch: boolean): IPatternCell[] => {
    let result = r

    for (let index = col; index >= 0; index--) {
        const cell = r[index]

        if (
            (selectedAction === ACTION_TYPES.COLOR && cell.c !== r[col].c)
            ||
            (selectedAction !== ACTION_TYPES.COLOR && selectedAction !== ACTION_TYPES.NONE && cell.t !== CELL_TYPE.EMPTY)
            || 
            (selectedAction === ACTION_TYPES.NONE && cell.t === CELL_TYPE.EMPTY) 
            ) return result
        const nextCell = getNewCell(cell, selectedAction, selectedColorIndex, false, toggleStitch)
        if (nextCell.c !== cell.c || nextCell.t !== cell.t) {
            if (result === r) result = r.slice()
            result[index] = nextCell
        }
    }
    return result
};

export const fillRowRight = (r: IPatternCell[], row: number, col: number, selectedAction: ACTION_TYPES, selectedColorIndex: number, toggleStitch: boolean): IPatternCell[] => {
    let result = r
    
    for (let index = col; index < r.length; index++) {
        const cell = r[index]
        if (
            (selectedAction === ACTION_TYPES.COLOR && cell.c !== r[col].c)
            ||
            (selectedAction !== ACTION_TYPES.COLOR && selectedAction !== ACTION_TYPES.NONE && cell.t !== CELL_TYPE.EMPTY)
            || 
            (selectedAction === ACTION_TYPES.NONE && cell.t === CELL_TYPE.EMPTY)
            ) return result
        const nextCell = getNewCell(cell, selectedAction, selectedColorIndex, false, toggleStitch)
        if (nextCell.c !== cell.c || nextCell.t !== cell.t) {
            if (result === r) result = r.slice()
            result[index] = nextCell
        }
    }
    return result
}

