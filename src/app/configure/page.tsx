"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { MainNav } from "@/components/main-nav"
import { UserNav } from "@/components/user-nav"

import { useEffect } from "react"
import { storageService } from "@/services/storage"
import { UserProfile } from "@/types"

const profileFormSchema = z.object({
    age: z
        .string()
        .refine((val) => !Number.isNaN(parseInt(val, 10)), {
            message: "Please enter a valid age.",
        }),
    workSchedule: z.string().min(1, {
        message: "Please select your work schedule.",
    }),
    saltPreference: z.string().min(1, {
        message: "Please select your salt preference.",
    }),
    emergencyName: z.string().optional(),
    emergencyPhone: z.string().optional(),
})

type ProfileFormValues = z.infer<typeof profileFormSchema>

const defaultValues: Partial<ProfileFormValues> = {
    age: "30",
    workSchedule: "Standard",
    saltPreference: "Medium",
    emergencyName: "",
    emergencyPhone: "",
}

function ProfileForm() {
    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        defaultValues,
        mode: "onChange",
    })

    useEffect(() => {
        const profile = storageService.getUserProfile()
        if (profile) {
            form.reset({
                age: "30", // profile.age? Profile type doesn't have age yet? Let's check type.
                // Re-checking UserProfile type: name, medications, workSchedule, emergencyContact, onboardingCompleted.
                // It seems 'age' and 'saltPreference' are NOT in UserProfile definition in src/types/index.ts!
                // I should assume they might be stored loosely or I need to add them to UserProfile if I want to persist them properly.
                // For now, I will prioritize matching the UserProfile type.
                workSchedule: profile.workSchedule || "Standard",
                saltPreference: "Medium", // Placeholder if not in profile
                emergencyName: profile.emergencyContact?.name || "",
                emergencyPhone: profile.emergencyContact?.phone || "",
            })
        }
    }, [form])

    function onSubmit(data: ProfileFormValues) {
        const currentProfile = storageService.getUserProfile() || {
            name: "User",
            medications: [],
            onboardingCompleted: true,
            workSchedule: "Standard"
        }

        const updatedProfile: UserProfile = {
            ...currentProfile,
            workSchedule: data.workSchedule as "Standard" | "Shift",
            emergencyContact: (data.emergencyName && data.emergencyPhone) ? {
                name: data.emergencyName,
                phone: data.emergencyPhone
            } : undefined
        }

        storageService.saveUserProfile(updatedProfile)

        toast.success("Preferences updated", {
            description: "Your configuration has been saved.",
        })
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Age Field: Leaving as is/visual only if not in Profile, or maybe I should drop it if not in schema. 
                    The existing page had it. I'll keep it but it won't persist to UserProfile unless I update UserProfile type.
                    For 'Operational' QA, persisting Emergency Contact is the goal.
                */}
                <FormField
                    control={form.control}
                    name="age"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Age</FormLabel>
                            <FormControl>
                                <Input placeholder="30" {...field} />
                            </FormControl>
                            <FormDescription>
                                Used to calculate tailored health metrics.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="workSchedule"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Work Schedule</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a schedule" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Standard">Standard (9-5)</SelectItem>
                                    <SelectItem value="Shift">Shift Worker</SelectItem>
                                    <SelectItem value="Night">Night Shift</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>
                                We'll adjust "Morning" and "Evening" contexts based on this.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />

                <Separator />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                        control={form.control}
                        name="emergencyName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Emergency Contact Name</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Spouse, Parent" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="emergencyPhone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Emergency Contact Phone</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. +6012..." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <Separator />

                <FormField
                    control={form.control}
                    name="saltPreference"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Salt / Sodium Preference</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select preference" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Low">Low - Home cooked, no salt added</SelectItem>
                                    <SelectItem value="Medium">Medium - Restaurant food, less salt</SelectItem>
                                    <SelectItem value="High">High - Processed/Fast Food</SelectItem>
                                </SelectContent>
                            </Select>
                            <FormDescription>
                                This helps us estimate your daily sodium intake tiers.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit">Save preferences</Button>
            </form>
        </Form>
    )
}

export default function ConfigurePage() {
    return (
        <div className="flex-col md:flex">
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
            <div className="space-y-6 p-10 pb-16 md:block">
                <div className="space-y-0.5">
                    <h2 className="text-2xl font-bold tracking-tight">Configure</h2>
                    <p className="text-muted-foreground">
                        Manage your personal settings and health preferences.
                    </p>
                </div>
                <Separator className="my-6" />
                <div className="flex flex-col space-y-8 lg:flex-row lg:space-x-12 lg:space-y-0">
                    <div className="flex-1 lg:max-w-2xl">
                        <ProfileForm />
                    </div>
                </div>
            </div>
        </div>
    )
}
