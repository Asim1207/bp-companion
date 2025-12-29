import { describe, it, expect, beforeEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useBPReadings } from '../use-bp-data'
import { storageService } from '@/services/storage'
import { UserProfile, MedicationLog } from '@/types'

// Mock StorageService
vi.mock('@/services/storage', () => ({
    storageService: {
        getBPReadings: vi.fn(() => []),
        getMedicationLogs: vi.fn(() => []),
        getUserProfile: vi.fn(),
        addBPReading: vi.fn(),
        addMedicationLog: vi.fn(),
        saveUserProfile: vi.fn(),
        seedReadings: vi.fn(),
    }
}))

describe('useBPReadings Hook', () => {
    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('should decrement medication stock when logging med', () => {
        // Setup initial profile with stock
        const initialProfile: UserProfile = {
            name: 'Test',
            medications: [],
            onboardingCompleted: true,
            workSchedule: 'Standard',
            medicationStock: 10 // Start with 10
        }

        // Mock return values
        vi.mocked(storageService.getUserProfile).mockReturnValue(initialProfile)

        const { result } = renderHook(() => useBPReadings())

        // Action: Log a medication
        const log: MedicationLog = {
            id: '1',
            name: 'Aspirin',
            timestamp: new Date().toISOString()
        }

        act(() => {
            result.current.addMedicationLog(log)
        })

        // Verify storageService.saveUserProfile was called with stock - 1
        expect(storageService.saveUserProfile).toHaveBeenCalledWith(expect.objectContaining({
            medicationStock: 9
        }))
    })

    it('should not decrement stock if 0', () => {
        const initialProfile: UserProfile = {
            name: 'Test',
            medications: [],
            onboardingCompleted: true,
            workSchedule: 'Standard',
            medicationStock: 0
        }

        vi.mocked(storageService.getUserProfile).mockReturnValue(initialProfile)

        const { result } = renderHook(() => useBPReadings())

        const log: MedicationLog = {
            id: '1',
            name: 'Aspirin',
            timestamp: new Date().toISOString()
        }

        act(() => {
            result.current.addMedicationLog(log)
        })

        // Should NOT save a new profile (or at least not with -1)
        // Our implementation only saves if stock > 0
        expect(storageService.saveUserProfile).not.toHaveBeenCalled()
    })
})
