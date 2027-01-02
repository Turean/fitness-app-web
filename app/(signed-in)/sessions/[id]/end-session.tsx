"use client"

import { useActionState, useState } from "react"

import { endSession } from "@/app/actions/sessions"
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

import { ConfirmDeleteSession } from "./confirm-delete-session"

type LoggedExercise = { name: string; setCount: number }

type Props = {
    sessionId: number
    sessionType: string
    exercises: LoggedExercise[]
}

export function EndSessionButton({ sessionId, sessionType, exercises }: Props) {
    const [open, setOpen] = useState(false)
    const close = () => setOpen(false)
    const hasSets = exercises.some((exercise) => exercise.setCount > 0)

    return (
        <>
            <Button
                type="button"
                onClick={() => setOpen(true)}
                className="h-14 w-full text-base">
                End session
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    {hasSets ? (
                        <ConfirmEnd
                            sessionId={sessionId}
                            sessionType={sessionType}
                            exercises={exercises}
                            onClose={close}
                        />
                    ) : (
                        <ConfirmDeleteSession
                            sessionId={sessionId}
                            title="Nothing logged yet"
                            description="This session has no sets, so there’s nothing to save. Delete it instead? This can’t be undone."
                            onCancel={close}
                        />
                    )}
                </DialogContent>
            </Dialog>
        </>
    )
}

function ConfirmEnd({
    sessionId,
    sessionType,
    exercises,
    onClose,
}: Props & { onClose: () => void }) {
    const [state, action, pending] = useActionState(
        async (): Promise<{ error?: string }> => {
            const result = await sendAction(() => endSession(sessionId))
            if (result.done) {
                onClose()
            }
            return result
        },
        {},
    )
    const guard = useSubmitGuard(pending)

    return (
        <form action={action} onSubmit={guard} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>End this {sessionType} session?</DialogTitle>
                <DialogDescription>
                    {describeEnding(exercises)}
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
                    onClick={onClose}
                    className="h-12 text-base">
                    Keep going
                </Button>
                <Button
                    type="submit"
                    disabled={pending}
                    className="h-12 text-base">
                    {pending ? "Ending…" : "End session"}
                </Button>
            </div>
        </form>
    )
}

function describeEnding(exercises: LoggedExercise[]) {
    const empty = exercises.filter((exercise) => exercise.setCount === 0)

    if (empty.length === 0) {
        return "You can reopen it later if you need to change something."
    }

    if (empty.length === 1) {
        return `${empty[0].name} has no sets logged.`
    }

    const names = empty.map((exercise) => exercise.name).join(", ")

    return `${names} have no sets logged.`
}
