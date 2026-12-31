import type { Metadata } from "next"
import { Geist, Rajdhani } from "next/font/google"

import { cn } from "@/lib/utils"

import "./globals.css"

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" })
const rajdhani = Rajdhani({
    subsets: ["latin"],
    weight: ["500", "600", "700"],
    variable: "--font-rajdhani",
})

export const metadata: Metadata = {
    title: { default: "REzurge", template: "%s · REzurge" },
    description: "Log your gym workouts, set by set.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={cn("font-sans", geist.variable, rajdhani.variable)}>
            <body>{children}</body>
        </html>
    )
}
