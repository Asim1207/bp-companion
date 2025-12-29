import { describe, it, expect, beforeEach, vi } from 'vitest'
import { storageService } from '../storage'
import { UserProfile, BPReading } from '@/types'

// Mock generic localStorage
const localStorageMock = (() => {
    let store: Record<string, string> = {}
    return {
        getItem: (key: string) => store[key] || null,
        setItem: (key: string, value: string) => {
            store[key] = value.toString()
        },
        clear: () => {
            store = {}
        },
        removeItem: (key: string) => {
            delete store[key]
        }
    }
})()

Object.defineProperty(window, 'localStorage', {
    value: localStorageMock
})

describe('StorageService', () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it('should save and retrieve user profile', () => {
        const profile: UserProfile = {
            name: 'Test User',
            medications: [],
            onboardingCompleted: true,
            workSchedule: 'Standard',
            medicationStock: 30
        }

        storageService.saveUserProfile(profile)
        const retrieved = storageService.getUserProfile()
        expect(retrieved).toEqual(profile)
    })

    it('should save and retrieve BP readings', () => {
        const reading: BPReading = {
            id: '1',
            systolic: 120,
            diastolic: 80,
            pulse: 70,
            timestamp: new Date().toISOString()
        }

        storageService.addBPReading(reading)
        const readings = storageService.getBPReadings()
        expect(readings).toHaveLength(1)
        expect(readings[0]).toEqual(reading)
    })

    it('should persist Gemini analysis', () => {
        const analysis = 'Your health is excellent.'
        storageService.saveGeminiAnalysis(analysis)
        const retrieved = storageService.getGeminiAnalysis()
        expect(retrieved).toBe(analysis)
    })
})
