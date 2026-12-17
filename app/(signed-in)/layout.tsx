import Link from "next/link"

import { logout } from "@/app/actions/auth"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"

export default function SignedInLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-dvh">
            <header className="flex items-center justify-between border-b px-4 py-2">
                <Link href="/" className="-ml-1 flex h-11 items-center px-1">
                    <Logo className="text-xl" />
                </Link>
                <form action={logout}>
                    <Button type="submit" variant="ghost" className="h-11">
                        Log out
                    </Button>
                </form>
            </header>
            <main className="mx-auto max-w-lg p-4">{children}</main>
        </div>
    )
}
