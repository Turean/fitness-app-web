const weightNumber = new Intl.NumberFormat("en", { maximumFractionDigits: 2 })

const dateStyles = {
    short: { weekday: "short", day: "numeric", month: "short", year: "numeric" },
    long: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>

export type DateStyle = keyof typeof dateStyles

export function formatWeight(weight: number) {
    return weight === 0 ? "BW" : `${weightNumber.format(weight)} kg`
}

// Without a timeZone this uses the machine's own, which on the server isn't
// the user's. Show dates with <LocalDate>, not by calling this directly.
export function formatDate(iso: string, style: DateStyle, timeZone?: string) {
    return new Intl.DateTimeFormat("en", { ...dateStyles[style], timeZone }).format(new Date(iso))
}

export function formatTotalWeight(weight: number) {
    return `${weightNumber.format(Math.round(weight))} kg`
}

const MAX_DURATION_MINUTES = 6 * 60

// Null when the length isn't known: sessions from before ending existed have
// endedAt equal to date, and a very long one was most likely left open.
export function formatDuration(startIso: string, endIso: string | null) {
    if (endIso === null || endIso === startIso) {
        return null
    }

    const minutes = Math.round((Date.parse(endIso) - Date.parse(startIso)) / 60_000)

    if (minutes > MAX_DURATION_MINUTES) {
        return null
    }
    if (minutes < 60) {
        return `${Math.max(minutes, 1)} min`
    }

    const rest = minutes % 60
    return rest === 0 ? `${minutes / 60} h` : `${Math.floor(minutes / 60)} h ${rest} min`
}
