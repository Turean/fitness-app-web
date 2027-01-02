import "server-only"

import { api } from "@/lib/api"
import type { SessionDetail } from "@/lib/types"

export async function findEntry(sessionId: number, exerciseId: number) {
    const session = await api<SessionDetail>(`/sessions/${sessionId}`)
    return session.workoutExercises.find((we) => we.exerciseId === exerciseId)
}
