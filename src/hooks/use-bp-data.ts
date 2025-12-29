"use client"

import { useState, useEffect } from 'react'
import { storageService } from '@/services/storage'
import { BPReading, MedicationLog } from '@/types'

export function useBPReadings() {
    const [readings, setReadings] = useState<BPReading[]>([])
    const [medicationLogs, setMedicationLogs] = useState<MedicationLog[]>([])
    const [loading, setLoading] = useState(true)

    const [userProfile, setUserProfile] = useState<any>(null)

    useEffect(() => {
        // Load initial data
        const data = storageService.getBPReadings()
        const medData = storageService.getMedicationLogs()
        const profile = storageService.getUserProfile()
        setReadings(data)
        setMedicationLogs(medData)
        setUserProfile(profile)
        setLoading(false)
    }, [])

    const refreshProfile = () => {
        const profile = storageService.getUserProfile()
        setUserProfile(profile)
    }

    const addReading = (reading: BPReading) => {
        storageService.addBPReading(reading)
        setReadings([reading, ...readings])
    }
    // ...
    // ...
    const addMedicationLog = (log: MedicationLog) => {
        storageService.addMedicationLog(log)
        setMedicationLogs([log, ...medicationLogs])

        // Decrement stock
        const profile = storageService.getUserProfile()
        if (profile && profile.medicationStock && profile.medicationStock > 0) {
            const updatedProfile = {
                ...profile,
                medicationStock: profile.medicationStock - 1
            }
            storageService.saveUserProfile(updatedProfile)
            setUserProfile(updatedProfile)
        }
    }

    const seedData = (newReadings: BPReading[]) => {
        storageService.seedReadings(newReadings)
        setReadings(newReadings)
    }

    return { readings, medicationLogs, userProfile, refreshProfile, addReading, addMedicationLog, seedData, loading }
}
