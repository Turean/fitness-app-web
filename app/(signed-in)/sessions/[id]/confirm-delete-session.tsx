"use client"

import { useActionState } from "react"

import { deleteSession } from "@/app/actions/sessions"
import { Button } from "@/components/ui/button"
import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { sendAction } from "@/lib/send-action"
import { useSubmitGuard } from "@/lib/use-submit-guard"

export function ConfirmDeleteSession({
    sessionId,
    title,
    description,
    onCancel,
}: {
    sessionId: number
    title: string
    description: string
    onCancel: () => void
}) {
    // Success redirects, so only an error comes back.
    const [state, action, pending] = useActionState(
        () => sendAction(() => deleteSession(sessionId)),
        {},
    )
    const guard = useSubmitGuard(pending)

    return (
        <form action={action} onSubmit={guard} className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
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
                    className="h-12 text-base"
                >
                    Keep it
                </Button>
                <Button
                    type="submit"
                    variant="destructive"
                    disabled={pending}
                    className="h-12 text-base"
                >
                    {pending ? "Deleting…" : "Delete"}
                </Button>
            </div>
        </form>
    )
}
