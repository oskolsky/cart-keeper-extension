import { useCallback, useRef } from 'react'

/** Ignores clicks while the previous call is still running, so a double click does not save or remove twice. */
export const useSinglePress = <Args extends unknown[]>(onPress: (...args: Args) => unknown) => {
    const isRunningRef = useRef(false)

    return useCallback(
        async (...args: Args) => {
            if (isRunningRef.current) {
                return
            }

            isRunningRef.current = true

            try {
                await onPress(...args)
            } finally {
                isRunningRef.current = false
            }
        },
        [onPress],
    )
}
