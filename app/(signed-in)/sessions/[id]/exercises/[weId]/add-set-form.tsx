"use client"

import { Check } from "lucide-react"
import { useActionState, useEffect, useState } from "react"

import { addSet, type AddSetState } from "@/app/actions/sets"
import { Button } from "@/components/ui/button"
import { readString } from "@/lib/form-data"
import { sendAction } from "@/lib/send-action"
import { useSubmitGuard } from "@/lib/use-submit-guard"

import { SetFields } from "./set-fields"

type FormState = AddSetState & { attempt?: number; completed?: number }

export function AddSetForm({
    workoutExerciseId,
    nextSetNumber,
    startFrom,
}: {
    workoutExerciseId: number
    nextSetNumber: number
    startFrom?: { reps: number; weight: number }
}) {
    const [state, formAction, pending] = useActionState<FormState, FormData>(
        async (prev, formData) => {
            const result = await sendAction(
                () => addSet(workoutExerciseId, nextSetNumber, prev, formData),
                {
                    reps: readString(formData, "reps"),
                    weight: readString(formData, "weight"),
                },
            )

            const completed = result.error ? undefined : nextSetNumber
            return { ...result, attempt: (prev.attempt ?? 0) + 1, completed }
        },
        {},
    )
    const guard = useSubmitGuard(pending)

    // Start from the set the page suggests — most sets repeat the last one.
    // After an error, keep what was typed.
    const defaults = state.error
        ? state.values
        : startFrom && {
              reps: String(startFrom.reps),
              weight: String(startFrom.weight),
          }

    return (
        <form
            action={formAction}
            onSubmit={guard}
            className="flex flex-col gap-3">
            <SetFields
                key={`${nextSetNumber}-${startFrom?.reps}-${startFrom?.weight}-${state.attempt ?? 0}`}
                defaults={defaults}
            />

            {state.error && (
                <p role="alert" className="text-sm text-destructive">
                    {state.error}
                </p>
            )}

            <Button
                type="submit"
                disabled={pending}
                className="h-14 w-full text-base">
                {pending ? "Adding…" : `Add set ${nextSetNumber}`}
            </Button>

            <div
                role="status"
                className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4">
                {state.completed !== undefined && (
                    <SetComplete
                        key={state.attempt}
                        setNumber={state.completed}
                    />
                )}
            </div>
        </form>
    )
}

const NOTICE_MS = 2500

function SetComplete({ setNumber }: { setNumber: number }) {
    const [visible, setVisible] = useState(true)

    useEffect(() => {
        const timer = setTimeout(() => setVisible(false), NOTICE_MS)
        return () => clearTimeout(timer)
    }, [])

    if (!visible) return null

    return (
        <p className="system-panel flex items-center gap-2 px-4 py-3 heading-caps text-base font-bold animate-in fade-in slide-in-from-top-2 motion-reduce:animate-none">
            <Check className="size-5 text-primary" aria-hidden />
            Set {setNumber} complete
        </p>
    )
}
