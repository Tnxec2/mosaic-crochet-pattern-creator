import { FC, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useStore } from "../../../context"
import './pattern.minimap.css'
import { PatternDraw } from "../../shared/patterndraw"
import { useStateDebounced } from "../../../services/debounce"
import Canvas from "../../export/canvas"
import { BACKGROUND_COLOR, MINMAP_FRAME, MINMAP_FRAME2 } from "../../../model/constats"
import { Card } from "react-bootstrap"



export const PatternMinimapComponent: FC = () => {
    const pattern = useStore((state) => state.patternState.pattern)
    const colors = useStore((state) => state.patternState.colors)
    const viewBox = useStore((state) => state.viewBox)
    const viewBox2 = useStore((state) => state.viewBox2)
    const gotoViewBox = useStore((state) => state.gotoViewBox)
    const isPatternWindowed = useStore((state) => state.isPatternWindowed)
    const splittedViewBox = useStore((state) => state.splittedViewBox)

    const [, debouncedPattern, setDebouncedPattern] = useStateDebounced(pattern, 300)

    const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null)

    const [showFrame, setShowFrame] = useState(true)
    const [showContent, setShowContent] = useState(true)


    useEffect(() => setDebouncedPattern(pattern), [pattern])

    const debouncedDrawState = useMemo(() => {
        const state: string[][] = []
        // Pattern rows are displayed from index 0 at the top in the main view.
        // Keep that same order in the minimap so the frame and click coordinates align.
        for (let rowIndex = 0; rowIndex < debouncedPattern.length; rowIndex++) {
            const row: string[] = []
            for (let colIndex = 0; colIndex < debouncedPattern[rowIndex].length; colIndex++) {
                row.push(PatternDraw.getCellColor(debouncedPattern, colors, rowIndex, colIndex))
            }
            state.push(row)
        }
        return state
    }, [debouncedPattern, colors])

    const draw = useCallback((canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
        minimapCanvasRef.current = canvas

        const mapWidth = debouncedDrawState[0]?.length | 0
        const mapHeight = debouncedDrawState.length

        if (mapWidth === 0 || mapHeight === 0) {
            return
        }

        const scaleFactor = 1

        if (scaleFactor) {

            canvas.width = mapWidth * scaleFactor
            canvas.height = mapHeight * scaleFactor

            ctx.fillStyle = BACKGROUND_COLOR
            ctx.clearRect(0, 0, canvas.width, canvas.height)

            const imageData = ctx.createImageData(canvas.width, canvas.height)
            for (let rowIndex = 0; rowIndex < mapHeight; rowIndex++) {
                const row = debouncedDrawState[rowIndex];
                for (let colIndex = 0; colIndex < row.length; colIndex++) {
                    const colorString = row[colIndex];
                    const rgb = PatternDraw.hexToRgb(colorString)
                    const index = (rowIndex * canvas.width + colIndex) * 4
                    imageData.data[index] = rgb.r
                    imageData.data[index + 1] = rgb.g
                    imageData.data[index + 2] = rgb.b
                    imageData.data[index + 3] = 255 // alpha
                }
            }
            ctx.putImageData(imageData, 0, 0)
        }

    }, [debouncedDrawState])

    const drawFrame = useCallback((canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
        if (minimapCanvasRef.current) {
            const mapWidth = minimapCanvasRef.current?.width
            const mapHeight = minimapCanvasRef.current?.height

            if (!mapWidth || !mapHeight) {
                return
            }

            const scaleFactor = 1

            if (scaleFactor) {
                canvas.width = mapWidth * scaleFactor
                canvas.height = mapHeight * scaleFactor

                ctx.strokeStyle = MINMAP_FRAME
                ctx.lineWidth = 2
                ctx.clearRect(0, 0, canvas.width, canvas.height)

                ctx.strokeRect(
                    viewBox.col * scaleFactor,
                    viewBox.row * scaleFactor,
                    Math.min(mapWidth, viewBox.wx) * scaleFactor,
                    Math.min(mapHeight, viewBox.wy * scaleFactor)
                )

                if (splittedViewBox) {
                    ctx.strokeStyle =  MINMAP_FRAME2
                    ctx.strokeRect(
                        viewBox2.col * scaleFactor,
                        viewBox2.row * scaleFactor,
                        Math.min(mapWidth, viewBox2.wx) * scaleFactor,
                        Math.min(mapHeight, viewBox2.wy * scaleFactor))
                }
            }
        }

    }, [viewBox, viewBox2, splittedViewBox, minimapCanvasRef])


    const handleClick = (e: MouseEvent<HTMLElement>, ref: HTMLCanvasElement) => {
        e.preventDefault()

        if (ref) {
            const rect = ref.getBoundingClientRect()
            const xFactor = rect.width / (e.clientX - rect.x)
            const yFactor = rect.height / (e.clientY - rect.y)
            console.log(e.getModifierState('Control'));

            if (splittedViewBox && e.getModifierState('Control')) {
                var row2 = Math.floor(pattern.length / yFactor - viewBox2.wy / 2)
                var col2 = Math.floor(pattern[0].length / xFactor - viewBox2.wx / 2)

                if (pattern.length - row2 < viewBox2.wy) row2 = pattern.length - viewBox2.wy - 1
                if (pattern[0].length - col2 < viewBox2.wx) col2 = pattern[0].length - viewBox2.wx - 1

                gotoViewBox(row2, col2, 2);
            } else {
                var row = Math.floor(pattern.length / yFactor - viewBox.wy / 2)
                var col = Math.floor(pattern[0].length / xFactor - viewBox.wx / 2)

                if (pattern.length - row < viewBox.wy) row = pattern.length - viewBox.wy - 1
                if (pattern[0].length - col < viewBox.wx) col = pattern[0].length - viewBox.wx - 1

                gotoViewBox(row, col);
            }
        }
    }

    return (
        <Card className="minimap-container mb-2">
            <Card.Header className="d-flex" onClick={() => { setShowContent(!showContent) }}>
                <div style={{ flex: 1 }}>Minimap</div>

                {isPatternWindowed && <div className="form-check form-check-inline form-switch m-0" onClick={(e) => {
                            e.stopPropagation();
                            setShowFrame(!showFrame)
                        }}>
                    <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        checked={showFrame}
                        title="toggle frame"
                        onChange={() => {}}
                    />
                </div>}
            </Card.Header>
            {showContent &&
                <Card.Body className="wrapper-minmap p-0" >
                    <Canvas
                        id="canvasMinimap"
                        draw={draw}
                        className="canvas-minimap"
                        onClick={handleClick}
                    />
                    {showFrame && isPatternWindowed &&
                        <Canvas
                            id="canvasMinimapFrame"
                            draw={drawFrame}
                            className="canvas-minimap-frame"
                            onClick={handleClick}
                            title={splittedViewBox ? 'click to move first frame, to move second frame press control keyi and click' : 'click to move the frame'}
                        />
                    }
                </Card.Body>
            }
        </Card>
    )
}
