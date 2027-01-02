import { Play, Plus } from "lucide-react"
import Link from "next/link"

import { LocalDate } from "@/components/local-date"
import { SystemPanel } from "@/components/system-panel"
import { buttonVariants } from "@/components/ui/button"
import { getActiveSession } from "@/lib/active-session"
import { cn } from "@/lib/utils"

export async function StartOrResume() {
    const active = await getActiveSession()

    if (!active) {
        return (
            <Link
                href="/sessions/new"
                className={cn(buttonVariants(), "h-14 w-full text-base")}
            >
                <Plus />
                Start a session
            </Link>
        )
    }

    const count = active._count.workoutExercises

    return (
        <SystemPanel className="p-4">
            <h2 className="text-sm font-semibold text-primary">Session in progress</h2>
            <p className="mt-2 heading-caps text-2xl font-bold">{active.sessionType}</p>
            <p className="text-sm text-muted-foreground">
                <LocalDate iso={active.date} />
                {" · "}
                {count} {count === 1 ? "exercise" : "exercises"}
            </p>
            <Link
                href={`/sessions/${active.id}`}
                className={cn(buttonVariants(), "mt-4 h-14 w-full text-base")}
            >
                <Play />
                Resume session
            </Link>
        </SystemPanel>
    )
}
