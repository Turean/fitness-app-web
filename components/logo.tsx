export function Logo({ className }: { className?: string }) {
    return (
        <span className={`heading-caps font-bold ${className ?? ""}`}>
            <span className="sr-only">REzurge</span>
            <span aria-hidden>
                <span className="text-foreground">RE</span>
                <span className="text-primary">ZURGE</span>
            </span>
        </span>
    )
}
