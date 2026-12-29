import { ChevronLeft, ChevronRight } from "lucide-react"
import Link from "next/link"

import type { SessionDetail } from "@/lib/types"
import { cn } from "@/lib/utils"

type Entry = SessionDetail["workoutExercises"][number]

export function ExerciseNav({ previous, next }: { previous?: Entry; next?: Entry }) {
    if (!previous && !next) {
        return null
    }

    return (
        <nav aria-label="Exercises in this session" className="mt-8 grid grid-cols-2 gap-3">
            {previous && <ExerciseLink entry={previous} direction="Previous" />}
            {next && <ExerciseLink entry={next} direction="Next" />}
        </nav>
    )
}

function ExerciseLink({ entry, direction }: { entry: Entry; direction: "Previous" | "Next" }) {
    const isNext = direction === "Next"
    const Icon = isNext ? ChevronRight : ChevronLeft

    return (
        <Link
            href={`/sessions/${entry.sessionId}/exercises/${entry.id}`}
            className={cn(
                "flex min-h-16 min-w-0 items-center gap-2 system-panel px-3 py-2 transition-colors hover:bg-muted active:bg-muted",
                isNext && "col-start-2 flex-row-reverse text-right",
            )}
        >
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted-foreground">{direction}</span>
                <span className="block truncate font-medium">{entry.exercise.name}</span>
            </span>
        </Link>
    )
}
