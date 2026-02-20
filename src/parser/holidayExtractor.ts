import { Page } from 'playwright';
import {
	GeneralHoliday,
	OrthodoxHoliday,
	NationalHoliday,
	NameDay,
	HistoricalEvent,
} from '../types';
import {
	extractYearsInfo,
	extractCountry,
	isFolkHoliday,
	cleanText,
	extractEventYear,
	calculateYearsAgo,
	extractNames,
	normalizeName,
} from './normalizer';

export interface ExtractedData {
	general: GeneralHoliday[];
	orthodox: OrthodoxHoliday[];
	national: NationalHoliday[];
	nameDays: NameDay[];
	events: HistoricalEvent[];
}

const SELECTORS = {
	mainContainer: '.main-content, .content, article, main',
	holidayBlocks: '.listing_wr, .prazdnik-block, .block, section',
	blockTitle: 'h2, h3, .block-title, .section-title',
	holidayItems: 'li, .holiday-item, .prazdnik, p',
	holidayLinks: 'a',
	eventsBlock: '.events-block, .sobytiya, .history',
	eventItems: 'li, .event-item, p',
};

const CATEGORY_KEYWORDS = {
	orthodox: ['православн', 'церковн', 'религиозн', 'христианск'],
	national: ['национальн', 'страны', 'государственн', 'в стран'],
	nameDays: ['именин', 'день ангела', 'именинник'],
	events: ['событи', 'истори', 'в этот день', 'памятн'],
};

function detectBlockCategory(title: string): 'orthodox' | 'national' | 'nameDays' | 'events' | 'general' {
	const lowerTitle = title.toLowerCase();

	for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
		if (keywords.some(kw => lowerTitle.includes(kw))) {
			return category as 'orthodox' | 'national' | 'nameDays' | 'events';
		}
	}

	return 'general';
}

export async function extractHolidaysFromPage(
	page: Page,
	date: string,
	sourceUrl: string
): Promise<ExtractedData> {
	const result: ExtractedData = {
		general: [],
		orthodox: [],
		national: [],
		nameDays: [],
		events: [],
	};

	const rawData = await page.evaluate((selectors) => {
		const data: {
			blocks: Array<{
				title: string;
				items: string[];
			}>;
		} = { blocks: [] };

		const blocks = document.querySelectorAll(selectors.holidayBlocks);

		blocks.forEach(block => {
			const titleEl = block.querySelector(selectors.blockTitle);
			const title = titleEl?.textContent?.trim() || 'Общие';

			const items: string[] = [];
			const itemEls = block.querySelectorAll(selectors.holidayItems);

			itemEls.forEach(item => {
				const text = item.textContent?.trim();
				if (text && text.length > 2 && text.length < 500) {
					items.push(text);
				}
			});

			if (items.length > 0) {
				data.blocks.push({ title, items });
			}
		});

		if (data.blocks.length === 0) {
			const allLists = document.querySelectorAll('ul, ol');
			allLists.forEach(list => {
				const items: string[] = [];
				list.querySelectorAll('li').forEach(li => {
					const text = li.textContent?.trim();
					if (text && text.length > 2 && text.length < 500) {
						items.push(text);
					}
				});
				if (items.length > 0) {
					data.blocks.push({ title: 'Общие', items });
				}
			});
		}

		return data;
	}, SELECTORS);

	for (const block of rawData.blocks) {
		const category = detectBlockCategory(block.title);

		for (const itemText of block.items) {
			const cleanedText = cleanText(itemText);
			if (!cleanedText) continue;

			switch (category) {
				case 'orthodox':
					result.orthodox.push(createOrthodoxHoliday(cleanedText, date, sourceUrl));
					break;

				case 'national':
					const national = createNationalHoliday(cleanedText, date, sourceUrl);
					if (national) {
						result.national.push(national);
					} else {
						result.general.push(createGeneralHoliday(cleanedText, date, sourceUrl));
					}
					break;

				case 'nameDays':
					if (!isFolkHoliday(cleanedText)) {
						const names = extractNames(cleanedText);
						for (const name of names) {
							result.nameDays.push(createNameDay(name, date, sourceUrl));
						}
					}
					break;

				case 'events':
					result.events.push(createEvent(cleanedText, date, sourceUrl));
					break;

				default:
					const country = extractCountry(cleanedText);
					if (country) {
						result.national.push({
							...createGeneralHoliday(cleanedText, date, sourceUrl),
							country,
						});
					} else {
						result.general.push(createGeneralHoliday(cleanedText, date, sourceUrl));
					}
			}
		}
	}

	return result;
}

function createGeneralHoliday(text: string, date: string, sourceUrl: string): GeneralHoliday {
	const yearsInfo = extractYearsInfo(text);
	return {
		date,
		name: normalizeName(text),
		description: text !== normalizeName(text) ? text : undefined,
		yearsCount: yearsInfo.yearsCount,
		referenceYear: yearsInfo.referenceYear,
		sourceUrl,
	};
}

function createOrthodoxHoliday(text: string, date: string, sourceUrl: string): OrthodoxHoliday {
	const yearsInfo = extractYearsInfo(text);
	return {
		date,
		name: normalizeName(text),
		description: text !== normalizeName(text) ? text : undefined,
		yearsCount: yearsInfo.yearsCount,
		referenceYear: yearsInfo.referenceYear,
		sourceUrl,
	};
}

function createNationalHoliday(text: string, date: string, sourceUrl: string): NationalHoliday | null {
	const country = extractCountry(text);
	if (!country) return null;

	const yearsInfo = extractYearsInfo(text);
	return {
		date,
		name: normalizeName(text),
		country,
		description: text !== normalizeName(text) ? text : undefined,
		yearsCount: yearsInfo.yearsCount,
		referenceYear: yearsInfo.referenceYear,
		sourceUrl,
	};
}

function createNameDay(name: string, date: string, sourceUrl: string): NameDay {
	return {
		date,
		name: cleanText(name),
		sourceUrl,
	};
}

function createEvent(text: string, date: string, sourceUrl: string): HistoricalEvent {
	const eventYear = extractEventYear(text);
	const yearsAgo = eventYear ? calculateYearsAgo(eventYear) : undefined;

	return {
		date,
		name: normalizeName(text),
		description: text !== normalizeName(text) ? text : undefined,
		eventYear,
		yearsAgo,
		sourceUrl,
	};
}
