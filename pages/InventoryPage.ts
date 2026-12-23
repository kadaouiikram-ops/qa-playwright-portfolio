import { expect, type Page } from '@playwright/test';

export class InventoryPage {
  constructor(private readonly page: Page) {}

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.page.getByText('Products')).toBeVisible();
  }

  async addProduct(productName: string): Promise<void> {
    const product = this.page
      .locator('.inventory_item')
      .filter({ hasText: productName });
    await product.getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.page.getByRole('button', { name: /Cart, \d+ items/ }).click();
  }

  async expectCartCount(count: number): Promise<void> {
    await expect(
      this.page.getByRole('button', { name: `Cart, ${count} items` }),
    ).toBeVisible();
  }

  async expectProductInCart(productName: string): Promise<void> {
    await expect(this.page.getByText(productName)).toBeVisible();
  }
}
