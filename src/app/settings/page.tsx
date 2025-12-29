"use client"

import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"
import { Moon, Sun, Download, Trash2, Bell } from "lucide-react"
import { useTheme } from "next-themes"
import { storageService } from "@/services/storage"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"

export default function SettingsPage() {
    const { setTheme, theme } = useTheme()

    const handleExport = () => {
        try {
            const profile = storageService.getUserProfile()
            const readings = storageService.getBPReadings()
            const medLogs = storageService.getMedicationLogs()

            const exportData = {
                profile,
                readings,
                medLogs,
                exportedAt: new Date().toISOString()
            }

            const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `bp-companion-backup-${new Date().toISOString().split('T')[0]}.json`
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
            URL.revokeObjectURL(url)

            toast.success("Data Exported", {
                description: "Your backup file has been downloaded."
            })
        } catch (error) {
            toast.error("Export Failed", {
                description: "Could not generate backup file."
            })
        }
    }

    const handleClearData = () => {
        if (confirm("Are you sure? This will delete ALL your logs and settings. This cannot be undone.")) {
            localStorage.clear()
            toast.success("Data Cleared", {
                description: "Application has been reset. Reloading..."
            })
            setTimeout(() => window.location.reload(), 1500)
        }
    }

    return (
        <div className="flex-col md:flex min-h-screen bg-background">
            <div className="border-b">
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
            <div className="flex-1 space-y-4 p-8 pt-6">
                <div className="space-y-0.5">
                    <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
                    <p className="text-muted-foreground">
                        Manage your preferences and data sovereignty.
                    </p>
                </div>
                <Separator className="my-6" />

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-2">
                    {/* Appearance */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Sun className="h-5 w-5 dark:hidden" />
                                <Moon className="h-5 w-5 hidden dark:block" />
                                Appearance
                            </CardTitle>
                            <CardDescription>
                                Customize how the app looks on your device.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between space-x-2">
                                <div className="space-y-0.5">
                                    <h4 className="font-medium">Dark Mode</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Easy on the eyes, especially for night shifts.
                                    </p>
                                </div>
                                <Switch
                                    checked={theme === 'dark'}
                                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Notifications */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bell className="h-5 w-5" />
                                Notifications
                            </CardTitle>
                            <CardDescription>
                                Manage your alerts and reminders.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between space-x-2">
                                <div className="space-y-0.5">
                                    <h4 className="font-medium">Medication Reminders</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Receive browser notifications for meds.
                                    </p>
                                </div>
                                <Switch disabled checked={false} />
                            </div>
                            <div className="flex items-center justify-between space-x-2">
                                <div className="space-y-0.5">
                                    <h4 className="font-medium">Stock Alerts</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when pills are running low.
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Data Management */}
                    <Card className="col-span-1 md:col-span-2 border-red-200 dark:border-red-900/50">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Download className="h-5 w-5" />
                                Data Management
                            </CardTitle>
                            <CardDescription>
                                You own your data. Export it or wipe it clean.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between border-b pb-4">
                                <div className="space-y-0.5">
                                    <h4 className="font-medium">Export Data (JSON)</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Download a complete backup of your profile and logs.
                                    </p>
                                </div>
                                <Button variant="outline" onClick={handleExport}>
                                    <Download className="mr-2 h-4 w-4" /> Export
                                </Button>
                            </div>
                            <div className="flex items-center justify-between pt-2">
                                <div className="space-y-0.5">
                                    <h4 className="font-medium text-red-600">Delete Account & Data</h4>
                                    <p className="text-sm text-red-600/80">
                                        Permanently remove all data from this device.
                                    </p>
                                </div>
                                <Button variant="destructive" onClick={handleClearData}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Clear All Data
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
