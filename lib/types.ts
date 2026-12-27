export type User = {
    id: number
    name: string
    email: string
    username: string
    createdAt: string
}

export type AuthResponse = {
    safeUser: User
    token: string
}

export type Exercise = {
    id: number
    name: string
    muscleGroup: string
    userId: number
}

export type Session = {
    id: number
    sessionType: string
    note: string | null
    date: string
    endedAt: string | null
    userId: number
}

export type SessionSummary = Session & {
    _count: { workoutExercises: number }
}

export type WorkoutExercise = {
    id: number
    sessionId: number
    exerciseId: number
}

export type SessionDetail = Session & {
    workoutExercises: (WorkoutExercise & {
        exercise: Exercise
        sets: WorkoutSet[]
    })[]
}

export type WorkoutSet = {
    id: number
    setNumber: number
    reps: number
    weight: number
    workoutExerciseId: number
}

// GET /workoutExercises/:id/previous — null the first time an exercise is done.
export type PreviousResponse = {
    previous:
        | (WorkoutExercise & {
              session: Pick<Session, "id" | "date" | "sessionType">
              sets: WorkoutSet[]
          })
        | null
}
