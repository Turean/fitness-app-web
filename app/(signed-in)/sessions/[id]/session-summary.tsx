import { Stat } from "@/components/stat"
import { SystemPanel } from "@/components/system-panel"
import { formatDuration, formatTotalWeight } from "@/lib/format"
import type { SessionDetail } from "@/lib/types"

export function SessionSummary({ session }: { session: SessionDetail }) {
    const sets = session.workoutExercises.flatMap((we) => we.sets)
    const totalWeight = sets.reduce((sum, set) => sum + set.reps * set.weight, 0)
    const duration = formatDuration(session.date, session.endedAt)

    return (
        <SystemPanel className="mt-6 mb-6 p-4">
            <h2 className="text-sm font-semibold text-reward">Session complete</h2>
            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-4">
                {duration && <Stat label="Duration" value={duration} />}
                {totalWeight > 0 && (
                    <Stat label="Total weight" value={formatTotalWeight(totalWeight)} />
                )}
                <Stat label="Exercises" value={session.workoutExercises.length} />
                <Stat label="Sets" value={sets.length} />
            </dl>
        </SystemPanel>
    )
}
