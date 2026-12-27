import { useEffect, useRef } from 'react'

export const useOutsideClick = <T extends HTMLElement>(callback: (event: MouseEvent) => void) => {
    const ref = useRef<T | null>(null)
    const callbackRef = useRef(callback)

    useEffect(() => {
        callbackRef.current = callback
    }, [callback])

    useEffect(() => {
        const handleClick = (event: MouseEvent) => {
            if (ref.current && event.target instanceof Node && !ref.current.contains(event.target)) {
                callbackRef.current(event)
            }
        }

        document.addEventListener('click', handleClick, true)

        return () => {
            document.removeEventListener('click', handleClick, true)
        }
    }, [])

    return ref
}
