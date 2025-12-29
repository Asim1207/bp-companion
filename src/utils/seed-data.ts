import { BPReading } from "@/types"

export function generateSampleReadings(): BPReading[] {
    const readings: BPReading[] = []
    const now = new Date()

    // Generate for last 14 days
    for (let i = 14; i >= 0; i--) {
        const date = new Date(now)
        date.setDate(now.getDate() - i)

        // Morning reading (Variable time between 7am and 10am)
        date.setHours(7 + Math.random() * 3, Math.floor(Math.random() * 60))
        // Add random variations
        const sysM = 120 + Math.floor(Math.random() * 20 - 5) // 115 - 135
        const diaM = 80 + Math.floor(Math.random() * 15 - 5)  // 75 - 90
        const pulseM = 65 + Math.floor(Math.random() * 20)

        readings.push({
            id: crypto.randomUUID(),
            systolic: sysM,
            diastolic: diaM,
            pulse: pulseM,
            timestamp: date.toISOString(),
            context: "Morning",
        })

        // Evening reading (Variable time between 6pm and 10pm) - 70% chance
        if (Math.random() > 0.3) {
            const dateEve = new Date(date)
            dateEve.setHours(18 + Math.random() * 4, Math.floor(Math.random() * 60))

            const sysE = 125 + Math.floor(Math.random() * 25 - 5) // Slightly higher at night
            const diaE = 82 + Math.floor(Math.random() * 15 - 5)
            const pulseE = 70 + Math.floor(Math.random() * 20)

            readings.push({
                id: crypto.randomUUID(),
                systolic: sysE,
                diastolic: diaE,
                pulse: pulseE,
                timestamp: dateEve.toISOString(),
                context: "Evening",
            })
        }
    }

    return readings
}
