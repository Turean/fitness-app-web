export function Stat({ label, value }: { label: string; value: number | string }) {
    return (
        <div className="flex flex-col">
            <dt className="heading-caps text-xs font-semibold text-muted-foreground">
                {label}
            </dt>
            <dd className="font-heading text-3xl font-bold tracking-wider text-primary tabular-nums">
                {value}
            </dd>
        </div>
    )
}
