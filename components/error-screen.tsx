"use client"

import { RotateCw, WifiOff } from "lucide-react"
import Link from "next/link"
import { useEffect, useTransition } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// What error.tsx shows. The likely cause mid-workout is a dropped
// connection, so the main action is to try again, not to go elsewhere.
export function ErrorScreen({ error, retry }: { error: unknown; retry: () => void }) {
    const [pending, startTransition] = useTransition()

    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="flex flex-col items-center gap-4 py-12 text-center">
            <WifiOff className="size-10 text-muted-foreground" />
            <div className="flex flex-col gap-1">
                <h1 className="text-xl font-semibold tracking-tight">Couldn’t load this page</h1>
                <p className="text-muted-foreground">
                    Check your connection. If it’s fine, the server may be down for a moment.
                </p>
            </div>

            <Button
                type="button"
                onClick={() => startTransition(() => retry())}
                disabled={pending}
                className="mt-2 h-14 w-full text-base"
            >
                <RotateCw className={cn(pending && "animate-spin")} />
                {pending ? "Trying…" : "Try again"}
            </Button>
            <Link
                href="/"
                className={cn(buttonVariants({ variant: "ghost" }), "h-12 w-full text-base")}
            >
                Go home
            </Link>
        </div>
    )
}
