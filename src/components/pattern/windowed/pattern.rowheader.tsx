import { FC, useMemo, } from "react"
import { useStore } from "../../../context"
import { TDropDownPos, TVIEWBOX_SIZE } from "../../../model/patterntype.enum"


type PROPS = {
    setDropDownPos: (pos: TDropDownPos) => void
    pos: TVIEWBOX_SIZE
}

export const PatternRowHeaderWindowedComponent: FC<PROPS> = ({ setDropDownPos, pos }) => {
    const patternState = useStore((state) => state.patternState)

        const style: React.CSSProperties = useMemo(() => (
            {
                writingMode: 'vertical-lr',
                WebkitTransform: 'rotate(180deg)',
                transform: 'rotate(180deg)',
                width: `${patternState.scaleFactor}em`,
                lineHeight: `${patternState.scaleFactor}em`,
                alignmentBaseline: 'middle',
                textAlign: 'center',
            }), [patternState.scaleFactor])

    return (
        <div className="r">
            <div className="cell empty rownumber">&nbsp;</div>
            {patternState.pattern[0]
                .slice(pos.col, pos.col + pos.wx)
                .map((_, visibleColIndex) => {
                    const colIndex = visibleColIndex + pos.col
                    const displayColumn = patternState.pattern[0].length - colIndex
                    return (
                        <div
                            key={`rowend-${colIndex}`}
                            className="cell colnumber"
                            onClick={(e) => {
                                setDropDownPos({
                                    row: -1,
                                    col: colIndex,
                                    x: e.clientX,
                                    y: e.clientY,
                                    opened: true
                                })
                            }}
                            title={`${displayColumn}`}
                            style={style}
                        >
                            {displayColumn}
                        </div>
                    )
                })}
            <div className="cell empty rownumber">&nbsp;</div>
        </div>
    )
}
