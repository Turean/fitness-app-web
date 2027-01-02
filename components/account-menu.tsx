"use client"

import { Menu } from "@base-ui/react/menu"
import { LogOut, User } from "lucide-react"
import { useState, useTransition } from "react"

import { logout } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { sendAction } from "@/lib/send-action"

export function AccountMenu() {
    const [pending, startTransition] = useTransition()
    const [error, setError] = useState<string>()

    function onLogout() {
        startTransition(async () => {
            const result = await sendAction<{ error?: string }>(async () => {
                await logout()
                return {}
            })
            setError(result.error)
        })
    }

    return (
        <Menu.Root onOpenChange={() => setError(undefined)}>
            <Menu.Trigger
                render={
                    <Button
                        type="button"
                        variant="ghost"
                        aria-label="Account"
                        disabled={pending}
                        className="-mr-2 size-11"
                    />
                }
            >
                <User className="size-5" />
            </Menu.Trigger>
            <Menu.Portal>
                <Menu.Positioner align="end" sideOffset={4} className="z-50">
                    <Menu.Popup className="w-52 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
                        <Menu.Item
                            closeOnClick={false}
                            disabled={pending}
                            onClick={onLogout}
                            className="flex h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-medium outline-none select-none data-highlighted:bg-muted"
                        >
                            <LogOut className="size-4" />
                            {pending ? "Logging out…" : "Log out"}
                        </Menu.Item>
                        {error && (
                            <p role="alert" className="px-3 pb-2 text-sm text-destructive">
                                {error}
                            </p>
                        )}
                    </Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    )
}
