import { ChevronRight, Dumbbell, Plus } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { SessionList, SessionListSkeleton } from "@/components/session-list"
import { SystemPanel } from "@/components/system-panel"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import type { Exercise, SessionSummary } from "@/lib/types"
import { getCurrentUser } from "@/lib/user"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
    title: "Home",
}

const RECENT_SESSIONS = 5

export default function HomePage() {
    return (
        <>
            <Suspense fallback={<PlayerPanelSkeleton />}>
                <PlayerPanel />
            </Suspense>

            <Link
                href="/sessions/new"
                className={cn(buttonVariants(), "mt-6 h-14 w-full text-base")}>
                <Plus />
                Start a session
            </Link>

            <section className="mt-8">
                <div className="mb-1 flex items-center justify-between">
                    <h2 className="text-sm font-medium text-muted-foreground">
                        Recent sessions
                    </h2>
                    <Link
                        href="/sessions"
                        className="-mr-2 inline-flex h-11 items-center gap-0.5 px-2 text-sm font-medium">
                        Show all
                        <ChevronRight className="size-4" />
                    </Link>
                </div>
                <Suspense fallback={<SessionListSkeleton />}>
                    <SessionList
                        limit={RECENT_SESSIONS}
                        emptyMessage="No sessions yet. Start your first one above."
                    />
                </Suspense>
            </section>

            <Link
                href="/exercises"
                className="mt-8 flex items-center gap-3 system-panel p-4 transition-colors hover:bg-muted active:bg-muted">
                <Dumbbell className="size-5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                    <p className="font-medium">Exercise library</p>
                    <p className="text-sm text-muted-foreground">
                        Every exercise you’ve created
                    </p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
            </Link>
        </>
    )
}

async function PlayerPanel() {
    const [user, sessions, exercises] = await Promise.all([
        getCurrentUser(),
        api<SessionSummary[]>("/sessions"),
        api<Exercise[]>("/exercises"),
    ])

    return (
        <SystemPanel className="p-5">
            <p
                aria-hidden
                className="heading-caps text-xs font-semibold text-primary">
                [ System ]
            </p>
            <h1 className="mt-3">
                <span className="block text-sm font-medium text-muted-foreground">
                    Player identified:
                </span>
                <span className="mt-1 block text-4xl font-bold wrap-break-word">
                    {user.name}
                </span>
            </h1>
            <dl className="mt-5 grid grid-cols-2 gap-3 border-t pt-4">
                <Stat label="Sessions" value={sessions.length} />
                <Stat label="Exercises" value={exercises.length} />
            </dl>
        </SystemPanel>
    )
}

function Stat({ label, value }: { label: string; value: number }) {
    return (
        <div className="flex flex-col">
            <dt className="heading-caps text-xs font-semibold text-muted-foreground">
                {label}
            </dt>
            <dd className="heading-caps text-3xl font-bold text-primary tabular-nums">
                {value}
            </dd>
        </div>
    )
}

function PlayerPanelSkeleton() {
    return (
        <SystemPanel className="flex flex-col gap-3 p-5">
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-9 w-2/3" />
            <div className="mt-3 grid grid-cols-2 gap-3 border-t pt-4">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
            </div>
        </SystemPanel>
    )
}
