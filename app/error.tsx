"use client"

import { ErrorScreen } from "@/components/error-screen"

// Catches what (signed-in)/error.tsx can't: the auth pages and the
// signed-in layout itself.
export default function RootError({ error, retry }: { error: unknown; retry: () => void }) {
    return (
        <main className="mx-auto max-w-lg p-4">
            <ErrorScreen error={error} retry={retry} />
        </main>
    )
}
