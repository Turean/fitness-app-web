const weightNumber = new Intl.NumberFormat("en", { maximumFractionDigits: 2 })

const shortDate = new Intl.DateTimeFormat("en", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
})

const longDate = new Intl.DateTimeFormat("en", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
})

export function formatWeight(weight: number) {
    return weight === 0 ? "BW" : `${weightNumber.format(weight)} kg`
}

export function formatShortDate(iso: string) {
    return shortDate.format(new Date(iso))
}

export function formatLongDate(iso: string) {
    return longDate.format(new Date(iso))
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
