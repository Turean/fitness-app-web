// Ids reach Server Actions from the browser, so they're checked before
// they go into an API path.
export function isId(value: unknown): value is number {
    return Number.isInteger(value) && (value as number) > 0
}
