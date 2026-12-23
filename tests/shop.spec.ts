import { test } from '@playwright/test';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

const validUser = 'standard_user';
const validPassword = 'secret_sauce';

test('login correcto muestra la página de productos', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login(validUser, validPassword);
  await inventoryPage.expectLoaded();
});

test('usuario puede añadir productos al carrito', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login(validUser, validPassword);
  await inventoryPage.expectLoaded();
  await inventoryPage.addProduct('Sauce Labs Backpack');
  await inventoryPage.addProduct('Sauce Labs Bike Light');
  await inventoryPage.expectCartCount(2);
  await inventoryPage.openCart();
  await inventoryPage.expectProductInCart('Sauce Labs Backpack');
  await inventoryPage.expectProductInCart('Sauce Labs Bike Light');
});

test('login incorrecto muestra un mensaje de error', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.goto();
  await loginPage.login(validUser, 'password-invalido');
  await loginPage.expectLoginError(
    'Username and password do not match any user in this service',
  );
});
