"use server"

import { redirect } from "next/navigation"

import { api, ApiError } from "@/lib/api"
import { readString } from "@/lib/form-data"
import { isId } from "@/lib/is-id"
import { findEntry } from "@/lib/session-entry"
import type { WorkoutExercise } from "@/lib/types"

export type AddExerciseState = {
    error?: string
    lost?: boolean
}

// The library's rows are submit buttons named exerciseId, so the tapped
// row's id arrives in the form data.
export async function addExercise(
    sessionId: number,
    prev: AddExerciseState,
    formData: FormData,
): Promise<AddExerciseState> {
    const exerciseId = Number(readString(formData, "exerciseId"))

    if (!isId(sessionId)) {
        return { error: "session not found" }
    }
    if (!isId(exerciseId)) {
        return { error: "Choose an exercise." }
    }

    let workoutExercise: WorkoutExercise

    try {
        const saved = prev.lost ? await findEntry(sessionId, exerciseId) : undefined

        workoutExercise =
            saved ??
            (await api<WorkoutExercise>(`/sessions/${sessionId}/workoutExercises`, {
                method: "POST",
                body: { exerciseId },
            }))
    } catch (e) {
        if (e instanceof ApiError) {
            return { error: e.message }
        }
        throw e
    }

    redirect(`/sessions/${sessionId}/exercises/${workoutExercise.id}`)
}

export async function removeExercise(
    sessionId: number,
    workoutExerciseId: number,
): Promise<{ error?: string }> {
    if (!isId(sessionId) || !isId(workoutExerciseId)) {
        return { error: "exercise not found" }
    }

    try {
        await api<WorkoutExercise>(
            `/sessions/${sessionId}/workoutExercises/${workoutExerciseId}`,
            { method: "DELETE" },
        )
    } catch (e) {
        if (!(e instanceof ApiError)) {
            throw e
        }
        // Already gone, e.g. removed by a try whose reply was lost.
        if (e.status !== 404) {
            return { error: e.message }
        }
    }

    redirect(`/sessions/${sessionId}`)
}
