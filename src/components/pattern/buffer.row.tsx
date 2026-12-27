import { FC, Fragment, memo } from "react"
import { useStore } from "../../context"
import { IPatternRow } from "../../model/patterncell.model"
import { PatternDraw } from "../shared/patterndraw"
import { BufferCellComponent } from "./buffer.cell"

type PROPS = {
    row: IPatternRow,
    rowIndex: number,
}

export const BufferRowComponent: FC<PROPS> = memo(({ row, rowIndex }) => {
    const colors = useStore((state) => state.patternState.colors)
    const bufferdata = useStore((state) => state.bufferdata)

    return (
        <div  className="r">
            {row.map((col, colIndex) => (
                <Fragment key={`col-${colIndex}`}>
                    <BufferCellComponent
                        color={PatternDraw.getCellColor(bufferdata, colors, rowIndex, colIndex)}
                        row={rowIndex}
                        col={row.length - colIndex}
                        cell={col}
                    />
                </Fragment>
            ))}
        </div>
    )
})
