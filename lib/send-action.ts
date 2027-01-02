import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation"

import { CANT_REACH_SERVER } from "@/lib/messages"

// `lost` means no reply came back. The server may still have done the work,
// so an action that creates something checks for that on the next try.
type ActionState = { error?: string; lost?: boolean; values?: unknown }

// Calls a Server Action from a form. A dropped connection becomes an inline
// error that keeps `values`, instead of error.tsx replacing the page.
export async function sendAction<T extends ActionState>(
    call: () => Promise<T>,
    values?: T["values"],
): Promise<T> {
    try {
        return await call()
    } catch (e) {
        // redirect() arrives as a rejection too.
        unstable_rethrow(e)

        // Only errors thrown on the server carry a digest.
        if (unstable_isUnrecognizedActionError(e) || (e instanceof Error && "digest" in e)) {
            throw e
        }
        return { error: CANT_REACH_SERVER, lost: true, values } as T
    }
}
