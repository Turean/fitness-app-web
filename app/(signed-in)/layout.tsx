import Link from "next/link"
import { Suspense } from "react"

import { AccountMenu } from "@/components/account-menu"
import { ActiveSessionBar } from "@/components/active-session-bar"
import { BottomNav } from "@/components/bottom-nav"
import { Logo } from "@/components/logo"

export default function SignedInLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-dvh flex-col">
            <header className="flex items-center justify-between border-b px-4 py-2">
                <Link href="/" className="-ml-1 flex h-11 items-center px-1">
                    <Logo className="text-xl" />
                </Link>
                <AccountMenu />
            </header>
            <main className="mx-auto w-full max-w-lg flex-1 p-4">{children}</main>
            <div className="sticky bottom-0 z-20">
                <Suspense fallback={null}>
                    <ActiveSessionBar />
                </Suspense>
                <Suspense fallback={null}>
                    <BottomNav />
                </Suspense>
            </div>
        </div>
    )
}
