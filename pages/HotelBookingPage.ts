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

  async expectNavigation(): Promise<void> {
    const navigation = this.page.locator('nav');
    await expect(navigation.getByRole('link', { name: 'Rooms' })).toHaveAttribute(
      'href',
      '/#rooms',
    );
    await expect(navigation.getByRole('link', { name: 'Booking' })).toHaveAttribute(
      'href',
    '/#booking',
    );
    await expect(
      navigation.getByRole('link', { name: 'Amenities' }),
    ).toHaveAttribute('href', '/#amenities');
    await expect(
      navigation.getByRole('link', { name: 'Location' }),
    ).toHaveAttribute('href', '/#location');
    await expect(
      navigation.getByRole('link', { name: 'Contact' }),
    ).toHaveAttribute('href', '/#contact');
    await expect(navigation.getByRole('link', { name: 'Admin' })).toHaveAttribute(
      'href',
      '/admin',
    );
  }

  async expectBookingSection(): Promise<void> {
    await expect(
      this.page.getByRole('heading', {
        name: 'Check Availability & Book Your Stay',
      }),
    ).toBeVisible();
    await expect(this.page.getByText('Check In', { exact: true })).toBeVisible();
    await expect(this.page.getByText('Check Out', { exact: true })).toBeVisible();
    await expect(
      this.page.getByRole('button', { name: 'Check Availability' }),
    ).toBeVisible();
    await expect(this.page.locator('input').nth(0)).toHaveValue(/\d{2}\/\d{2}\/\d{4}/);
    await expect(this.page.locator('input').nth(1)).toHaveValue(/\d{2}\/\d{2}\/\d{4}/);
  }

  async expectHotelInformation(): Promise<void> {
    const location = this.page.locator('#location');
    await expect(this.page.getByText('Our Location', { exact: true })).toBeVisible();
    await expect(
      this.page.getByRole('heading', { name: 'Contact Information' }),
    ).toBeVisible();
    await expect(
      location.getByText('Shady Meadows B&B, Shadows valley'),
    ).toBeVisible();
    await expect(location.getByText('012345678901')).toBeVisible();
    await expect(location.getByText('fake@fakeemail.com')).toBeVisible();
  }

  async expectContactForm(): Promise<void> {
    await expect(
      this.page.getByRole('heading', { name: 'Send Us a Message' }),
    ).toBeVisible();
    await expect(this.page.locator('#name')).toHaveAttribute('type', 'text');
    await expect(this.page.locator('#email')).toHaveAttribute('type', 'email');
    await expect(this.page.locator('#phone')).toHaveAttribute('type', 'tel');
    await expect(this.page.locator('#subject')).toHaveAttribute('type', 'text');
    await expect(this.page.getByRole('button', { name: 'Submit' })).toBeVisible();
  }

  async expectVisibleExternalLinks(): Promise<void> {
    await expect(
      this.page.getByRole('link', { name: 'Pigeon' }),
    ).toHaveAttribute('href', 'https://pigeon-maps.js.org/');
    await expect(
      this.page.getByRole('link', { name: 'OpenStreetMap' }),
    ).toHaveAttribute('href', 'https://www.openstreetmap.org/copyright');
    await expect(
      this.page.getByRole('link', { name: 'Cookie-Policy' }),
    ).toHaveAttribute('href', '/cookie');
    await expect(
      this.page.getByRole('link', { name: 'Privacy-Policy' }),
    ).toHaveAttribute('href', '/privacy');
    await expect(
      this.page.getByRole('link', { name: 'Admin panel' }),
    ).toHaveAttribute('href', '/admin');
  }
}
