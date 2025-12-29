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
import { storageService } from "@/services/storage"
import { toast } from "sonner"
import { UserProfile } from "@/types"

const refillSchema = z.object({
    currentStock: z.coerce.number().min(0, "Must be positive"),
    dailyPills: z.coerce.number().min(1, "Must take at least 1 per day"),
})

export function RefillDialog({ onUpdate }: { onUpdate: () => void }) {
    const [open, setOpen] = useState(false)

    // Helper to get defaults from storage
    const getDefaults = () => {
        const profile = storageService.getUserProfile();
        return {
            currentStock: profile?.medicationStock || 30, // Default number
            dailyPills: profile?.dailyPills || 1, // Default number
        }
    }

    const form = useForm({
        resolver: zodResolver(refillSchema),
        defaultValues: getDefaults(),
    })

    function onSubmit(values: z.infer<typeof refillSchema>) {
        const profile = storageService.getUserProfile() as UserProfile;

        // Ensure profile exists or create dummy if missing (though strictly it should exist)
        const updatedProfile = {
            ...profile,
            medicationStock: values.currentStock,
            dailyPills: values.dailyPills,
            name: profile?.name || "User",
            onboardingCompleted: profile?.onboardingCompleted ?? true,
            medications: profile?.medications || [],
            workSchedule: profile?.workSchedule || 'Standard'
        };

        storageService.saveUserProfile(updatedProfile);

        toast.success("Medication Stock Updated", {
            description: `Tracking ${values.currentStock} pills remaining.`
        })
        setOpen(false)
        onUpdate() // Trigger refresh in parent
    }

    // Reset form when opening to get fresh storage values
    const handleOpenChange = (newOpen: boolean) => {
        if (newOpen) {
            form.reset(getDefaults())
        }
        setOpen(newOpen)
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                    <Plus className="h-4 w-4" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Pill className="h-5 w-5 text-blue-500" />
                        Refill Medication
                    </DialogTitle>
                    <DialogDescription>
                        Update your current stock. We'll count down automatically.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="currentStock"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Total Pills Now</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} value={field.value as number} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="dailyPills"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Pills / Day</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} value={field.value as number} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <Button type="submit" className="w-full">Save Stock</Button>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
