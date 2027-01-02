"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"

import { getActiveSession } from "@/lib/active-session"
import { api, ApiError } from "@/lib/api"
import { readString } from "@/lib/form-data"
import { isId } from "@/lib/is-id"
import { isSessionType } from "@/lib/session-types"
import type { Session } from "@/lib/types"

export type CreateSessionState = {
    error?: string
    lost?: boolean
    values?: { sessionType: string }
}

export async function createSession(
    prev: CreateSessionState,
    formData: FormData,
): Promise<CreateSessionState> {
    const values = { sessionType: readString(formData, "sessionType") }

    if (!isSessionType(values.sessionType)) {
        return { error: "Choose push, pull or legs.", values }
    }

    let session: Session

    try {
        session = await api<Session>("/sessions", {
            method: "POST",
            body: { sessionType: values.sessionType },
        })
    } catch (e) {
        if (!(e instanceof ApiError)) {
            throw e
        }

        // The lost try may have started it.
        const active = prev.lost && e.status === 409 ? await getActiveSession() : null

        if (active?.sessionType !== values.sessionType) {
            return { error: e.message, values }
        }
        session = active
    }

    refresh()
    redirect(`/sessions/${session.id}`)
}

export type EditSessionState = {
    error?: string
    lost?: boolean
    done?: boolean
    values?: { sessionType: string; note: string }
}

export async function updateSession(
    sessionId: number,
    _prev: EditSessionState,
    formData: FormData,
): Promise<EditSessionState> {
    const values = {
        sessionType: readString(formData, "sessionType"),
        note: readString(formData, "note"),
    }

    if (!isId(sessionId)) {
        return { error: "session not found", values }
    }
    if (!isSessionType(values.sessionType)) {
        return { error: "Choose push, pull or legs.", values }
    }

    // The API takes null, not "", for no note, so clearing the field
    // removes the note.
    const note = values.note.trim() === "" ? null : values.note.trim()

    try {
        await api<Session>(`/sessions/${sessionId}`, {
            method: "PATCH",
            body: { sessionType: values.sessionType, note },
        })
    } catch (e) {
        if (e instanceof ApiError) {
            return { error: e.message, values }
        }
        throw e
    }

    refresh()
    return { done: true }
}

export async function deleteSession(sessionId: number): Promise<{ error?: string }> {
    if (!isId(sessionId)) {
        return { error: "session not found" }
    }

    try {
        await api<Session>(`/sessions/${sessionId}`, { method: "DELETE" })
    } catch (e) {
        if (!(e instanceof ApiError)) {
            throw e
        }
        // Already gone, e.g. deleted by a try whose reply was lost.
        if (e.status !== 404) {
            return { error: e.message }
        }
    }

    refresh()
    redirect("/")
}

export async function endSession(
    sessionId: number,
): Promise<{ error?: string; done?: boolean }> {
    if (!isId(sessionId)) {
        return { error: "session not found" }
    }

    try {
        await api<Session>(`/sessions/${sessionId}/end`, { method: "POST" })
    } catch (e) {
        if (e instanceof ApiError) {
            return { error: e.message }
        }
        throw e
    }

    refresh()
    return { done: true }
}

export async function reopenSession(sessionId: number): Promise<{ error?: string }> {
    if (!isId(sessionId)) {
        return { error: "session not found" }
    }

    try {
        await api<Session>(`/sessions/${sessionId}/reopen`, { method: "POST" })
    } catch (e) {
        if (e instanceof ApiError) {
            return { error: e.message }
        }
        throw e
    }

    refresh()
    return {}
}
