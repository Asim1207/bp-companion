export type SodiumTier = 'Low' | 'Medium' | 'High';

export interface Medication {
    id: string;
    name: string;
    dosage: string;
    frequency: string; // e.g., "Daily", "Twice Daily"
    inventoryCount: number;
    restockThreshold: number;
}

export interface UserProfile {
    name: string;
    medications: Medication[];
    workSchedule: 'Standard' | 'Shift';
    emergencyContact?: {
        name: string;
        phone: string;
    };
    onboardingCompleted: boolean;
    medicationStock?: number; // Total pills remaining
    dailyPills?: number; // Pills taken per day
}

export interface BPReading {
    id: string;
    systolic: number;
    diastolic: number;
    pulse: number;
    timestamp: string; // ISO string
    notes?: string;
    context?: 'Morning' | 'Evening' | 'Random';
}

export interface DailyLog {
    date: string; // YYYY-MM-DD
    sodiumTier?: SodiumTier;
    sleepHours?: number;
    stressLevel?: number; // 1-5
    medicationsTaken: string[]; // List of Medication IDs
}

export interface MedicationLog {
    id: string;
    name: string;
    dosage?: string;
    timestamp: string;
}
