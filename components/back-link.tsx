import { ChevronLeft } from "lucide-react"
import Link from "next/link"

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
    return (
        <div className="sticky top-0 z-10 -mx-4 -mt-4 mb-3 border-b bg-background/90 px-4 backdrop-blur-sm">
            <Link
                href={href}
                className="-ml-2 inline-flex h-12 items-center gap-0.5 px-2 text-sm text-muted-foreground"
            >
                <ChevronLeft className="size-4" />
                {children}
            </Link>
        </div>
    )
}
