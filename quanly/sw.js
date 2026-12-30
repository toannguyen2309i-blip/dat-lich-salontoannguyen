// Nhận tín hiệu "có lịch mới". Tín hiệu không kèm tên hay số điện thoại khách.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => e.waitUntil((async () => {
  let thu = false;
  try {
    const kho = await caches.open('bao'), co = await kho.match('/quanly/dang-ghep');
    if (co) { thu = Date.now() - Number(await co.text()) < 120000; await kho.delete('/quanly/dang-ghep'); }
  } catch { /* không đọc được thì coi như lịch mới */ }
  await self.registration.showNotification(thu ? 'Đã bật thông báo' : 'Có lịch hẹn mới', {
    body: thu ? 'Từ giờ có khách đặt lịch, máy này sẽ báo.' : 'Bấm để mở và xem lịch của khách.',
    icon: '/chu-tiem/icon-512.png',
    tag: thu ? 'ghep' : 'lich-' + Date.now()
  });
})()));

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const mo = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const co = mo.find(c => c.url.includes('/quanly/'));
    if (co) return co.focus();
    return self.clients.openWindow('/quanly/');
  })());
});
