import { test, expect } from '@playwright/test';

test.setTimeout(120_000);

async function prepareAndFerment(page) {
  await page.getByRole('button', { name: 'ПРОМЫТЬ ВИНОГРАД' }).click();
  await expect(page.getByRole('button', { name: 'ПРОМЫТО ✓' })).toBeVisible({ timeout: 5_000 });
  await page.getByRole('button', { name: 'ЗАПУСТИТЬ ДРОБИЛКУ' }).click();
  await page.getByRole('button', { name: 'ВНЕСТИ КУЛЬТУРНЫЕ ДРОЖЖИ' }).click();
  await page.getByRole('button', { name: /ПЕРЕЙТИ К БРОЖЕНИЮ/ }).click();

  await page.getByRole('button', { name: 'СТАРТ ФЕРМЕНТАЦИИ' }).click();
  await expect(page.getByRole('button', { name: 'БРОЖЕНИЕ ЗАВЕРШЕНО' })).toBeVisible({ timeout: 45_000 });
  await page.getByRole('button', { name: /К ОЧИСТКЕ И ФИЛЬТРАЦИИ/ }).click();

  await page.getByRole('button', { name: 'ОТЖАТЬ МЕЗГУ' }).click();
  await expect(page.getByRole('button', { name: 'ОТЖАТО ✓' })).toBeVisible({ timeout: 10_000 });
  await page.getByRole('button', { name: 'ЗАПУСТИТЬ ФИЛЬТР-ПРЕСС' }).click();
  await page.getByRole('button', { name: /К СЛЕДУЮЩЕМУ ЭТАПУ/ }).waitFor({ state: 'visible', timeout: 8_000 });
  await page.getByRole('button', { name: /К СЛЕДУЮЩЕМУ ЭТАПУ/ }).click();
}

async function sealBottles(page) {
  await page.getByRole('button', { name: 'ЗАПУСТИТЬ ЛИНИЮ РОЗЛИВА' }).click();
  const sealSwitch = page.getByRole('button', { name: 'Переключить герметичность' });
  await sealSwitch.click();
  await expect(sealSwitch).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /ИТОГИ/ }).click();
}

test('тихое вино проходит полный цикл и получает итоговый аудит', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Тихое вино/ }).click();
  await prepareAndFerment(page);

  await page.locator('input[type="range"]').last().press('End');
  await page.getByRole('button', { name: /К РОЗЛИВУ/ }).click();
  await sealBottles(page);

  await expect(page.getByRole('heading', { name: 'Технологический аудит' })).toBeVisible();
  await expect(page.getByText('100', { exact: true })).toBeVisible();
  await expect(page.getByText('Процесс выполнен безупречно')).toBeVisible();
});

test('игристое вино проходит тираж, ремюаж, заморозку и дегоржаж', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Игристое вино/ }).click();
  await prepareAndFerment(page);

  await page.getByRole('button', { name: 'РАЗЛИТЬ ТИРАЖНУЮ СМЕСЬ' }).click();
  await page.getByRole('button', { name: /К РЕМЮАЖУ/ }).click();

  const riddlingButton = page.getByRole('button', { name: /ПОВОРОТ НА 1\/4|РЕМЮАЖ ЗАВЕРШЕН/ });
  for (let i = 0; i < 4; i++) await riddlingButton.click();
  await page.getByRole('button', { name: /К ЗАМОРОЗКЕ ГОРЛЫШКА/ }).click();

  await page.getByRole('button', { name: 'ЗАМОРОЗИТЬ ГОРЛЫШКО (КРИО)' }).click();
  await page.getByRole('button', { name: /К ДЕГОРЖАЖУ/ }).click();
  await page.getByRole('button', { name: 'УДАЛИТЬ ЛЕДЯНУЮ ПРОБКУ!' }).click();
  await page.getByRole('button', { name: /ФИНАЛЬНЫЙ АУДИТ/ }).click();

  await sealBottles(page);
  await expect(page.getByRole('heading', { name: 'Технологический аудит' })).toBeVisible();
  await expect(page.getByText('100', { exact: true })).toBeVisible();
  await expect(page.getByText('Процесс выполнен безупречно')).toBeVisible();
});
