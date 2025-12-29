"use client"

import { Metadata } from "next"
import { Activity, CreditCard, DollarSign, Download, Users } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"
import { Overview } from "@/components/dashboard/overview"
import { RecentLogs } from "@/components/dashboard/recent-logs"

import { BPLogDialog } from "@/components/dashboard/bp-log-dialog"
import { MedLogDialog } from "@/components/dashboard/med-log-dialog"
import { useBPReadings } from "@/hooks/use-bp-data"
import { MedicationHistory } from "@/components/dashboard/medication-history"
import { RefillDialog } from "@/components/dashboard/refill-dialog"
import { AnalyticsTab } from "@/components/dashboard/analytics-tab"
import { toast } from "sonner"

// ... imports ...

export default function DashboardPage() {
  const { readings, medicationLogs, userProfile, refreshProfile } = useBPReadings()

  // Calculate Compliance (Past 7 days)
  const getComplianceScore = () => {
    if (readings.length === 0 && medicationLogs.length === 0) return 0;

    let compliantDays = 0;
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const hasReading = readings.some(r => r.timestamp.startsWith(dateStr));
      const hasMed = medicationLogs.some(m => m.timestamp.startsWith(dateStr));

      if (hasReading || hasMed) compliantDays++;
    }
    return Math.round((compliantDays / 7) * 100);
  }

  const complianceScore = getComplianceScore();
  const daysRemaining = userProfile?.medicationStock && userProfile?.dailyPills
    ? Math.floor(userProfile.medicationStock / userProfile.dailyPills)
    : 0;

  return (
    <>
      <div className="flex-col md:flex">
        {/* ... Header ... */}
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
          <div className="flex items-center justify-between space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
            <div className="flex items-center space-x-2">
              <BPLogDialog />
              <MedLogDialog />
              <Button variant="outline" onClick={() => {
                toast.success("Preparing Report for Print/PDF");
                setTimeout(() => window.print(), 500);
              }}>
                Download Report
              </Button>
            </div>
          </div>
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
              <TabsTrigger value="analytics">Analytics</TabsTrigger>
            </TabsList>
            <TabsContent value="overview" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg. Sys/Dia (7d)</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {readings.length > 0
                        ? `${Math.round(readings.reduce((acc, r) => acc + r.systolic, 0) / readings.length)}/${Math.round(readings.reduce((acc, r) => acc + r.diastolic, 0) / readings.length)}`
                        : '--/--'}
                    </div>
                    <p className="text-xs text-muted-foreground">Based on recent logs</p>
                  </CardContent>
                </Card>
                <Card title="Percentage of last 7 days with at least one log.">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium underline decoration-dotted cursor-help">Compliance Score</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{complianceScore}%</div>
                    <p className="text-xs text-muted-foreground">7-day adherence</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Days Remaining</CardTitle>
                    <RefillDialog onUpdate={refreshProfile} />
                  </CardHeader>
                  <CardContent>
                    <div className={`text-2xl font-bold ${daysRemaining < 3 ? 'text-red-500' : ''}`}>{daysRemaining}</div>
                    <p className="text-xs text-muted-foreground">
                      {daysRemaining < 3 ? 'Refill needed soon' : 'Stock is healthy'}
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Streak</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{complianceScore > 0 ? 'Active' : '0 Days'}</div>
                    <p className="text-xs text-muted-foreground">Keep it up!</p>
                  </CardContent>
                </Card>
              </div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                  <CardHeader>
                    <CardTitle>Blood Pressure Trends</CardTitle>
                  </CardHeader>
                  <CardContent className="pl-2">
                    <Overview data={readings} medicationLogs={medicationLogs} />
                  </CardContent>
                </Card>
                <Card className="col-span-3">
                  <CardHeader>
                    <CardTitle>Recent Logs</CardTitle>
                    <CardDescription>
                      Latest logs from your history.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RecentLogs />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            <TabsContent value="history" className="space-y-4">
              <MedicationHistory />
            </TabsContent>
            <TabsContent value="analytics" className="space-y-4">
              <AnalyticsTab />
            </TabsContent>

          </Tabs>
        </div>
      </div>
    </>
  )
}
