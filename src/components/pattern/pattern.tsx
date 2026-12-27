import { FC, MouseEvent, useCallback, useMemo, useState } from 'react'

import { Card } from 'react-bootstrap'
import './pattern.css'

import { DropDown, MenuItemDivider } from './dropdown'
import { PatternHeaderComponent } from './pattern.header'
import { PatternRowHeaderComponent } from './pattern.rowheader'
import { PatternRowComponent } from './pattern.row'
import { useStore } from '../../context'
import { TDropDownPos } from '../../model/patterntype.enum'
import { BufferRowComponent } from './buffer.row'
import { OutlineContentPasteGo } from '../../icons/paste'
import { TwotoneContentPasteGo } from '../../icons/paste.filled'
import { EyeInvisibleFilled } from '../../icons/eyeinvisible'
import { EyeFilled } from '../../icons/eye'



export const PatternComponent: FC = () => {
    const pattern = useStore((state) => state.patternState.pattern)
    const colors = useStore((state) => state.patternState.colors)
    const selectedAction = useStore((state) => state.patternState.selectedAction)
    const selectedColorIndex = useStore((state) => state.patternState.selectedColorIndex)
    const addColumn = useStore((state) => state.addColumn)
    const addRow = useStore((state) => state.addRow)
    const fillColumn = useStore((state) => state.fillColumn)
    const deleteColumn = useStore((state) => state.deleteColumn)
    const deleteRow = useStore((state) => state.deleteRow)
    const fillRow = useStore((state) => state.fillRow)
    const fillRight = useStore((state) => state.fillRight)
    const fillLeft = useStore((state) => state.fillLeft)
    const showBufferData = useStore((state) => state.showBufferData)
    const toggleShowBufferData = useStore((state) => state.toggleShowBufferData)
    const bufferdata = useStore((state) => state.bufferdata)
    const paste = useStore((state) => state.paste)
    const setStart = useStore((state) => state.setStart)
    const setEnd = useStore((state) => state.setEnd)


    const [dropDownPos, setDropDownPos] = useState<TDropDownPos>({
        row: 0,
        col: 0,
        x: 0,
        y: 0,
        opened: false
    })

    const [dropDownPosPatternCell, setDropDownPosPatternCell] = useState<TDropDownPos>({
        row: 0,
        col: 0,
        x: 0,
        y: 0,
        opened: false
    })

    const closeDropDown = useCallback((e?: MouseEvent<HTMLLIElement>) => {
        setDropDownPos({ row: -1, col: -1, x: e?.screenX || 0, y: e?.screenY || 0, opened: false })
        e?.stopPropagation()
    }, [])
    const closeCellDropDown = useCallback(() => {
        setDropDownPosPatternCell({ row: -1, col: -1, x: -1, y: -1, opened: false })
    }, [])

    const dropDownCell = useMemo(() => 
        <DropDown
            x={dropDownPosPatternCell.x}
            y={dropDownPosPatternCell.y}
            onclose={closeCellDropDown}
            menu={[
                { name: `Cell ${pattern[0].length - dropDownPosPatternCell.col}:${pattern.length - dropDownPosPatternCell.row}`},
                MenuItemDivider,
                {
                    name: '➡️ fill right',
                    onClick: () =>
                        fillRight(dropDownPosPatternCell.row, dropDownPosPatternCell.col),
                    action: selectedAction,
                    color: colors[selectedColorIndex],
                },
                {
                    name: '⬅️ fill left',
                    onClick: () =>
                        fillLeft(dropDownPosPatternCell.row, dropDownPosPatternCell.col),
                    action: selectedAction,
                    color: colors[selectedColorIndex],
                },
                MenuItemDivider,
                {
                    name: 'start copy',
                    onClick: () => 
                        setStart(dropDownPosPatternCell),
                },
                {
                    name: 'end copy',
                    onClick: () => 
                        setEnd(dropDownPosPatternCell),
                },
                {
                    name: <><OutlineContentPasteGo/> paste</>,
                    onClick: () => 
                        paste(dropDownPosPatternCell),
                },
                {
                    name: <><TwotoneContentPasteGo/> paste with color</>,
                    onClick: () => 
                        paste(dropDownPosPatternCell, true),
                },
                {
                    name: showBufferData ? <><EyeInvisibleFilled/> hidde buffer preview</> : <><EyeFilled/> show buffer preview</>,
                    onClick: () => toggleShowBufferData(),
                }
            ]}
        />, [dropDownPosPatternCell.col, dropDownPosPatternCell.row, dropDownPosPatternCell.x, dropDownPosPatternCell.y, closeCellDropDown, fillLeft, fillRight, pattern, selectedAction, colors, selectedColorIndex, setStart, setEnd, paste, showBufferData, toggleShowBufferData])

    const dropDownRow = useMemo(() => 
        <DropDown
            x={dropDownPos.x}
            y={dropDownPos.y}
            onclose={closeDropDown}
            menu={[
                { name: `Row ${pattern.length - dropDownPos.row}`},
                MenuItemDivider,
                {
                    name: '➕ add row',
                    onClick: () =>
                        addRow(dropDownPos.row)
                },
                {
                    name: '❌ delete row',
                    onClick: () =>
                        deleteRow(dropDownPos.row)
                },
                MenuItemDivider,
                {
                    name: 'row fill',
                    onClick: () =>
                        fillRow(dropDownPos.row),
                    action: selectedAction,
                    color: colors[selectedColorIndex]
                }
            ]}
        />, [dropDownPos.x, dropDownPos.y, dropDownPos.row, pattern.length, selectedAction, colors, selectedColorIndex, closeDropDown, addRow, deleteRow, fillRow])

    const dropDownColumn = useMemo(() => 
        <DropDown
            x={dropDownPos.x}
            y={dropDownPos.y}
            onclose={closeDropDown}
            menu={[
                { name: `Column ${pattern[0].length - dropDownPos.col}`},
                MenuItemDivider,
                {
                    name: '➕ add col',
                    onClick: () =>
                        addColumn(dropDownPos.col)
                },
                {
                    name: '❌ delete col',
                    onClick: () =>
                        deleteColumn(dropDownPos.col)
                },
                MenuItemDivider,
                {
                    name: 'col fill',
                    onClick: () =>
                        fillColumn(dropDownPos.col),
                    action: selectedAction,
                    color: colors[selectedColorIndex]
                }
            ]}
        />, [dropDownPos.x, dropDownPos.y, dropDownPos.col, pattern, selectedAction, colors, selectedColorIndex, closeDropDown, addColumn, deleteColumn, fillColumn])


    return (
        <>
            {dropDownPos?.opened && dropDownPos.row === -1 && dropDownColumn}
            {dropDownPos?.opened && dropDownPos.col === -1 && dropDownRow}
            {dropDownPosPatternCell?.opened && dropDownCell}
            
            <Card className="h-100">
                <PatternHeaderComponent />
                <Card.Body className="pattern-container">
                    <div
                        className="noselect"
                        id="pattern"
                    >
                        <PatternRowHeaderComponent setDropDownPos={setDropDownPos} />
                        
                        {pattern.map((row, rowIndex) => (
                            <PatternRowComponent key={`row-${rowIndex}`}
                                row={row}
                                rowIndex={rowIndex}
                                dropDownPosPatternCell={dropDownPosPatternCell}
                                setDropDownPos={setDropDownPos}
                                setDropDownPosPatternCell={setDropDownPosPatternCell}
                            />
                        ))}
                        <PatternRowHeaderComponent setDropDownPos={setDropDownPos} />
                    </div>


                    { showBufferData && <div
                        className="noselect mt-3"
                        id="copyBuffer"
                        style={{
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                    >
                        <h6>Copy Buffer</h6>
                        <div style={{
                            display: 'flex',
                            flexDirection: 'row',
                            overflow: 'auto'
                        }}>
                            <div>
                                {bufferdata
                                    .map((row, rowIndex) => (
                                        <BufferRowComponent
                                            key={`bufferRow-${rowIndex}`}
                                            row={row}
                                            rowIndex={rowIndex }
                                        />
                                    ))}
                            </div>
                        </div>
                    </div> }
                </Card.Body>
            </Card>
        </>
    )
}
