import { config } from '../config';
import { ScraperStats, DayData } from '../types';
import { DatabaseManager } from '../database/db';
import { HolidayRepository } from '../database/repository';
import { BrowserManager } from '../browser/browser';
import { DateIterator, DateInfo } from './dateIterator';
import { PageParser } from '../parser/pageParser';
import { Logger } from './logger';


export class HolidayScraper {
  private db: DatabaseManager;
  private repository: HolidayRepository;
  private browser: BrowserManager;
  private dateIterator: DateIterator;
  private parser: PageParser;
  private logger: Logger;
  private stats: ScraperStats;

  constructor() {
    this.logger = new Logger();
    this.db = DatabaseManager.getInstance(config.dbPath);
    this.repository = new HolidayRepository(this.db);
    this.browser = BrowserManager.getInstance(config);
    this.dateIterator = new DateIterator();
    this.parser = new PageParser(this.logger);

    this.stats = {
      totalDays: this.dateIterator.totalDays,
      processedDays: 0,
      failedDays: [],
      totalGeneral: 0,
      totalOrthodox: 0,
      totalNational: 0,
      totalNameDays: 0,
      totalEvents: 0,
      startTime: new Date(),
    };
  }


  async run(): Promise<ScraperStats> {
    this.logger.header();
    this.logger.info(`Целевой период: ${this.dateIterator.getInfo()}`);
    this.logger.info(`База данных: ${config.dbPath}`);
    this.logger.info(`Headless режим: ${config.headless ? 'Да' : 'Нет'}`);
    this.logger.info('Инициализация браузера...');

    try {
      await this.browser.init();
      this.logger.success('Браузер запущен');

      for (const dateInfo of this.dateIterator) {
        await this.processDay(dateInfo);
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error(`Критическая ошибка: ${errorMessage}`);
      throw error;

    } finally {
      await this.cleanup();
    }

    this.stats.endTime = new Date();
    const duration = this.stats.endTime.getTime() - this.stats.startTime.getTime();

    this.logger.finalStats({
      totalDays: this.stats.totalDays,
      processedDays: this.stats.processedDays,
      failedDays: this.stats.failedDays,
      totalRecords: this.db.getStats(),
      duration,
    });

    return this.stats;
  }


  private async processDay(dateInfo: DateInfo): Promise<void> {
    this.logger.progress(dateInfo.day, this.stats.totalDays, dateInfo.date);

    try {
      this.logger.info(`Загрузка: ${dateInfo.url}`);
      await this.browser.navigateTo(dateInfo.url);

      const page = this.browser.getPage();
      const dayData = await this.parser.parse(page, dateInfo.date, dateInfo.url);

      if (!this.parser.validateData(dayData)) {
        this.logger.warning(`Пустые данные для ${dateInfo.date}`);
      }

      this.saveData(dayData);

      this.updateStats(dayData);
      this.stats.processedDays++;

      this.logger.dayStats(dateInfo.date, this.parser.getStats(dayData));

      await this.browser.delay();

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      this.logger.error(`Ошибка для ${dateInfo.date}: ${errorMessage}`);
      this.stats.failedDays.push(dateInfo.date);
    }
  }

  private saveData(data: DayData): void {
    this.repository.saveDayData(
      data.generalHolidays,
      data.orthodoxHolidays,
      data.nationalHolidays,
      data.nameDays,
      data.events
    );
  }

  private updateStats(data: DayData): void {
    this.stats.totalGeneral += data.generalHolidays.length;
    this.stats.totalOrthodox += data.orthodoxHolidays.length;
    this.stats.totalNational += data.nationalHolidays.length;
    this.stats.totalNameDays += data.nameDays.length;
    this.stats.totalEvents += data.events.length;
  }


  private async cleanup(): Promise<void> {
    this.logger.info('Завершение работы...');

    await this.browser.close();
    this.logger.debug('Браузер закрыт');

    this.db.close();
    this.logger.debug('БД закрыта');
  }
}
