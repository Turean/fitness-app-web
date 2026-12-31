// Ids reach Server Actions from the browser, so they're checked before
// they go into an API path.
export function isId(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) > 0
}

// The same for an id from the URL. fetch resolves "..", so anything but
// digits could reach a different endpoint.
export function isIdParam(value: unknown): value is string {
    return typeof value === "string" && /^\d+$/.test(value)
}
