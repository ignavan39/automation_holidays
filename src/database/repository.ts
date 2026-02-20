import { DatabaseManager } from './db';
import {
  GeneralHoliday,
  OrthodoxHoliday,
  NationalHoliday,
  NameDay,
  HistoricalEvent,
} from '../types';

export class HolidayRepository {
  private db: DatabaseManager;

  private insertGeneral: ReturnType<DatabaseManager['prepare']>;
  private insertOrthodox: ReturnType<DatabaseManager['prepare']>;
  private insertNational: ReturnType<DatabaseManager['prepare']>;
  private insertNameDay: ReturnType<DatabaseManager['prepare']>;
  private insertEvent: ReturnType<DatabaseManager['prepare']>;

  constructor(db: DatabaseManager) {
    this.db = db;

    this.insertGeneral = db.prepare(`
      INSERT OR IGNORE INTO general_holidays
      (date, name, description, years_count, reference_year, source_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    this.insertOrthodox = db.prepare(`
      INSERT OR IGNORE INTO orthodox_holidays
      (date, name, description, years_count, reference_year, source_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    this.insertNational = db.prepare(`
      INSERT OR IGNORE INTO national_holidays
      (date, name, country, description, years_count, reference_year, source_url)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    this.insertNameDay = db.prepare(`
      INSERT OR IGNORE INTO name_days
      (date, name, description, source_url)
      VALUES (?, ?, ?, ?)
    `);

    this.insertEvent = db.prepare(`
      INSERT OR IGNORE INTO events
      (date, name, description, event_year, years_ago, source_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
  }

  saveGeneralHoliday(holiday: GeneralHoliday): void {
    this.insertGeneral.run(
      holiday.date,
      holiday.name,
      holiday.description || null,
      holiday.yearsCount || null,
      holiday.referenceYear || null,
      holiday.sourceUrl
    );
  }

  saveGeneralHolidays(holidays: GeneralHoliday[]): void {
    this.db.transaction(() => {
      for (const holiday of holidays) {
        this.saveGeneralHoliday(holiday);
      }
    });
  }

  saveOrthodoxHoliday(holiday: OrthodoxHoliday): void {
    this.insertOrthodox.run(
      holiday.date,
      holiday.name,
      holiday.description || null,
      holiday.yearsCount || null,
      holiday.referenceYear || null,
      holiday.sourceUrl
    );
  }

  saveOrthodoxHolidays(holidays: OrthodoxHoliday[]): void {
    this.db.transaction(() => {
      for (const holiday of holidays) {
        this.saveOrthodoxHoliday(holiday);
      }
    });
  }

  saveNationalHoliday(holiday: NationalHoliday): void {
    this.insertNational.run(
      holiday.date,
      holiday.name,
      holiday.country,
      holiday.description || null,
      holiday.yearsCount || null,
      holiday.referenceYear || null,
      holiday.sourceUrl
    );
  }

  saveNationalHolidays(holidays: NationalHoliday[]): void {
    this.db.transaction(() => {
      for (const holiday of holidays) {
        this.saveNationalHoliday(holiday);
      }
    });
  }

  saveNameDay(nameDay: NameDay): void {
    this.insertNameDay.run(
      nameDay.date,
      nameDay.name,
      nameDay.description || null,
      nameDay.sourceUrl
    );
  }

  saveNameDays(nameDays: NameDay[]): void {
    this.db.transaction(() => {
      for (const nameDay of nameDays) {
        this.saveNameDay(nameDay);
      }
    });
  }

  saveEvent(event: HistoricalEvent): void {
    this.insertEvent.run(
      event.date,
      event.name,
      event.description || null,
      event.eventYear || null,
      event.yearsAgo || null,
      event.sourceUrl
    );
  }

  saveEvents(events: HistoricalEvent[]): void {
    this.db.transaction(() => {
      for (const event of events) {
        this.saveEvent(event);
      }
    });
  }

  saveDayData(
    generalHolidays: GeneralHoliday[],
    orthodoxHolidays: OrthodoxHoliday[],
    nationalHolidays: NationalHoliday[],
    nameDays: NameDay[],
    events: HistoricalEvent[]
  ): void {
    this.db.transaction(() => {
      for (const h of generalHolidays) this.saveGeneralHoliday(h);
      for (const h of orthodoxHolidays) this.saveOrthodoxHoliday(h);
      for (const h of nationalHolidays) this.saveNationalHoliday(h);
      for (const n of nameDays) this.saveNameDay(n);
      for (const e of events) this.saveEvent(e);
    });
  }

  getGeneralHolidaysByDate(date: string): GeneralHoliday[] {
    const stmt = this.db.prepare('SELECT * FROM general_holidays WHERE date = ?');
    return stmt.all(date) as GeneralHoliday[];
  }

  getNationalHolidaysByCountry(country: string): NationalHoliday[] {
    const stmt = this.db.prepare('SELECT * FROM national_holidays WHERE country = ?');
    return stmt.all(country) as NationalHoliday[];
  }

  getNameDaysByName(name: string): NameDay[] {
    const stmt = this.db.prepare('SELECT * FROM name_days WHERE name LIKE ?');
    return stmt.all(`%${name}%`) as NameDay[];
  }
}
