import "server-only"

import { cache } from "react"

import { api } from "@/lib/api"
import type { SessionSummary } from "@/lib/types"

// A reopened session can be older than the newest one, so check them all.
export const getActiveSession = cache(async () => {
    const sessions = await api<SessionSummary[]>("/sessions")
    return sessions.find((session) => session.endedAt === null) ?? null
})
