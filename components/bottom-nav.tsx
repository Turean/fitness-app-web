"use client"

import { Dumbbell, House, ListChecks } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const TABS = [
    { href: "/", label: "Home", icon: House },
    { href: "/sessions", label: "Sessions", icon: ListChecks },
    { href: "/exercises", label: "Exercises", icon: Dumbbell },
]

export function BottomNav() {
    const pathname = usePathname()

    if (/^\/sessions\/\d+\/exercises\//.test(pathname)) {
        return null
    }

    return (
        <nav aria-label="Main" className="border-t bg-card">
            <ul className="mx-auto grid max-w-lg grid-cols-3">
                {TABS.map(({ href, label, icon: Icon }) => {
                    const current =
                        href === "/" ? pathname === "/" : pathname.startsWith(href)

                    return (
                        <li key={href}>
                            <Link
                                href={href}
                                aria-current={current ? "page" : undefined}
                                className={cn(
                                    "flex h-16 flex-col items-center justify-center gap-1 border-t-2 border-transparent text-xs font-medium text-muted-foreground transition-colors",
                                    current && "border-primary text-primary",
                                )}
                            >
                                <Icon className="size-5" />
                                {label}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
