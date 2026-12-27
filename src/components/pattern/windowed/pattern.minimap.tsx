import { FC, MouseEvent, useCallback, useEffect, useMemo, useState } from "react"
import { useStore } from "../../../context"
import './pattern.minimap.css'
import { PatternDraw } from "../../shared/patterndraw"
import { useStateDebounced } from "../../../services/debounce"
import Canvas from "../../export/canvas"
import { MINMAP_FRAME, MINMAP_FRAME2 } from "../../../model/constats"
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

    const [showFrame, setShowFrame] = useState(true)
    const [showContent, setShowContent] = useState(true)


    useEffect(() => setDebouncedPattern(pattern), [pattern])

    const minimapPixels = useMemo(() => {
        const width = debouncedPattern[0]?.length ?? 0
        const height = debouncedPattern.length
        const pixels = new Uint8ClampedArray(width * height * 4)
        const rgbCache = new Map<string, { r: number; g: number; b: number }>()
        // Pattern rows are displayed from index 0 at the top in the main view.
        // Keep that same order in the minimap so the frame and click coordinates align.
        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                const color = PatternDraw.getCellColor(debouncedPattern, colors, row, col)
                let rgb = rgbCache.get(color)
                if (!rgb) {
                    rgb = PatternDraw.hexToRgb(color)
                    rgbCache.set(color, rgb)
                }
                const index = (row * width + col) * 4
                pixels[index] = rgb.r
                pixels[index + 1] = rgb.g
                pixels[index + 2] = rgb.b
                pixels[index + 3] = 255
            }
        }
        return { width, height, pixels }
    }, [debouncedPattern, colors])

    const draw = useCallback((canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
        canvas.width = minimapPixels.width
        canvas.height = minimapPixels.height
        if (minimapPixels.width && minimapPixels.height) {
            ctx.putImageData(
                new ImageData(minimapPixels.pixels, minimapPixels.width, minimapPixels.height),
                0,
                0
            )
        }
    }, [minimapPixels])

    const drawFrame = useCallback((canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D) => {
        const { width, height } = minimapPixels
        canvas.width = width
        canvas.height = height
        ctx.clearRect(0, 0, width, height)
        if (!width || !height) return

        const drawBox = (box: typeof viewBox, color: string) => {
            const x = Math.max(0, Math.min(width, box.col))
            const y = Math.max(0, Math.min(height, box.row))
            const right = Math.max(x, Math.min(width, box.col + box.wx))
            const bottom = Math.max(y, Math.min(height, box.row + box.wy))
            ctx.strokeStyle = color
            ctx.lineWidth = 1
            ctx.strokeRect(x + 0.5, y + 0.5, Math.max(0, right - x - 1), Math.max(0, bottom - y - 1))
        }
        drawBox(viewBox, MINMAP_FRAME)
        if (splittedViewBox) drawBox(viewBox2, MINMAP_FRAME2)
    }, [minimapPixels, viewBox, viewBox2, splittedViewBox])


    const handleClick = (e: MouseEvent<HTMLCanvasElement>, ref: HTMLCanvasElement) => {
        e.preventDefault()

        const rect = ref.getBoundingClientRect()
        const mapWidth = minimapPixels.width
        const mapHeight = minimapPixels.height
        if (!mapWidth || !mapHeight || !rect.width || !rect.height) return

        const colAtClick = Math.max(0, Math.min(mapWidth - 1,
            Math.floor((e.clientX - rect.left) / rect.width * mapWidth)))
        const rowAtClick = Math.max(0, Math.min(mapHeight - 1,
            Math.floor((e.clientY - rect.top) / rect.height * mapHeight)))
        const target = splittedViewBox && e.ctrlKey ? viewBox2 : viewBox
        const row = Math.max(0, Math.min(pattern.length - target.wy, rowAtClick - Math.floor(target.wy / 2)))
        const col = Math.max(0, Math.min(pattern[0].length - target.wx, colAtClick - Math.floor(target.wx / 2)))
        gotoViewBox(row, col, splittedViewBox && e.ctrlKey ? 2 : undefined)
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
