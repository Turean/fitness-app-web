import { Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"

import { BackLink } from "@/components/back-link"
import { LocalDate } from "@/components/local-date"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { formatWeight } from "@/lib/format"
import { isIdParam } from "@/lib/is-id"
import type { PreviousResponse, SessionDetail, WorkoutSet } from "@/lib/types"
import { cn } from "@/lib/utils"

import { AddSetForm } from "./add-set-form"
import { EditableSets } from "./editable-sets"
import { ExerciseNav } from "./exercise-nav"
import { RemoveExerciseButton } from "./remove-exercise"

export const metadata: Metadata = {
    title: "Log sets",
}

type Props = PageProps<"/sessions/[id]/exercises/[weId]">

export default function LogSetsPage({ params }: Props) {
    return (
        <Suspense fallback={<LogSetsSkeleton />}>
            <LogSets params={params} />
        </Suspense>
    )
}

async function LogSets({ params }: Pick<Props, "params">) {
    const { id, weId } = await params

    if (!isIdParam(id) || !isIdParam(weId)) {
        notFound()
    }

    const [session, { previous }] = await Promise.all([
        api<SessionDetail>(`/sessions/${id}`),
        api<PreviousResponse>(`/workoutExercises/${weId}/previous`),
    ])
    // A finished session is read-only, and its own page shows every set.
    if (session.endedAt !== null) {
        redirect(`/sessions/${session.id}`)
    }

    const entries = session.workoutExercises
    const index = entries.findIndex((we) => we.id === Number(weId))
    const entry = entries[index]

    if (!entry) {
        notFound()
    }

    const sets = entry.sets
    const lastSet = sets.at(-1)
    // Today's last set if there is one; otherwise how last time started.
    const startFrom = lastSet ?? previous?.sets[0]

    return (
        <>
            <BackLink href={`/sessions/${session.id}`}>{session.sessionType} session</BackLink>

            <h1 className="mt-1 text-2xl font-semibold">
                {entry.exercise.name}
            </h1>
            <p className="mt-1 mb-6 text-muted-foreground">
                {entry.exercise.muscleGroup}
                {" · "}
                {index + 1} of {entries.length}
            </p>

            {previous && <LastTime date={previous.session.date} sets={previous.sets} />}

            <AddSetForm
                workoutExerciseId={entry.id}
                nextSetNumber={(lastSet?.setNumber ?? 0) + 1}
                startFrom={startFrom && { reps: startFrom.reps, weight: startFrom.weight }}
                sets={sets}
            />

            <section className="mt-8">
                {sets.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                        No sets yet. Log your first one above.
                    </p>
                ) : (
                    <EditableSets workoutExerciseId={entry.id} sets={sets} />
                )}
            </section>

            <ExerciseNav previous={entries[index - 1]} next={entries[index + 1]} />

            <Link
                href={`/exercises?session=${session.id}`}
                className={cn(buttonVariants({ variant: "outline" }), "mt-4 h-14 w-full text-base")}
            >
                <Plus />
                Add exercise
            </Link>

            <div className="mt-6 border-t pt-4">
                <RemoveExerciseButton
                    sessionId={session.id}
                    workoutExerciseId={entry.id}
                    exerciseName={entry.exercise.name}
                    setCount={sets.length}
                />
            </div>
        </>
    )
}

function LastTime({ date, sets }: { date: string; sets: WorkoutSet[] }) {
    return (
        <section className="mb-6 rounded-md border border-reward/40 bg-reward/10 px-4 py-3">
            <h2 className="text-sm font-semibold text-reward">
                Last time · <LocalDate iso={date} />
            </h2>
            <ol className="mt-1 flex flex-wrap gap-x-4 gap-y-1 font-medium tabular-nums">
                {sets.map((set) => (
                    <li key={set.id}>
                        {set.reps} × {formatWeight(set.weight)}
                    </li>
                ))}
            </ol>
        </section>
    )
}

function LogSetsSkeleton() {
    return (
        <div className="flex flex-col gap-2">
            <Skeleton className="h-11 w-32" />
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-5 w-1/4" />
            <div className="mt-4 grid grid-cols-2 gap-3">
                <Skeleton className="h-14" />
                <Skeleton className="h-14" />
            </div>
            <Skeleton className="mt-1 h-14 w-full" />
        </div>
    )
}
