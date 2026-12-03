"use client"

import { catchError } from "next/error"

// The header's name is nice to have. If it can't load, show nothing rather
// than failing the layout, so the page's own error.tsx shows under the header.
function NoName() {
    return null
}

export const UserNameBoundary = catchError(NoName)
