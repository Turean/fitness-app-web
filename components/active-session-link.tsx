"use client"

import { ChevronRight } from "lucide-react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

export function ActiveSessionLink({ id, sessionType }: { id: number; sessionType: string }) {
    const pathname = usePathname()
    const addingTo = useSearchParams().get("session")
    const href = `/sessions/${id}`

    const inSession =
        pathname === href ||
        pathname.startsWith(`${href}/`) ||
        (pathname === "/exercises" && addingTo === String(id))

    // Home has its own resume card.
    if (pathname === "/" || inSession) {
        return null
    }

    return (
        <Link href={href} className="block border-t border-primary/50 bg-secondary">
            <span className="mx-auto flex h-14 max-w-lg items-center justify-between gap-3 px-4">
                <span className="min-w-0 truncate text-sm">
                    <span className="heading-caps text-base font-semibold">{sessionType}</span>
                    {" session in progress"}
                </span>
                <span className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-primary">
                    Resume
                    <ChevronRight className="size-4" />
                </span>
            </span>
        </Link>
    )
}
