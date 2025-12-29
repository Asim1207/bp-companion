"use client"

import {
    Avatar,
    AvatarFallback,
} from "@/components/ui/avatar"
import { useBPReadings } from "@/hooks/use-bp-data"
import { formatDistanceToNow } from "date-fns"
import { Activity, Pill } from "lucide-react"

export function RecentLogs() {
    const { readings, medicationLogs } = useBPReadings()

    // Combine and sort logs
    const combinedLogs = [
        ...readings.map(r => ({ type: 'BP', date: new Date(r.timestamp), ...r })),
        ...medicationLogs.map(m => ({ type: 'MED', date: new Date(m.timestamp), ...m }))
    ].sort((a, b) => b.date.getTime() - a.date.getTime())
        .slice(0, 5)

    if (combinedLogs.length === 0) {
        return <div className="text-sm text-muted-foreground">No recent activity.</div>
    }

    return (
        <div className="space-y-8">
            {combinedLogs.map((log: any) => (
                <div className="flex items-center" key={log.id}>
                    <Avatar className="h-9 w-9">
                        <AvatarFallback className={log.type === 'BP' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}>
                            {log.type === 'BP' ? <Activity className="h-4 w-4" /> : <Pill className="h-4 w-4" />}
                        </AvatarFallback>
                    </Avatar>
                    <div className="ml-4 space-y-1">
                        <p className="text-sm font-medium leading-none">
                            {log.type === 'BP' ? 'BP Reading' : log.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {formatDistanceToNow(log.date, { addSuffix: true })}
                        </p>
                    </div>
                    <div className={`ml-auto font-medium ${log.type === 'BP' ? (log.systolic > 130 ? 'text-red-500' : 'text-green-500') : ''}`}>
                        {log.type === 'BP' ? `${log.systolic}/${log.diastolic}` : 'Taken'}
                    </div>
                </div>
            ))}
        </div>
    )
}
