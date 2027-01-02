"use client"

import { useSyncExternalStore } from "react"

import { type DateStyle, formatDate } from "@/lib/format"

const subscribe = () => () => {}

// A date in the phone's timezone, which the server doesn't know. The server
// sends the UTC date hidden, so a wrong day never shows.
export function LocalDate({ iso, style = "short" }: { iso: string; style?: DateStyle }) {
    const inBrowser = useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    )

    return (
        <time dateTime={iso} className={inBrowser ? undefined : "invisible"}>
            {formatDate(iso, style, inBrowser ? undefined : "UTC")}
        </time>
    )
}
