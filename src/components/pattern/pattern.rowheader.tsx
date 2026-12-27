import { FC, memo, useMemo } from "react"
import { useStore } from "../../context"
import { TDropDownPos } from "../../model/patterntype.enum"


type PROPS = {
    setDropDownPos: (pos: TDropDownPos) => void
}

export const PatternRowHeaderComponent: FC<PROPS> = memo(({ setDropDownPos }) => {
    const patternWidth = useStore((state) => state.patternState.pattern[0].length)
    const scaleFactor = useStore((state) => state.patternState.scaleFactor)
    
    const style: React.CSSProperties = useMemo(() => (
            {
                writingMode: 'vertical-lr',
                WebkitTransform: 'rotate(180deg)',
                transform: 'rotate(180deg)',
                width: `${scaleFactor}em`,
                lineHeight: `${scaleFactor}em`,
                alignmentBaseline: 'middle',
                textAlign: 'center',
            }), [scaleFactor])
    const fontSize = useMemo(() =>
        `${(scaleFactor * 100)-10}%`
    , [scaleFactor])

    return (
        <div className="r">
            <div className="cell empty rownumber">&nbsp;</div>
            {Array.from({ length: patternWidth }, (_, colIndex) => (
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
                    title={`${patternWidth - colIndex}`}
                    style={style}
                >
                    <div style={{fontSize: fontSize}}>
                        {patternWidth - colIndex}
                    </div>
                </div>
            ))}
            <div className="cell empty rownumber">&nbsp;</div>
        </div>
    )
})
