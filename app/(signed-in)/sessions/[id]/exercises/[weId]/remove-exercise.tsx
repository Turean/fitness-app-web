"use client"

import { Trash2 } from "lucide-react"
import { useActionState, useState } from "react"

import { removeExercise } from "@/app/actions/workoutExercises"
import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { sendAction } from "@/lib/send-action"
import { useSubmitGuard } from "@/lib/use-submit-guard"

export function RemoveExerciseButton({
    sessionId,
    workoutExerciseId,
    exerciseName,
    setCount,
}: {
    sessionId: number
    workoutExerciseId: number
    exerciseName: string
    setCount: number
}) {
    const [open, setOpen] = useState(false)

    return (
        <>
            <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(true)}
                className="h-12 w-full text-base text-destructive hover:text-destructive">
                <Trash2 />
                Remove this exercise from session
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <ConfirmRemove
                        sessionId={sessionId}
                        workoutExerciseId={workoutExerciseId}
                        exerciseName={exerciseName}
                        setCount={setCount}
                        onCancel={() => setOpen(false)}
                    />
                </DialogContent>
            </Dialog>
        </>
    )
}

function ConfirmRemove({
    sessionId,
    workoutExerciseId,
    exerciseName,
    setCount,
    onCancel,
}: {
    sessionId: number
    workoutExerciseId: number
    exerciseName: string
    setCount: number
    onCancel: () => void
}) {
    // Success redirects to the session, so only an error comes back.
    const [state, action, pending] = useActionState(
        () => sendAction(() => removeExercise(sessionId, workoutExerciseId)),
        {},
    )
    const guard = useSubmitGuard(pending)

    return (
        <form action={action} onSubmit={guard} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>Remove {exerciseName}?</DialogTitle>
                <DialogDescription>
                    {setCount === 0
                        ? "It has no sets logged."
                        : `Its ${setCount} ${setCount === 1 ? "set goes" : "sets go"} with it.`}{" "}
                    It stays in your exercise library. This can’t be undone.
                </DialogDescription>
            </DialogHeader>

            {state.error && (
                <p role="alert" className="text-sm text-destructive">
                    {state.error}
                </p>
            )}

            <div className="grid grid-cols-2 gap-2">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    className="h-12 text-base">
                    Keep it
                </Button>
                <Button
                    type="submit"
                    variant="destructive"
                    disabled={pending}
                    className="h-12 text-base">
                    {pending ? "Removing…" : "Remove"}
                </Button>
            </div>
        </form>
    )
}
