// Simple service worker for notifications
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

// Handle push notifications
self.addEventListener('push', (event) => {
  const data = event.data.json();
  const options = {
    body: data.body,
    icon: '/firebase-logo.png',
    badge: '/firebase-logo.png'
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});