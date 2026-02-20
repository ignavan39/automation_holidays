import path from 'path';
import { ScraperConfig } from './types';


export const config: ScraperConfig = {
  baseUrl: 'https://kakoysegodnyaprazdnik.ru',

  dbPath: path.join(__dirname, '..', 'data', 'holidays.db'),

  headless: true,

  timeout: 30000,

  retries: 3,

  minDelay: 2000,  
  maxDelay: 5000,
};

export const TARGET_YEAR = 2026;
export const TARGET_MONTH = 2; 

export const MONTH_NAMES: Record<number, string> = {
  1: 'yanvar',
  2: 'fevral',
  3: 'mart',
  4: 'aprel',
  5: 'may',
  6: 'iyun',
  7: 'iyul',
  8: 'avgust',
  9: 'sentyabr',
  10: 'oktyabr',
  11: 'noyabr',
  12: 'dekabr',
};

export const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36';

export const FOLK_HOLIDAY_KEYWORDS = [
  'народн',
  'народный',
  'народная',
  'народное',
  'поверь',
  'примет',
  'обряд',
  'традиц',
];

export const YEARS_PATTERNS = {
  yearsCount: /(\d+)\s*лет/i,
  referenceYear: /(?:в\s+)?(\d{4})\s*(?:году|г\.?)?|\((\d{4})\)/i,
};

export const COUNTRY_PATTERNS = [
  /в\s+([А-ЯЁA-Z][а-яёa-z]+(?:\s+[А-ЯЁA-Z][а-яёa-z]+)?)/,
  /\(([А-ЯЁA-Z][а-яёa-z]+(?:\s+[А-ЯЁA-Z][а-яёa-z]+)?)\)$/,
];
