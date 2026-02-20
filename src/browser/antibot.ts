import { Page, BrowserContext } from 'playwright';
import { ArrayElement } from '../types';


export const BROWSER_ARGS: string[] = [
  '--no-sandbox',
  '--disable-setuid-sandbox',
  '--disable-dev-shm-usage',

  '--disable-blink-features=AutomationControlled',
  '--disable-infobars',

  '--window-size=1366,768',
  '--lang=ru-RU,ru,en-US,en',

  '--disable-features=IsolateOrigins,site-per-process',

  '--disable-gpu',
  '--disable-accelerated-2d-canvas',

  '--ignore-certificate-errors',
];


export async function applyStealthScripts(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => undefined,
    });

    Object.defineProperty(navigator, 'plugins', {
      get: () => {
        const plugins = [
          { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer' },
          { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai' },
          { name: 'Native Client', filename: 'internal-nacl-plugin' },
        ];
        return plugins;
      },
    });

    Object.defineProperty(navigator, 'languages', {
      get: () => ['ru-RU', 'ru', 'en-US', 'en'],
    });

    (window as unknown as Record<string, unknown>).chrome = {
      runtime: {},
      app: { isInstalled: false },
    };

    const originalQuery = navigator.permissions.query;
    navigator.permissions.query = (parameters: PermissionDescriptor): Promise<PermissionStatus> => {
      if (parameters.name === 'notifications') {
        return Promise.resolve({ state: 'denied' } as PermissionStatus);
      }
      return originalQuery.call(navigator.permissions, parameters);
    };
  });
}


export async function randomDelay(min: number, max: number): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  await new Promise(resolve => setTimeout(resolve, delay));
}

export async function simulateHumanBehavior(page: Page): Promise<void> {
  const x = Math.random() * 800 + 100;
  const y = Math.random() * 500 + 100;
  await page.mouse.move(x, y, { steps: 5 });

  await page.mouse.wheel(0, Math.random() * 300 + 100);

  await randomDelay(200, 500);
}

export async function checkForBlock(page: Page): Promise<boolean> {
  const content = await page.content();
  const blockIndicators = [
    'Just a moment',
    'Checking your browser',
    'cf-browser-verification',
    'Access denied',
    '403 Forbidden',
    'DDoS protection',
    'Please enable JavaScript',
  ];
  return blockIndicators.some(indicator => content.includes(indicator));
}

export async function waitForCloudflare(page: Page, timeout = 30000): Promise<void> {
  const deadline = Date.now() + timeout;

  while (Date.now() < deadline) {
    const isBlocked = await checkForBlock(page);
    if (!isBlocked) return;

    await page.waitForTimeout(1000);
  }

  throw new Error('Cloudflare challenge timeout - не удалось пройти проверку');
}

export async function safeNavigate(
  page: Page,
  url: string,
  options: {
    timeout?: number;
    retries?: number;
    minDelay?: number;
    maxDelay?: number;
  } = {}
): Promise<void> {
  const {
    timeout = 30000,
    retries = 3,
    minDelay = 1000,
    maxDelay = 3000,
  } = options;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await randomDelay(minDelay, maxDelay);

      await page.goto(url, {
        waitUntil: 'domcontentloaded',
        timeout,
      });

      if (await checkForBlock(page)) {
        await waitForCloudflare(page, timeout);
      }

      await simulateHumanBehavior(page);

      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
      });

      return;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error(`[Attempt ${attempt}/${retries}] Ошибка навигации: ${errorMessage}`);

      if (attempt === retries) {
        throw new Error(`Не удалось загрузить ${url} после ${retries} попыток: ${errorMessage}`);
      }

      const backoffDelay = Math.min(2000 * Math.pow(2, attempt - 1), 10000);
      await randomDelay(backoffDelay, backoffDelay * 1.5);
    }
  }
}

export function getContextOptions(userAgent: string):  {
  userAgent: string;
  viewport: { width: number; height: number };
  locale: string;
  timezoneId: string;
  permissions: string[];
} {
  return {
    userAgent,
    viewport: { width: 1366, height: 768 },
    locale: 'ru-RU',
    timezoneId: 'Europe/Moscow',
    permissions: ['geolocation'],
  };
}
