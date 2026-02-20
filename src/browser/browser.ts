import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { ScraperConfig } from '../types';
import { USER_AGENT } from '../config';
import {
  BROWSER_ARGS,
  applyStealthScripts,
  getContextOptions,
  safeNavigate,
  randomDelay,
} from './antibot';


export class BrowserManager {
  private static instance: BrowserManager | null = null;
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;
  private page: Page | null = null;
  private config: ScraperConfig;

  private constructor(config: ScraperConfig) {
    this.config = config;
  }

  static getInstance(config: ScraperConfig): BrowserManager {
    if (!BrowserManager.instance) {
      BrowserManager.instance = new BrowserManager(config);
    }
    return BrowserManager.instance;
  }

  async init(): Promise<void> {
    if (this.browser) return;

    this.browser = await chromium.launch({
      headless: this.config.headless,
      args: BROWSER_ARGS,
    });

    this.context = await this.browser.newContext(getContextOptions(USER_AGENT));

    this.page = await this.context.newPage();
    await applyStealthScripts(this.page);
  }

  getPage(): Page {
    if (!this.page) {
      throw new Error('Браузер не инициализирован. Вызовите init() сначала.');
    }
    return this.page;
  }

  async navigateTo(url: string): Promise<void> {
    const page = this.getPage();

    await safeNavigate(page, url, {
      timeout: this.config.timeout,
      retries: this.config.retries,
      minDelay: this.config.minDelay,
      maxDelay: this.config.maxDelay,
    });
  }

  async getContent(): Promise<string> {
    const page = this.getPage();
    return page.content();
  }

  
  async delay(): Promise<void> {
    await randomDelay(this.config.minDelay, this.config.maxDelay);
  }

  async screenshot(path: string): Promise<void> {
    const page = this.getPage();
    await page.screenshot({ path, fullPage: true });
  }

  async close(): Promise<void> {
    if (this.page) {
      await this.page.close().catch(() => {});
      this.page = null;
    }

    if (this.context) {
      await this.context.close().catch(() => {});
      this.context = null;
    }

    if (this.browser) {
      await this.browser.close().catch(() => {});
      this.browser = null;
    }

    BrowserManager.instance = null;
  }

  isInitialized(): boolean {
    return this.browser !== null && this.page !== null;
  }
}
