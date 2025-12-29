"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Activity, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { useBPReadings } from "@/hooks/use-bp-data"

const formSchema = z.object({
    systolic: z.coerce.number().min(50).max(300),
    diastolic: z.coerce.number().min(30).max(200),
    pulse: z.coerce.number().min(30).max(250),
    timestamp: z.string(),
})

type BPFormValues = z.infer<typeof formSchema>

export function BPLogDialog() {
    const [open, setOpen] = useState(false)
    const [showEmergency, setShowEmergency] = useState(false)
    const { addReading, userProfile } = useBPReadings()

    // Default to local ISO string for datetime-local input
    const now = new Date()
    const defaultDateTime = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16)

    const form = useForm<BPFormValues>({
        resolver: zodResolver(formSchema) as any,
        defaultValues: {
            systolic: 120,
            diastolic: 80,
            pulse: 72,
            timestamp: defaultDateTime,
        },
    })

    function onSubmit(values: BPFormValues) {
        addReading({
            id: crypto.randomUUID(),
            systolic: values.systolic,
            diastolic: values.diastolic,
            pulse: values.pulse,
            timestamp: new Date(values.timestamp).toISOString(),
            context: "Random", // Needs logic later
        })

        // Provide traffic light feedback immediately
        let feedback = "Normal"
        if (values.systolic >= 140 || values.diastolic >= 90) feedback = "High (Red)"
        else if (values.systolic >= 120 || values.diastolic >= 80) feedback = "Elevated (Yellow)"
        else feedback = "Optimal (Green)"

        const isCritical = values.systolic >= 180 || values.diastolic >= 120;

        if (isCritical) {
            setOpen(false)
            // Small delay to allow main dialog to close before showing emergency
            setTimeout(() => setShowEmergency(true), 150)
        } else {
            toast.success("Reading Logged", {
                description: `Your BP is ${feedback}.`,
            })
            setOpen(false)
        }

        form.reset()
    }

    return (
        <>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> Log Reading
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Log Blood Pressure</DialogTitle>
                        <DialogDescription>
                            Enter your trusted readings manually.
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
                            <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="systolic"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Systolic (Top)</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="diastolic"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Diastolic (Bottom)</FormLabel>
                                            <FormControl>
                                                <Input type="number" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name="pulse"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Pulse (BPM)</FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <Activity className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                                <Input className="pl-9" type="number" {...field} />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="timestamp"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Date & Time</FormLabel>
                                        <FormControl>
                                            <Input type="datetime-local" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <Button type="submit">Save Reading</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

            <Dialog open={showEmergency} onOpenChange={setShowEmergency}>
                <DialogContent className="sm:max-w-[425px] border-red-600 bg-red-50 dark:bg-red-950/20">
                    <DialogHeader>
                        <DialogTitle className="text-red-600 flex items-center gap-2 text-xl">
                            <Activity className="h-6 w-6 animate-pulse" />
                            SEEK MEDICAL CARE
                        </DialogTitle>
                        <DialogDescription className="text-red-600/90 font-medium">
                            Your blood pressure is in the Hypertensive Crisis range ({'>'}180/120).
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="rounded-md bg-red-100 p-4 dark:bg-red-900/40">
                            <p className="text-sm font-semibold text-red-800 dark:text-red-200">
                                Please wait 5 minutes and test again. If still high, call emergency services or go to the ER immediately.
                            </p>
                        </div>
                    </div>
                    <DialogFooter className="flex-col gap-2 sm:gap-0">
                        <Button
                            className="bg-red-600 hover:bg-red-700 text-white w-full sm:w-auto"
                            onClick={() => window.open('tel:999', '_self')}
                        >
                            Call Emergency (999)
                        </Button>
                        {userProfile?.emergencyContact?.phone && (
                            <Button
                                variant="secondary"
                                className="w-full sm:w-auto mt-2 sm:mt-0 sm:ml-2 bg-green-600 text-white hover:bg-green-700"
                                onClick={() => {
                                    const phone = userProfile.emergencyContact!.phone.replace(/\D/g, '');
                                    const text = encodeURIComponent(`Emergency: My Blood Pressure is CRITICALLY HIGH. Please help.`);
                                    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
                                }}
                            >
                                Notify {userProfile.emergencyContact.name}
                            </Button>
                        )}
                        <Button variant="outline" onClick={() => setShowEmergency(false)} className="border-red-200 hover:bg-red-50 hover:text-red-600 mt-2 sm:mt-0">
                            I understand
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    )
}
