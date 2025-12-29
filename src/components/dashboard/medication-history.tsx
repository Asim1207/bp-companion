"use client"

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useBPReadings } from "@/hooks/use-bp-data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function MedicationHistory() {
    const { medicationLogs } = useBPReadings()

    // Sort logs by time (newest first)
    const sortedLogs = [...(medicationLogs || [])].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())

    return (
        <Card>
            <CardHeader>
                <CardTitle>Medication History</CardTitle>
                <CardDescription>
                    A log of all medication taken.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Date & Time</TableHead>
                            <TableHead>Medication</TableHead>
                            <TableHead>Dosage</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {sortedLogs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center text-muted-foreground">
                                    No medication logs found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedLogs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell>
                                        {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </TableCell>
                                    <TableCell className="font-medium">{log.name}</TableCell>
                                    <TableCell>{log.dosage || '-'}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}
