import { FC, memo } from "react"
import { useStore } from "../../context"
import { Help } from "./help"
import { Card, InputGroup } from "react-bootstrap"
import { PatternName } from "../shared/patternname"
import { ScaleFactor } from "../shared/scalefactor"
import { BaselineRedo } from "../../icons/redo"
import { BaselineUndo } from "../../icons/undo"
import { UNDO_LIMIT } from "../../model/constats"

export const PatternHeaderComponent: FC = memo(() => {
    const showCellStitchType = useStore((state) => state.showCellStitchType)
    const setShowCellStitchType = useStore((state) => state.setShowCellStitchType)
    const isPatternWindowed = useStore((state) => state.isPatternWindowed)
    const toggleIsPatternWindowed = useStore((state) => state.toggleIsPatternWindowed)
    const splittedViewBox = useStore((state) => state.splittedViewBox)
    const toggleSplittedViewBox = useStore((state) => state.toggleSplittedViewBox)
    const undo = useStore((state) => state.undo)
    const redo = useStore((state) => state.redo)
    const canUndo = useStore((state) => state.past.length > 0)
    const canRedo = useStore((state) => state.future.length > 0)

    return (
        <Card.Header>
            <Card.Title>
                Pattern
                <Help />
                <div className="float-end">
                    <div className="btn-group me-3" title={`maximale history ${UNDO_LIMIT} steps`}>
                        <button type="button" className="btn btn-sm btn-outline-warning" onClick={() => {
                            undo()
                            }}
                            disabled={!canUndo}>
                            <BaselineUndo /> Undo
                        </button>
                        <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => {
                            redo()
                            }}
                            disabled={!canRedo}
                        >
                            <BaselineRedo /> Redo
                        </button>
                    </div>                    
                    <div className="form-check form-check-inline form-switch">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            checked={isPatternWindowed}
                            onChange={(e) => {
                                toggleIsPatternWindowed()
                            }}

                        />
                        <label className="form-check-label" onClick={(e) => { toggleIsPatternWindowed() }}>view box</label>
                    </div>
                    { 
                        isPatternWindowed &&
                        <div className="form-check form-check-inline form-switch">
                            <input
                                className="form-check-input"
                                type="checkbox"
                                role="switch"
                                checked={splittedViewBox}
                                onChange={(e) => {
                                    toggleSplittedViewBox()
                                }}

                            />
                            <label className="form-check-label" onClick={(e) => { toggleSplittedViewBox() }}>split</label>
                        </div>
            }
                    <div className="form-check form-check-inline form-switch">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            role="switch"
                            checked={showCellStitchType}
                            onChange={(e) => {
                                setShowCellStitchType(e.target.checked)
                            }}
                        />
                        <label className="form-check-label" onClick={(e) => { setShowCellStitchType(!showCellStitchType) }}>show stitch type</label>
                    </div>
                </div>
            </Card.Title>
            <InputGroup className="mb-3">
                <PatternName />
                <ScaleFactor />
            </InputGroup>
        </Card.Header>)
})
