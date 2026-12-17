import { cn } from "@/lib/utils"

export function SystemPanel({ className, ...props }: React.ComponentProps<"div">) {
    return <div className={cn("system-panel", className)} {...props} />
}
