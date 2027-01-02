"use server"

import { refresh } from "next/cache"

import { api, ApiError } from "@/lib/api"
import { readNumber, readString } from "@/lib/form-data"
import { formatWeight } from "@/lib/format"
import { isId } from "@/lib/is-id"
import type { WorkoutSet } from "@/lib/types"

export type AddSetState = {
    error?: string
    lost?: boolean
    values?: { reps: string; weight: string }
    // The set `error` describes, when it was already saved.
    saved?: Pick<WorkoutSet, "id" | "reps" | "weight">
}

// `setNumber` is the number the form showed. The API assigns the real one;
// after a lost request it tells whether that set was saved after all.
export async function addSet(
    workoutExerciseId: number,
    setNumber: number,
    prev: AddSetState,
    formData: FormData,
): Promise<AddSetState> {
    const reps = readNumber(formData, "reps")
    const weight = readNumber(formData, "weight")
    const values = {
        reps: readString(formData, "reps"),
        weight: readString(formData, "weight"),
    }

    if (!isId(workoutExerciseId)) {
        return { error: "exercise not found", values }
    }

    try {
        if (prev.lost) {
            const sets = await api<WorkoutSet[]>(`/workoutExercises/${workoutExerciseId}/sets`)
            const saved = sets.find((set) => set.setNumber === setNumber)

            if (saved) {
                refresh()
                return saved.reps === reps && saved.weight === weight
                    ? {}
                    : {
                          error: `Set ${saved.setNumber} was already saved as ${saved.reps} × ${formatWeight(saved.weight)}. Tap it below to change it.`,
                          values,
                          saved: { id: saved.id, reps: saved.reps, weight: saved.weight },
                      }
            }
        }

        await api<WorkoutSet>(`/workoutExercises/${workoutExerciseId}/sets`, {
            method: "POST",
            body: { reps, weight },
        })
    } catch (e) {
        if (e instanceof ApiError) {
            return { error: e.message, values }
        }
        throw e
    }

    refresh()
    return {}
}

export type EditSetState = AddSetState & { done?: boolean }

export async function updateSet(
    workoutExerciseId: number,
    setId: number,
    _prev: EditSetState,
    formData: FormData,
): Promise<EditSetState> {
    const reps = readNumber(formData, "reps")
    const weight = readNumber(formData, "weight")
    const values = {
        reps: readString(formData, "reps"),
        weight: readString(formData, "weight"),
    }

    if (!isId(workoutExerciseId) || !isId(setId)) {
        return { error: "set not found", values }
    }

    try {
        await api<WorkoutSet>(`/workoutExercises/${workoutExerciseId}/sets/${setId}`, {
            method: "PATCH",
            body: { reps, weight },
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

export type DeleteSetState = { error?: string; done?: boolean }

export async function deleteSet(
    workoutExerciseId: number,
    setId: number,
): Promise<DeleteSetState> {
    if (!isId(workoutExerciseId) || !isId(setId)) {
        return { error: "set not found" }
    }

    try {
        await api<WorkoutSet>(`/workoutExercises/${workoutExerciseId}/sets/${setId}`, {
            method: "DELETE",
        })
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
    return { done: true }
}
