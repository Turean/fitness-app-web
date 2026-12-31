"use client"

import { useId } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export function SetFields({ defaults }: { defaults?: { reps: string; weight: string } }) {
    const id = useId()

    return (
        <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-reps`}>Reps</Label>
                <Input
                    id={`${id}-reps`}
                    name="reps"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    step={1}
                    defaultValue={defaults?.reps}
                    required
                    className="h-14 text-center text-xl tabular-nums"
                />
            </div>
            <div className="flex flex-col gap-2">
                <Label htmlFor={`${id}-weight`}>Weight (kg)</Label>
                <Input
                    id={`${id}-weight`}
                    name="weight"
                    type="number"
                    inputMode="decimal"
                    min={0}
                    step="any"
                    defaultValue={defaults?.weight}
                    placeholder="0 = BW"
                    required
                    className="h-14 text-center text-xl tabular-nums"
                />
            </div>
        </div>
    )
}
