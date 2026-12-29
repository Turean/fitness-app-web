import type { Metadata } from "next"
import { Suspense } from "react"

import { SessionList, SessionListSkeleton } from "@/components/session-list"

export const metadata: Metadata = {
    title: "Sessions",
}

export default function SessionsPage() {
    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">
                All sessions
            </h1>

            <Suspense fallback={<SessionListSkeleton count={5} />}>
                <SessionList emptyMessage="No sessions yet." />
            </Suspense>
        </>
    )
}
