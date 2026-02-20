import { Page } from 'playwright';
import { DayData } from '../types';
import { extractHolidaysFromPage, ExtractedData } from './holidayExtractor';
import { Logger } from '../scraper/logger';

export class PageParser {
  private logger: Logger;

  constructor(logger: Logger) {
    this.logger = logger;
  }

  async parse(page: Page, date: string, sourceUrl: string): Promise<DayData> {
    this.logger.debug(`Парсинг страницы: ${sourceUrl}`);

    await this.waitForContent(page);

    const extracted = await extractHolidaysFromPage(page, date, sourceUrl);

    const dayData: DayData = {
      date,
      generalHolidays: extracted.general,
      orthodoxHolidays: extracted.orthodox,
      nationalHolidays: extracted.national,
      nameDays: extracted.nameDays,
      events: extracted.events,
    };

    this.logParseResults(dayData);

    return dayData;
  }

  private async waitForContent(page: Page): Promise<void> {
    try {
      await page.waitForSelector('body', { timeout: 10000 });

      await page.waitForTimeout(1000);

    } catch (error) {
      this.logger.warning('Таймаут ожидания контента, продолжаем парсинг...');
    }
  }

  private logParseResults(data: DayData): void {
    const stats = [
      `Общие: ${data.generalHolidays.length}`,
      `Православные: ${data.orthodoxHolidays.length}`,
      `Национальные: ${data.nationalHolidays.length}`,
      `Именины: ${data.nameDays.length}`,
      `События: ${data.events.length}`,
    ];

    this.logger.debug(`  Найдено: ${stats.join(', ')}`);
  }


  validateData(data: DayData): boolean {
    const totalItems =
      data.generalHolidays.length +
      data.orthodoxHolidays.length +
      data.nationalHolidays.length +
      data.nameDays.length +
      data.events.length;

    if (totalItems === 0) {
      this.logger.warning(`Для даты ${data.date} не найдено ни одного праздника/события`);
      return false;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) {
      this.logger.error(`Некорректный формат даты: ${data.date}`);
      return false;
    }

    return true;
  }

  getStats(data: DayData): Record<string, number> {
    return {
      general: data.generalHolidays.length,
      orthodox: data.orthodoxHolidays.length,
      national: data.nationalHolidays.length,
      nameDays: data.nameDays.length,
      events: data.events.length,
      total:
        data.generalHolidays.length +
        data.orthodoxHolidays.length +
        data.nationalHolidays.length +
        data.nameDays.length +
        data.events.length,
    };
  }
}
