"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useBPReadings } from "@/hooks/use-bp-data"
import { storageService } from "@/services/storage"
import { Sparkles, RefreshCcw } from "lucide-react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function AnalyticsTab() {
    const { readings, medicationLogs } = useBPReadings()
    const [analysis, setAnalysis] = useState<string | null>(null)
    const [loading, setLoading] = useState(false)

    // Load persisted analysis on mount
    useState(() => {
        const saved = storageService.getGeminiAnalysis()
        if (saved) setAnalysis(saved)
    })

    const generateAnalysis = async () => {
        setLoading(true)
        try {
            const userProfile = storageService.getUserProfile()

            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    readings,
                    medicationLogs,
                    userProfile
                }),
            })

            const data = await response.json()
            if (data.error) throw new Error(data.error)

            setAnalysis(data.analysis)
            storageService.saveGeminiAnalysis(data.analysis)
        } catch (error) {
            console.error(error)
            setAnalysis("Failed to generate analysis. Please ensure your API key is configured.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        AI Health Insights
                    </CardTitle>
                    <CardDescription>
                        Powered by Gemini Pro. Get personalized analysis of your trends.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {!analysis && !loading && (
                        <div className="flex flex-col items-center justify-center py-8 space-y-4">
                            <p className="text-muted-foreground text-center max-w-md">
                                Generate a comprehensive report based on your latest blood pressure readings and medication logs.
                            </p>
                            <Button onClick={generateAnalysis} size="lg" className="bg-purple-600 hover:bg-purple-700">
                                <Sparkles className="mr-2 h-4 w-4" /> Generate Report
                            </Button>
                        </div>
                    )}

                    {loading && (
                        <div className="flex flex-col items-center justify-center py-12 space-y-4">
                            <RefreshCcw className="h-8 w-8 animate-spin text-purple-500" />
                            <p className="text-sm text-muted-foreground">Analyzing your health data...</p>
                        </div>
                    )}

                    {analysis && !loading && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-muted/50 p-6 rounded-lg">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm]}
                                    components={{
                                        h1: ({ node, ...props }) => <h1 className="text-2xl font-bold tracking-tight mb-4" {...props} />,
                                        h2: ({ node, ...props }) => <h2 className="text-xl font-semibold tracking-tight mt-6 mb-3" {...props} />,
                                        h3: ({ node, ...props }) => <h3 className="text-lg font-semibold mt-4 mb-2" {...props} />,
                                        ul: ({ node, ...props }) => <ul className="list-disc pl-6 mb-4 space-y-1" {...props} />,
                                        ol: ({ node, ...props }) => <ol className="list-decimal pl-6 mb-4 space-y-1" {...props} />,
                                        li: ({ node, ...props }) => <li className="leading-7" {...props} />,
                                        p: ({ node, ...props }) => <p className="leading-7 mb-4 last:mb-0" {...props} />,
                                        strong: ({ node, ...props }) => <strong className="font-bold" {...props} />,
                                    }}
                                >
                                    {analysis}
                                </ReactMarkdown>
                            </div>
                            <div className="flex justify-end">
                                <Button onClick={generateAnalysis} variant="outline" size="sm">
                                    <RefreshCcw className="mr-2 h-4 w-4" /> Refresh
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
