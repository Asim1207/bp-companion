import { BPReading, DailyLog, UserProfile, Medication, MedicationLog } from '@/types';

const STORAGE_KEYS = {
    PROFILE: 'bp_companion_profile',
    READINGS: 'bp_companion_readings',
    LOGS: 'bp_companion_logs',
    MED_LOGS: 'bp_companion_med_logs',
    GEMINI_ANALYSIS: 'bp_companion_gemini_analysis',
};

class StorageService {
    // ... existing getItem/setItem ...
    private getItem<T>(key: string): T | null {
        if (typeof window === 'undefined') return null;
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    }

    private setItem<T>(key: string, value: T): void {
        if (typeof window === 'undefined') return;
        localStorage.setItem(key, JSON.stringify(value));
    }

    // ... existing methods ...
    getUserProfile(): UserProfile | null {
        return this.getItem<UserProfile>(STORAGE_KEYS.PROFILE);
    }

    saveUserProfile(profile: UserProfile): void {
        this.setItem(STORAGE_KEYS.PROFILE, profile);
    }

    getBPReadings(): BPReading[] {
        return this.getItem<BPReading[]>(STORAGE_KEYS.READINGS) || [];
    }

    addBPReading(reading: BPReading): void {
        const readings = this.getBPReadings();
        readings.unshift(reading); // Add to start
        this.setItem(STORAGE_KEYS.READINGS, readings);
    }

    getDailyLogs(): Record<string, DailyLog> {
        return this.getItem<Record<string, DailyLog>>(STORAGE_KEYS.LOGS) || {};
    }

    saveDailyLog(date: string, log: DailyLog): void {
        const logs = this.getDailyLogs();
        logs[date] = log;
        this.setItem(STORAGE_KEYS.LOGS, logs);
    }

    seedReadings(readings: BPReading[]): void {
        this.setItem(STORAGE_KEYS.READINGS, readings);
    }

    // Medication Logs
    getMedicationLogs(): MedicationLog[] {
        return this.getItem<MedicationLog[]>(STORAGE_KEYS.MED_LOGS) || [];
    }

    addMedicationLog(log: MedicationLog): void {
        const logs = this.getMedicationLogs();
        logs.unshift(log);
        this.setItem(STORAGE_KEYS.MED_LOGS, logs);
    }

    // Gemini Analysis
    getGeminiAnalysis(): string | null {
        return this.getItem<string>(STORAGE_KEYS.GEMINI_ANALYSIS);
    }

    saveGeminiAnalysis(analysis: string): void {
        this.setItem(STORAGE_KEYS.GEMINI_ANALYSIS, analysis);
    }
}

export const storageService = new StorageService();
