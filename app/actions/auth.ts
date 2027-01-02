"use server"

import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"

import { api, ApiError } from "@/lib/api"
import type { AuthResponse } from "@/lib/types"

// `password` is only set by the form, when a request is lost.
export type LoginState = {
    error?: string
    lost?: boolean
    values?: { username: string; password?: string }
}

export type RegisterState = {
    error?: string
    lost?: boolean
    values?: {
        name: string
        username: string
        email: string
        password?: string
    }
}

const THIRTY_DAYS = 60 * 60 * 24 * 30

export async function login(
    _prev: LoginState,
    formData: FormData,
): Promise<LoginState> {
    const username = formData.get("username")
    const password = formData.get("password")

    if (typeof username !== "string" || typeof password !== "string") {
        return { error: "username and password required" }
    }

    let result: AuthResponse

    try {
        result = await requestLogin(username, password)
    } catch (e) {
        if (e instanceof ApiError) {
            return { error: e.message, values: { username } }
        }
        throw e
    }

    await startSession(result.token)
    redirect("/")
}

export async function register(
    prev: RegisterState,
    formData: FormData,
): Promise<RegisterState> {
    const name = formData.get("name")
    const username = formData.get("username")
    const email = formData.get("email")
    const password = formData.get("password")

    if (
        typeof name !== "string" ||
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string"
    ) {
        return { error: "All fields are required" }
    }

    const values = { name, username, email }
    let result: AuthResponse

    try {
        result = await api<AuthResponse>("/users", {
            method: "POST",
            body: { name, username, email, password },
            auth: false,
        })
    } catch (e) {
        if (!(e instanceof ApiError)) {
            throw e
        }

        // The lost try may have created the account; then these details sign in.
        const existing = prev.lost ? await tryLogin(username, password) : null

        if (!existing) {
            return { error: e.message, values }
        }
        result = existing
    }

    await startSession(result.token)
    redirect("/")
}

export async function logout() {
    const cookieStore = await cookies()
    cookieStore.delete("token")
    redirect("/login")
}

function requestLogin(username: string, password: string) {
    return api<AuthResponse>("/login", {
        method: "POST",
        body: { username, password },
        auth: false,
    })
}

async function tryLogin(username: string, password: string) {
    try {
        return await requestLogin(username, password)
    } catch (e) {
        if (e instanceof ApiError) {
            return null
        }
        throw e
    }
}

async function startSession(token: string) {
    const cookieStore = await cookies()
    cookieStore.set("token", token, {
        httpOnly: true,
        secure: await isHttps(),
        sameSite: "lax",
        path: "/",
        maxAge: THIRTY_DAYS,
    })
}

// Secure follows the page's real protocol, not the build mode: Safari drops
// a Secure cookie set over plain HTTP, even on localhost, so `npm run start`
// on http://localhost would sign the user in for exactly one page. Next has
// already checked a Server Action's Origin against the Host.
async function isHttps() {
    const origin = (await headers()).get("origin")
    return origin === null
        ? process.env.NODE_ENV === "production"
        : origin.startsWith("https://")
}
