import { ChevronLeft, ChevronRight, Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { Suspense } from "react"

import { SetTable } from "@/components/set-table"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { formatLongDate } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { SessionDetail } from "@/lib/types"

import { EditSessionButton } from "./edit-session"
import { EndSessionButton } from "./end-session"
import { ReopenSessionButton } from "./reopen-session"
import { SessionSummary } from "./session-summary"

export const metadata: Metadata = {
    title: "Session",
}

export default function SessionPage({ params }: PageProps<"/sessions/[id]">) {
    return (
        <>
            <Link
                href="/sessions"
                className="-ml-2 inline-flex h-11 items-center gap-0.5 px-2 text-sm text-muted-foreground"
            >
                <ChevronLeft className="size-4" />
                All sessions
            </Link>

            <Suspense fallback={<SessionSkeleton />}>
                <Session params={params} />
            </Suspense>
        </>
    )
}

async function Session({ params }: Pick<PageProps<"/sessions/[id]">, "params">) {
    const { id } = await params

    // The id goes into the API path, and fetch resolves "..", so anything
    // but digits could reach a different endpoint.
    if (!/^\d+$/.test(id)) {
        notFound()
    }

    const session = await api<SessionDetail>(`/sessions/${id}`)
    const active = session.endedAt === null
    const exercises = session.workoutExercises
    const setCount = exercises.reduce((sum, we) => sum + we.sets.length, 0)

    return (
        <>
            <div className="mt-1 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold">
                        {session.sessionType}
                    </h1>
                    <p className="mt-1 text-muted-foreground">{formatLongDate(session.date)}</p>
                </div>
                <EditSessionButton
                    session={{
                        id: session.id,
                        sessionType: session.sessionType,
                        note: session.note,
                        exerciseCount: exercises.length,
                        setCount,
                    }}
                />
            </div>

            {session.note && (
                <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm whitespace-pre-line">
                    {session.note}
                </p>
            )}

            {active ? (
                <p className="mt-6 mb-3 text-sm font-medium text-muted-foreground">
                    {exercises.length} {exercises.length === 1 ? "exercise" : "exercises"}
                    {" · "}
                    {setCount} {setCount === 1 ? "set" : "sets"}
                </p>
            ) : (
                <SessionSummary session={session} />
            )}

            {exercises.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                    {active ? "No exercises yet. Add your first one below." : "No exercises."}
                </p>
            ) : (
                <ul className="flex flex-col gap-3">
                    {exercises.map((we) => (
                        <li key={we.id}>
                            {active ? (
                                <Link
                                    href={`/sessions/${session.id}/exercises/${we.id}`}
                                    className="block system-panel p-4 transition-colors hover:bg-muted active:bg-muted"
                                >
                                    <ExerciseEntry entry={we} active />
                                </Link>
                            ) : (
                                <div className="system-panel p-4">
                                    <ExerciseEntry entry={we} active={false} />
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {active ? (
                <>
                    <Link
                        href={`/exercises?session=${session.id}`}
                        className={cn(
                            buttonVariants({ variant: "outline" }),
                            "mt-4 h-14 w-full text-base",
                        )}
                    >
                        <Plus />
                        Add exercise
                    </Link>
                    <div className="mt-6 border-t pt-6">
                        <EndSessionButton
                            sessionId={session.id}
                            sessionType={session.sessionType}
                            exercises={exercises.map((we) => ({
                                name: we.exercise.name,
                                setCount: we.sets.length,
                            }))}
                        />
                    </div>
                </>
            ) : (
                <div className="mt-6 border-t pt-6">
                    <ReopenSessionButton sessionId={session.id} />
                </div>
            )}
        </>
    )
}

function ExerciseEntry({
    entry,
    active,
}: {
    entry: SessionDetail["workoutExercises"][number]
    active: boolean
}) {
    return (
        <>
            <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                    <h2 className="font-semibold">{entry.exercise.name}</h2>
                    <p className="text-sm text-muted-foreground">{entry.exercise.muscleGroup}</p>
                </div>
                {active && <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
            </div>

            {entry.sets.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">
                    {active ? "No sets logged. Tap to log one." : "No sets logged."}
                </p>
            ) : (
                <div className="mt-3">
                    <SetTable sets={entry.sets} />
                </div>
            )}
        </>
    )
}

function SessionSkeleton() {
    return (
        <div className="flex flex-col gap-2 pt-1">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-5 w-1/2" />
            <div className="mt-6 flex flex-col gap-3">
                {[0, 1].map((i) => (
                    <div key={i} className="flex flex-col gap-2 system-panel p-4">
                        <Skeleton className="h-5 w-1/2" />
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="mt-2 h-16 w-full" />
                    </div>
                ))}
            </div>
        </div>
    )
}
