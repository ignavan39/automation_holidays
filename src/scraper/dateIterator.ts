import { config, TARGET_YEAR, TARGET_MONTH, MONTH_NAMES } from '../config';

export interface DateInfo {
  date: string;
  url: string;
  day: number;
}

export class DateIterator {
  private year: number;
  private month: number;
  private baseUrl: string;

  constructor(year = TARGET_YEAR, month = TARGET_MONTH) {
    this.year = year;
    this.month = month;
    this.baseUrl = config.baseUrl;
  }

  getDaysInMonth(): number {
    return new Date(this.year, this.month, 0).getDate();
  }

  getMonthName(): string {
    return MONTH_NAMES[this.month] || 'mart';
  }

  getUrl(day: number): string {
    const monthName = this.getMonthName();
    return `${this.baseUrl}/baza/${monthName}/${day}`;
  }


  getDateString(day: number): string {
    const monthStr = String(this.month).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    return `${this.year}-${monthStr}-${dayStr}`;
  }

  *[Symbol.iterator](): Generator<DateInfo> {
    const daysInMonth = this.getDaysInMonth();

    for (let day = 1; day <= daysInMonth; day++) {
      yield {
        date: this.getDateString(day),
        url: this.getUrl(day),
        day,
      };
    }
  }

  toArray(): DateInfo[] {
    return [...this];
  }

  get totalDays(): number {
    return this.getDaysInMonth();
  }

  getInfo(): string {
    const monthNames: Record<number, string> = {
      1: 'Январь',
      2: 'Февраль',
      3: 'Март',
      4: 'Апрель',
      5: 'Май',
      6: 'Июнь',
      7: 'Июль',
      8: 'Август',
      9: 'Сентябрь',
      10: 'Октябрь',
      11: 'Ноябрь',
      12: 'Декабрь',
    };
    return `${monthNames[this.month]} ${this.year} (${this.totalDays} дней)`;
  }
}
