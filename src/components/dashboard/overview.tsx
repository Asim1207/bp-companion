"use client"

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid, Legend, ReferenceLine } from "recharts"
import { BPReading, MedicationLog } from "@/types"

interface OverviewProps {
    data: BPReading[]
    medicationLogs?: MedicationLog[]
}

export function Overview({ data, medicationLogs = [] }: OverviewProps) {
    // Sort log data by timestamp ascending to ensure proper rendering if we were plotting points, 
    // but for ReferenceLine it doesn't matter order, just position. 

    // We need to map formattedDate to medication logs too if we use categorical axis?
    // Actually, 'formattedDate' XAxis key matches the string. 
    // If we want exact time placement on a categorical axis, it's tricky.
    // For now, let's map the med log timestamp to the same format as the reading to snap it to the closest reading slot OR
    // just let Recharts handle it if we use a time numbering axis.
    // Our current axis uses 'formattedDate' string. This only works if the med log aligns with a reading's formatted date string.
    // If a med log creates a new point in time, it won't show up on a categorical 'data' driven chart unless it's in the data.

    // BETTER APPROACH: Combine readings and med logs into one 'chartData' array sorted by time.
    // Med logs will have null systolic/diastolic but a 'medication' field.
    // However, area chart might break with nulls.
    // simpler MVP: Just overlay ReferenceLine if the time matches roughly? No, that's brittle.

    // Let's refine the matching. 
    // We will render ReferenceLine by finding the closest data point or just filtering for matches.
    // If the med log time doesn't match an x-axis tick, it won't show on categorical axis.

    // Let's stick with specific timestamps for now.
    // We actually need to merge data to show med logs that happened when NO reading happened.
    // But for MVP, let's just show logs that align with the time period.

    // Actually, ReferenceLine with x value works if that x value exists in the Axis domain.
    // Since our XAxis is 'formattedDate', we must match that string.

    const sortedData = [...data].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

    const chartData = sortedData.map(reading => ({
        ...reading,
        formattedDate: new Date(reading.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    }))

    // Map logs to the same format to match X-Axis keys
    const chartRefs = medicationLogs.map(log => ({
        ...log,
        formattedDate: new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
    }))

    return (
        <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData} margin={{ top: 20, right: 30, bottom: 5, left: 10 }}>
                {/* ... defs ... */}
                <defs>
                    <linearGradient id="colorSys" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorDia" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" vertical={false} />
                <XAxis
                    dataKey="formattedDate"
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    minTickGap={30}
                />
                <YAxis
                    stroke="#888888"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    domain={[40, 200]}
                />
                <Tooltip
                    contentStyle={{ backgroundColor: 'hsl(var(--popover))', borderColor: 'hsl(var(--border))', borderRadius: 'var(--radius)' }}
                    itemStyle={{ color: 'hsl(var(--popover-foreground))' }}
                />
                <Legend iconType="circle" />

                {/* Reference Lines - Health Thresholds */}
                <ReferenceLine y={140} label="High Sys" stroke="#ef4444" strokeDasharray="3 3" />
                <ReferenceLine y={90} label="High Dia" stroke="#ef4444" strokeDasharray="3 3" />
                <ReferenceLine y={120} label="Ideal" stroke="#22c55e" strokeDasharray="3 3" opacity={0.5} />

                {/* Reference Lines - Medication Logs */}
                {chartRefs.map((log) => (
                    <ReferenceLine
                        key={log.id}
                        x={log.formattedDate}
                        stroke="#22c55e"
                        strokeDasharray="3 3"
                        label={{ value: "💊", position: 'insideTopLeft' }}
                    />
                ))}

                <Area
                    type="monotone"
                    dataKey="systolic"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorSys)"
                    name="Systolic (Top)"
                />
                <Area
                    type="monotone"
                    dataKey="diastolic"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorDia)"
                    name="Diastolic (Bottom)"
                />
            </AreaChart>
        </ResponsiveContainer>
    )
}
