import { LogLevel, LogMessage } from '../types';

export class Logger {
  private startTime: Date;

  constructor() {
    this.startTime = new Date();
  }

  private formatTime(): string {
    const now = new Date();
    return now.toLocaleTimeString('ru-RU');
  }

  private getPrefix(level: LogLevel): string {
    const prefixes: Record<LogLevel, string> = {
      info: '\x1b[36m[INFO]\x1b[0m',      // Cyan
      success: '\x1b[32m[OK]\x1b[0m',       // Green
      warning: '\x1b[33m[WARN]\x1b[0m',     // Yellow
      error: '\x1b[31m[ERROR]\x1b[0m',      // Red
      debug: '\x1b[90m[DEBUG]\x1b[0m',      // Gray
    };
    return prefixes[level];
  }

  private log(level: LogLevel, message: string, data?: unknown): void {
    const time = this.formatTime();
    const prefix = this.getPrefix(level);
    const output = `${time} ${prefix} ${message}`;

    if (level === 'error') {
      console.error(output);
    } else {
      console.log(output);
    }

    if (data) {
      console.log(data);
    }
  }

  info(message: string, data?: unknown): void {
    this.log('info', message, data);
  }

  success(message: string, data?: unknown): void {
    this.log('success', message, data);
  }

  warning(message: string, data?: unknown): void {
    this.log('warning', message, data);
  }

  error(message: string, data?: unknown): void {
    this.log('error', message, data);
  }

  debug(message: string, data?: unknown): void {
    this.log('debug', message, data);
  }

 
  progress(current: number, total: number, date: string): void {
    const percent = Math.round((current / total) * 100);
    const bar = this.createProgressBar(percent);
    console.log(`\n${bar} ${current}/${total} (${percent}%) - ${date}`);
  }

  
  private createProgressBar(percent: number): string {
    const width = 30;
    const filled = Math.round((width * percent) / 100);
    const empty = width - filled;
    return `[\x1b[32m${'█'.repeat(filled)}\x1b[0m${'░'.repeat(empty)}]`;
  }

 
  dayStats(date: string, stats: Record<string, number>): void {
    const items = [
      `Общие: ${stats.general || 0}`,
      `Православные: ${stats.orthodox || 0}`,
      `Национальные: ${stats.national || 0}`,
      `Именины: ${stats.nameDays || 0}`,
      `События: ${stats.events || 0}`,
    ];
    this.success(`${date}: ${items.join(' | ')} | Всего: ${stats.total || 0}`);
  }

  
  finalStats(stats: {
    totalDays: number;
    processedDays: number;
    failedDays: string[];
    totalRecords: Record<string, number>;
    duration: number;
  }): void {
    console.log('\n' + '='.repeat(60));
    console.log('\x1b[36m                   ИТОГОВАЯ СТАТИСТИКА\x1b[0m');
    console.log('='.repeat(60));

    console.log(`\n📅 Дней обработано: ${stats.processedDays}/${stats.totalDays}`);

    if (stats.failedDays.length > 0) {
      console.log(`\x1b[31m❌ Неудачных дней: ${stats.failedDays.length}\x1b[0m`);
      console.log(`   ${stats.failedDays.join(', ')}`);
    }

    console.log('\n📊 Записей в базе данных:');
    console.log(`   Общие праздники:      ${stats.totalRecords.general_holidays || 0}`);
    console.log(`   Православные:         ${stats.totalRecords.orthodox_holidays || 0}`);
    console.log(`   Национальные:         ${stats.totalRecords.national_holidays || 0}`);
    console.log(`   Именины:              ${stats.totalRecords.name_days || 0}`);
    console.log(`   События:              ${stats.totalRecords.events || 0}`);

    const total = Object.values(stats.totalRecords).reduce((a, b) => a + b, 0);
    console.log(`   \x1b[32m─────────────────────────\x1b[0m`);
    console.log(`   \x1b[32mВСЕГО:                   ${total}\x1b[0m`);

    const minutes = Math.floor(stats.duration / 60000);
    const seconds = Math.floor((stats.duration % 60000) / 1000);
    console.log(`\n⏱️  Время выполнения: ${minutes} мин ${seconds} сек`);

    console.log('='.repeat(60) + '\n');
  }

  header(): void {
    console.log('\n' + '='.repeat(60));
    console.log('\x1b[36m       ПАРСЕР ПРАЗДНИКОВ И СОБЫТИЙ\x1b[0m');
    console.log('\x1b[90m       kakoysegodnyaprazdnik.ru - Март 2026\x1b[0m');
    console.log('='.repeat(60) + '\n');
  }
}
