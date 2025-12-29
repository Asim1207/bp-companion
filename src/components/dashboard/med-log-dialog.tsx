"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { Pill, Plus } from "lucide-react"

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
import { Badge } from "@/components/ui/badge"

const medSchema = z.object({
    name: z.string().min(1, "Name is required"),
    dosage: z.string().min(1, "Dosage is required (e.g. 5mg)"),
    timestamp: z.string(),
})

type MedFormValues = z.infer<typeof medSchema>

const COMMON_MEDS = [
    "Amlodipine",
    "Lisinopril",
    "Losartan",
    "Metoprolol",
    "Hydrochlorothiazide"
]

export function MedLogDialog() {
    const [open, setOpen] = useState(false)
    const { addMedicationLog } = useBPReadings()

    const now = new Date()
    const defaultDateTime = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().slice(0, 16)

    const form = useForm<MedFormValues>({
        resolver: zodResolver(medSchema) as any,
        defaultValues: {
            name: "",
            dosage: "",
            timestamp: defaultDateTime,
        },
    })

    function onSubmit(values: MedFormValues) {
        addMedicationLog({
            id: crypto.randomUUID(),
            name: values.name,
            dosage: values.dosage,
            timestamp: new Date(values.timestamp).toISOString(),
        })

        toast.success("Medication Logged", {
            description: `Taken ${values.name} (${values.dosage}) at ${new Date(values.timestamp).toLocaleTimeString()}`
        })

        setOpen(false)
        form.reset({
            name: "",
            dosage: "",
            timestamp: defaultDateTime,
        })
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">
                    <Pill className="mr-2 h-4 w-4" /> Log Meds
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Log Medication</DialogTitle>
                    <DialogDescription>
                        Record when you took your medication.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Medication Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Medication Name" {...field} />
                                    </FormControl>
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {COMMON_MEDS.map((med) => (
                                            <Badge
                                                key={med}
                                                variant="outline"
                                                className="cursor-pointer hover:bg-secondary"
                                                onClick={() => form.setValue("name", med)}
                                            >
                                                {med}
                                            </Badge>
                                        ))}
                                    </div>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="dosage"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Dosage (mg)</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g. 5 mg" {...field} />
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
                                    <FormLabel>Time Taken</FormLabel>
                                    <FormControl>
                                        <Input type="datetime-local" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit">Save Log</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
