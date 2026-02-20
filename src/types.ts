
export interface BaseHoliday {
	date: string;
	name: string;
	description?: string;
	yearsCount?: number;
	referenceYear?: number;
	sourceUrl: string;
}

export interface GeneralHoliday extends BaseHoliday { }

export interface OrthodoxHoliday extends BaseHoliday { }

export interface NationalHoliday extends BaseHoliday {
	country: string;
}

export interface NameDay {
	date: string;
	name: string;
	description?: string;
	sourceUrl: string;
}

export interface HistoricalEvent {
	date: string;
	name: string;
	description?: string;
	eventYear?: number;
	yearsAgo?: number;
	sourceUrl: string;
}

export interface DayData {
	date: string;
	generalHolidays: GeneralHoliday[];
	orthodoxHolidays: OrthodoxHoliday[];
	nationalHolidays: NationalHoliday[];
	nameDays: NameDay[];
	events: HistoricalEvent[];
}

export interface ScraperConfig {
	baseUrl: string;
	dbPath: string;
	headless: boolean;
	timeout: number;
	retries: number;
	minDelay: number;
	maxDelay: number;
}

export interface ScraperStats {
	totalDays: number;
	processedDays: number;
	failedDays: string[];
	totalGeneral: number;
	totalOrthodox: number;
	totalNational: number;
	totalNameDays: number;
	totalEvents: number;
	startTime: Date;
	endTime?: Date;
}

export type LogLevel = 'info' | 'success' | 'warning' | 'error' | 'debug';

export interface LogMessage {
	level: LogLevel;
	message: string;
	timestamp: Date;
	data?: unknown;
}


export type ArrayElement<ArrayType extends readonly unknown[]> = 
  ArrayType extends readonly (infer ElementType)[] 
    ? ElementType 
    : never;