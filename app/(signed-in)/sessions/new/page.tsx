import type { Metadata } from "next"

import { BackLink } from "@/components/back-link"

import { NewSessionForm } from "./new-session-form"

export const metadata: Metadata = {
    title: "Start a session",
}

export default function NewSessionPage() {
    return (
        <>
            <BackLink href="/">Home</BackLink>

            <h1 className="mt-1 mb-6 text-2xl font-semibold">
                Start a session
            </h1>

            <NewSessionForm />
        </>
    )
}
