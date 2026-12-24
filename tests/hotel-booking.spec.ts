import { test } from '@playwright/test';
import { HotelBookingPage } from '../pages/HotelBookingPage';

test.describe('Reserva de habitación - Shady Meadows B&B', () => {
  test('muestra el hotel y sus habitaciones disponibles', async ({ page }) => {
    const hotelPage = new HotelBookingPage(page);

    await hotelPage.goto();
    await hotelPage.expectHomePage();
  });

  test('muestra las habitaciones y sus precios', async ({ page }) => {
    const hotelPage = new HotelBookingPage(page);

    await hotelPage.goto();
    await hotelPage.expectHomePage();
    await hotelPage.expectRoomBookingLinks();
  });

  test('ofrece un enlace de reserva para cada habitación', async ({ page }) => {
    const hotelPage = new HotelBookingPage(page);

    await hotelPage.goto();
    await hotelPage.expectRoomBookingLinks();
  });

  test('muestra la navegación principal y la sección de disponibilidad', async ({
    page,
  }) => {
    const hotelPage = new HotelBookingPage(page);

    await hotelPage.goto();
    await hotelPage.expectNavigation();
    await hotelPage.expectBookingSection();
  });

  test('muestra la información del hotel y el formulario de contacto', async ({
    page,
  }) => {
    const hotelPage = new HotelBookingPage(page);

    await hotelPage.goto();
    await hotelPage.expectHotelInformation();
    await hotelPage.expectContactForm();
  });

  test('muestra los enlaces visibles legales y externos', async ({ page }) => {
    const hotelPage = new HotelBookingPage(page);

    await hotelPage.goto();
    await hotelPage.expectVisibleExternalLinks();
  });
});
