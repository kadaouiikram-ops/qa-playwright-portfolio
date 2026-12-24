import { expect, type Page } from '@playwright/test';

export class HotelBookingPage {
  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async expectHomePage(): Promise<void> {
    await expect(
      this.page.getByRole('heading', { name: 'Welcome to Shady Meadows B&B' }),
    ).toBeVisible();
    await expect(
      this.page.getByRole('heading', { name: 'Our Rooms' }),
    ).toBeVisible();
    await expect(this.page.getByText('Single', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Double', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Suite', { exact: true })).toBeVisible();
  }

  async expectRoomBookingLinks(): Promise<void> {
    const links = this.page.locator('a[href^="/reservation/"]');
    await expect(links).toHaveCount(3);
    await expect(links.nth(0)).toHaveAttribute('href', /\/reservation\/1/);
    await expect(links.nth(1)).toHaveAttribute('href', /\/reservation\/2/);
    await expect(links.nth(2)).toHaveAttribute('href', /\/reservation\/3/);
  }
}
