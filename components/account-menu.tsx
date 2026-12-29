"use client"

import { Menu } from "@base-ui/react/menu"
import { LogOut, User } from "lucide-react"
import { useTransition } from "react"

import { logout } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"

export function AccountMenu() {
    const [pending, startTransition] = useTransition()

    return (
        <Menu.Root>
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
                    <Menu.Popup className="min-w-40 rounded-lg border bg-popover p-1 text-popover-foreground shadow-lg outline-none">
                        <Menu.Item
                            onClick={() => startTransition(() => logout())}
                            className="flex h-11 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-medium outline-none select-none data-highlighted:bg-muted"
                        >
                            <LogOut className="size-4" />
                            Log out
                        </Menu.Item>
                    </Menu.Popup>
                </Menu.Positioner>
            </Menu.Portal>
        </Menu.Root>
    )
}
