import { FC, Fragment, MouseEvent, useCallback, useMemo } from "react"
import { useStore } from "../../../context"

import { IPatternRow } from "../../../model/patterncell.model"
import { TDropDownPos, TVIEWBOX_SIZE } from "../../../model/patterntype.enum"
import { PatternCellContainer } from "../pattern.cell.container"


type PROPS = {
    row: IPatternRow,
    rowIndex: number,
    dropDownPosPatternCell: TDropDownPos,
    setDropDownPos: (pos: TDropDownPos) => void,
    setDropDownPosPatternCell: (pos: TDropDownPos) => void,
    pos: TVIEWBOX_SIZE,
}

export const PatternRowWindowedComponent: FC<PROPS> = ({ pos, row, rowIndex, dropDownPosPatternCell, setDropDownPos, setDropDownPosPatternCell }) => {
    const scaleFactor = useStore((state) => state.patternState.scaleFactor)
    const patternLength = useStore((state) => state.patternState.pattern.length)
    const changeCell = useStore((state) => state.changeCell)

    const style: React.CSSProperties = useMemo(() => (
        {
            height: `${scaleFactor}em`,
            lineHeight: `${scaleFactor}em`,
            alignmentBaseline: 'middle',
            textAlign: 'center',
        }), [scaleFactor])


    const handleClick = useCallback((row: number, col: number, mouseOver: boolean, event: MouseEvent<HTMLElement>) => {
        if (dropDownPosPatternCell.opened) {
            setDropDownPosPatternCell({ ...dropDownPosPatternCell, opened: false })
            return
        }
        if (event.ctrlKey) {
            setDropDownPosPatternCell({ row: row, col: col, x: event.clientX, y: event.clientY, opened: true })
            return
        }
        changeCell(row, col, mouseOver)
    }, [changeCell, dropDownPosPatternCell, setDropDownPosPatternCell])


    const handleMouseOver = useCallback((
        e: MouseEvent<HTMLElement>,
        row: number,
        col: number
    ) => {
        if (e.stopPropagation) e.stopPropagation()
        if (e.preventDefault) e.preventDefault()

        if (e.buttons === 1) {
            handleClick(row, col, true, e)
        }
    }, [handleClick])

    return (
        <div className="r">
            <div
                className="cell rownumber"
                onClick={(e) => {
                    setDropDownPos({
                        row: rowIndex,
                        col: -1,
                        x: e.clientX,
                        y: e.clientY,
                        opened: true
                    })
                }}
                title={`${patternLength - rowIndex}`}
                style={style}
            >
                {patternLength - rowIndex}
            </div>
            {row.slice(pos.col, pos.col + pos.wx)
                .map((col, visibleColIndex) => {
                    const colIndex = visibleColIndex + pos.col;
                    return <Fragment key={`col-${colIndex}`}>
                        <PatternCellContainer
                            rowIndex={rowIndex}
                            colIndex={colIndex}
                            onClick={handleClick}
                            onMouseOver={handleMouseOver}
                        />
                    </Fragment>
                })}

            <div
                key={`colend-${rowIndex}`}
                className="cell rownumber"
                onClick={(e) => {
                    setDropDownPos({
                        row: rowIndex,
                        col: -1,
                        x: e.clientX,
                        y: e.clientY,
                        opened: true
                    })
                }}
                title={`${patternLength - rowIndex}`}
                style={style}
            >
                {patternLength - rowIndex}
            </div>
        </div>
    )
}
