"use client"

import { useEffect, useState } from "react"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useBPReadings } from "@/hooks/use-bp-data"
import { storageService } from "@/services/storage"
import { Printer, Calendar, Activity, Sparkles, TrendingUp } from "lucide-react"
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export default function ReportsPage() {
    const { readings, medicationLogs, userProfile } = useBPReadings()
    const [geminiAnalysis, setGeminiAnalysis] = useState<string | null>(null)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
        const savedAnalysis = storageService.getGeminiAnalysis()
        if (savedAnalysis) setGeminiAnalysis(savedAnalysis)
    }, [])

    if (!mounted) return null

    // Prepare Scatter Data (Simple aggregation for now)
    const scatterData = readings.map(r => ({
        x: r.diastolic,
        y: r.systolic,
        date: new Date(r.timestamp).toLocaleDateString(),
        time: new Date(r.timestamp).toLocaleTimeString()
    }))

    // Calc Averages
    const avgSys = readings.length > 0 ? Math.round(readings.reduce((acc, r) => acc + r.systolic, 0) / readings.length) : 0
    const avgDia = readings.length > 0 ? Math.round(readings.reduce((acc, r) => acc + r.diastolic, 0) / readings.length) : 0

    return (
        <div className="flex-col md:flex min-h-screen bg-background">
            {/* Header - Hidden on Print */}
            <div className="border-b print:hidden">
                <div className="flex h-16 items-center px-4">
                    <div className="mr-4 hidden md:flex">
                        <h2 className="text-lg font-semibold tracking-tight">BP Companion</h2>
                    </div>
                    <MainNav className="mx-6 hover:text-foreground/80" />
                    <div className="ml-auto flex items-center space-x-4">
                        <UserNav />
                    </div>
                </div>
            </div>

            <div className="flex-1 space-y-4 p-8 pt-6 print:p-0">
                <div className="flex items-center justify-between space-y-2 print:hidden">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Doctor Report</h2>
                        <p className="text-muted-foreground">
                            Generated for clinical review.
                        </p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="flex items-center text-sm text-muted-foreground mr-4 bg-muted px-3 py-1 rounded-md">
                            <Calendar className="mr-2 h-4 w-4" />
                            Last 30 Days
                        </div>
                        <Button onClick={() => window.print()}>
                            <Printer className="mr-2 h-4 w-4" /> Print Report
                        </Button>
                    </div>
                </div>

                {/* Print Header */}
                <div className="hidden print:block mb-8">
                    <h1 className="text-2xl font-bold">Blood Pressure Report</h1>
                    <p className="text-sm text-gray-500">Patient: {userProfile?.name || "Patient"}</p>
                    <p className="text-sm text-gray-500">Generated: {new Date().toLocaleDateString()}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 print:grid-cols-3">
                    <Card className="print:shadow-none print:border-none">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Average BP</CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{avgSys}/{avgDia}</div>
                            <p className="text-xs text-muted-foreground">mmHg</p>
                        </CardContent>
                    </Card>
                    <Card className="print:shadow-none print:border-none">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Readings</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{readings.length}</div>
                            <p className="text-xs text-muted-foreground">Logs recorded</p>
                        </CardContent>
                    </Card>
                    <Card className="print:shadow-none print:border-none">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Active Medications</CardTitle>
                            <Activity className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{userProfile?.medications?.length || 0}</div>
                            <p className="text-xs text-muted-foreground">Prescribed items</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Charts & Gemini */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    {/* Scatter Plot - BP Matrix */}
                    <Card className="col-span-4 print:shadow-none print:col-span-7">
                        <CardHeader>
                            <CardTitle>BP Matrix (Systolic vs Diastolic)</CardTitle>
                            <CardDescription>Visualizing blood pressure distribution.</CardDescription>
                        </CardHeader>
                        <CardContent className="pl-2">
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                                        <CartesianGrid />
                                        <XAxis type="number" dataKey="x" name="Diastolic" unit="mmHg" domain={[40, 120]} />
                                        <YAxis type="number" dataKey="y" name="Systolic" unit="mmHg" domain={[80, 200]} />
                                        <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                                        <ReferenceLine y={140} stroke="red" strokeDasharray="3 3" label="High Sys" />
                                        <ReferenceLine x={90} stroke="red" strokeDasharray="3 3" label="High Dia" />
                                        <Scatter name="Readings" data={scatterData} fill="#8884d8" />
                                    </ScatterChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Gemini Insights */}
                    <Card className="col-span-3 print:shadow-none print:col-span-7 print:mt-4 print:break-before-auto">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-purple-600 print:text-black" />
                                AI Health Insights
                            </CardTitle>
                            <CardDescription>Automated analysis based on recent trends.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {geminiAnalysis ? (
                                <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {geminiAnalysis}
                                    </ReactMarkdown>
                                </div>
                            ) : (
                                <div className="flex h-[200px] items-center justify-center text-muted-foreground">
                                    No analysis generated yet. Use the Analytics tab to generate one.
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Table */}
                <div className="print:mt-8 print:col-span-7">
                    <h3 className="text-lg font-bold mb-4">Detailed Logs</h3>
                    <div className="rounded-md border print:border-black">
                        <table className="w-full text-sm">
                            <thead className="bg-muted print:bg-gray-100">
                                <tr className="text-left">
                                    <th className="p-2 border-b">Date</th>
                                    <th className="p-2 border-b">Time</th>
                                    <th className="p-2 border-b">Reading (Sys/Dia)</th>
                                    <th className="p-2 border-b">Pulse</th>
                                </tr>
                            </thead>
                            <tbody>
                                {readings.slice(0, 15).map((log) => (
                                    <tr key={log.id} className="border-b last:border-0 print:border-gray-200">
                                        <td className="p-2">{new Date(log.timestamp).toLocaleDateString()}</td>
                                        <td className="p-2">{new Date(log.timestamp).toLocaleTimeString()}</td>
                                        <td className="p-2 font-medium">
                                            {log.systolic}/{log.diastolic}
                                        </td>
                                        <td className="p-2">{log.pulse}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    )
}
