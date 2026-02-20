import { YEARS_PATTERNS, COUNTRY_PATTERNS, FOLK_HOLIDAY_KEYWORDS } from '../config';


export interface YearsInfo {
	yearsCount?: number;
	referenceYear?: number;
}

export function extractYearsInfo(text: string): YearsInfo {
	const result: YearsInfo = {};

	const yearsMatch = text.match(YEARS_PATTERNS.yearsCount);
	if (yearsMatch) {
		result.yearsCount = parseInt(yearsMatch[1], 10);
	}

	const yearMatch = text.match(YEARS_PATTERNS.referenceYear);
	if (yearMatch) {
		result.referenceYear = parseInt(yearMatch[1] || yearMatch[2], 10);
	}

	return result;
}

export function extractCountry(text: string): string | undefined {
	for (const pattern of COUNTRY_PATTERNS) {
		const match = text.match(pattern);
		if (match && match[1]) {
			return match[1].trim();
		}
	}
	return undefined;
}

export function isFolkHoliday(text: string): boolean {
	const lowerText = text.toLowerCase();
	return FOLK_HOLIDAY_KEYWORDS.some(keyword => lowerText.includes(keyword));
}

export function cleanText(text: string): string {
	return text
		.replace(/\s+/g, ' ')
		.replace(/^\s+|\s+$/g, '')
		.replace(/\n/g, ' ')
		.trim();
}


export function extractEventYear(text: string): number | undefined {
	const startYearMatch = text.match(/^(\d{4})\s*[—–-]/);
	if (startYearMatch) {
		return parseInt(startYearMatch[1], 10);
	}

	const yearMatch = text.match(/[вВ]\s+(\d{4})\s*(?:году|г\.?)/);
	if (yearMatch) {
		return parseInt(yearMatch[1], 10);
	}

	const bracketYearMatch = text.match(/\((\d{4})\)/);
	if (bracketYearMatch) {
		return parseInt(bracketYearMatch[1], 10);
	}

	return undefined;
}


export function calculateYearsAgo(eventYear: number, referenceYear = 2026): number {
	return referenceYear - eventYear;
}


export function extractNames(text: string): string[] {
	let cleanedText = text.replace(/^(?:Именины|День ангела|Именинники?)[\s:]+/i, '');

	const names = cleanedText
		.split(/[,;]|\sи\s/)
		.map(name => cleanText(name))
		.filter(name => name.length > 0 && name.length < 50); // Фильтруем слишком длинные строки

	return names;
}

export function isNameDay(text: string): boolean {
	const lowerText = text.toLowerCase();
	const namePatterns = [
		/именин/,
		/день ангела/,
		/именинник/,
		/(?:агафь|антон|феодоси|василис|михаил|александр)/,
	];
	return namePatterns.some(pattern => pattern.test(lowerText));
}


export function normalizeName(name: string): string {
	return name
		.replace(/\s*[-—–]\s*\d+\s*лет.*$/i, '')  // "— 225 лет в 2026"
		.replace(/\s*\(\d{4}\)$/i, '')              // "(2026)"
		.replace(/\s*,\s*\d+\s*лет.*$/i, '')       // ", 225 лет"
		.trim();
}
