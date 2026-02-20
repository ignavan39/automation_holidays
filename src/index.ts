import { HolidayScraper } from './scraper/scraper';

async function main(): Promise<void> {
  console.log('');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                  ЗАПУСК ПАРСЕРА ПРАЗДНИКОВ                 ║');
  console.log('║           kakoysegodnyaprazdnik.ru - Март 2026             ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log('');

  try {
    const scraper = new HolidayScraper();
    const stats = await scraper.run();

    if (stats.failedDays.length === 0) {
      console.log('\n✅ Парсинг успешно завершён!');
      process.exit(0);
    } else {
      console.log(`\n⚠️  Парсинг завершён с ${stats.failedDays.length} ошибками`);
      process.exit(1);
    }

  } catch (error) {
    console.error('\n❌ Критическая ошибка при выполнении:');
    console.error(error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('\n\n🛑 Получен сигнал прерывания (Ctrl+C)');
  console.log('   Завершение работы...');
  process.exit(0);
});

main();
