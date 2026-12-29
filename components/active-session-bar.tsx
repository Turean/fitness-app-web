import { getActiveSession } from "@/lib/active-session"
import { ApiError } from "@/lib/api"

import { ActiveSessionLink } from "./active-session-link"

export async function ActiveSessionBar() {
    const session = await getActiveSession().catch((e) => {
        // The page shows its own error; the layout around it should stay up.
        if (e instanceof ApiError) {
            return null
        }
        throw e
    })

    return session && <ActiveSessionLink id={session.id} sessionType={session.sessionType} />
}
