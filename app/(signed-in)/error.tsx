"use client"

import { ErrorScreen } from "@/components/error-screen"

// Inside the signed-in layout, so the header stays while the page fails.
export default function SignedInError({ error, retry }: { error: unknown; retry: () => void }) {
    return <ErrorScreen error={error} retry={retry} />
}
