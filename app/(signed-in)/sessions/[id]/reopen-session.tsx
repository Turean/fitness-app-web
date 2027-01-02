"use client"

import { useActionState } from "react"

import { reopenSession } from "@/app/actions/sessions"
import { Button } from "@/components/ui/button"
import { sendAction } from "@/lib/send-action"
import { useSubmitGuard } from "@/lib/use-submit-guard"

export function ReopenSessionButton({ sessionId }: { sessionId: number }) {
    const [state, action, pending] = useActionState(
        () => sendAction(() => reopenSession(sessionId)),
        {},
    )
    const guard = useSubmitGuard(pending)

    return (
        <form action={action} onSubmit={guard} className="flex flex-col gap-3">
            <p className="text-center text-sm text-muted-foreground">
                This session is finished. Reopen it to change exercises or sets.
            </p>
            {state.error && (
                <p role="alert" className="text-center text-sm text-destructive">
                    {state.error}
                </p>
            )}
            <Button
                type="submit"
                variant="outline"
                disabled={pending}
                className="h-14 w-full text-base"
            >
                {pending ? "Reopening…" : "Reopen session"}
            </Button>
        </form>
    )
}
