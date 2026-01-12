const CACHE_NAME = 'beauty-academy-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/courses.html',
  '/register.html',
  '/payment.html',
  '/styles.css',
  '/script.js',
  'https://fonts.googleapis.com/css2?family=Tajawal:wght@300;400;500;700;900&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdn.jsdelivr.net/npm/tesseract.js@4/dist/tesseract.min.js'
];

// Install Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache');
        return cache.addAll(urlsToCache);
      })
      .catch(err => console.error('Cache install error:', err))
  );
});

// Activate Service Worker
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch Service Worker
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return response
        if (response) {
          return response;
        }

        // Clone the request because request streams can only be consumed once
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest).then(response => {
          // Check if valid response
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          // Clone the response because response streams can only be consumed once
          const responseToCache = response.clone();

          // Cache the response
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            })
            .catch(err => console.error('Cache put error:', err));

          return response;
        }).catch(err => {
          // Network error, try to serve from cache
          console.log('Network error, serving from cache:', err);
          return caches.match(event.request);
        });
      })
      .catch(err => {
        console.error('Fetch error:', err);
        // Return a custom offline page for HTML requests
        if (event.request.destination === 'document') {
          return new Response(`
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
              <title>أنت غير متصل - Beauty Academy</title>
              <style>
                body {
                  font-family: 'Tajawal', sans-serif;
                  background: linear-gradient(135deg, #8e44ad 0%, #c0392b 100%);
                  color: white;
                  text-align: center;
                  padding: 50px 20px;
                  margin: 0;
                  min-height: 100vh;
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
                  align-items: center;
                }
                .offline-container {
                  background: rgba(255, 255, 255, 0.1);
                  padding: 40px;
                  border-radius: 20px;
                  backdrop-filter: blur(10px);
                  max-width: 400px;
                }
                h1 {
                  font-size: 2rem;
                  margin-bottom: 20px;
                }
                p {
                  font-size: 1.1rem;
                  margin-bottom: 30px;
                  opacity: 0.9;
                }
                .retry-btn {
                  background: white;
                  color: #8e44ad;
                  border: none;
                  padding: 15px 30px;
                  border-radius: 10px;
                  font-size: 1rem;
                  font-weight: 600;
                  cursor: pointer;
                  transition: all 0.3s ease;
                }
                .retry-btn:hover {
                  transform: translateY(-2px);
                  box-shadow: 0 10px 25px rgba(255, 255, 255, 0.2);
                }
                .icon {
                  font-size: 4rem;
                  margin-bottom: 20px;
                }
              </style>
              <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
            </head>
            <body>
              <div class="offline-container">
                <div class="icon">
                  <i class="fas fa-wifi-slash"></i>
                </div>
                <h1>أنت غير متصل بالإنترنت</h1>
                <p>يرجى التحقق من اتصالك بالإنترنت والمحاولة مرة أخرى.</p>
                <button class="retry-btn" onclick="window.location.reload()">
                  <i class="fas fa-sync"></i> إعادة المحاولة
                </button>
              </div>
            </body>
            </html>
          `, {
            headers: {
              'Content-Type': 'text/html; charset=utf-8'
            }
          });
        }
      });
  });
});

// Background sync for offline actions
self.addEventListener('sync', event => {
  if (event.tag === 'background-sync') {
    event.waitUntil(doBackgroundSync());
  }
});

function doBackgroundSync() {
  // Handle background sync operations
  return self.registration.showNotification('تم المزامنة', {
    body: 'تمت مزامنة بياناتك بنجاح',
    icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHZpZXdCb3g9IjAgMCA5NiA5NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2IiByeD0iMTIiIGZpbGw9InVybCgjZ3JhZGllbnQwX2xpbmVhcl8xXzEpIi8+CjxwYXRoIGQ9Ik00OCAyNEM0Mi40NzcyIDI0IDMyIDMyLjQ3NzIgMzIgNDhWNjRINDhDMzYuNDc3MiA2NCAyNCA1Ni40NzcyIDI0IDQ4VjI0QzI0IDE2LjQ3NzIgMzIuNDc3MiA4IDQ4IDhaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4='
  });
}

// Push notifications
self.addEventListener('push', event => {
  const options = {
    body: event.data ? event.data.text() : 'لديك إشعار جديد',
    icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iOTYiIGhlaWdodD0iOTYiIHZpZXdCb3g9IjAgMCA5NiA5NiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9Ijk2IiBoZWlnaHQ9Ijk2IiByeD0iMTIiIGZpbGw9InVybCgjZ3JhZGllbnQwX2xpbmVhcl8xXzEpIi8+CjxwYXRoIGQ9Ik00OCAyNEM0Mi40NzcyIDI0IDMyIDMyLjQ3NzIgMzIgNDhWNjRINDhDMzYuNDc3MiA2NCAyNCA1Ni40NzcyIDI0IDQ4VjI0QzI0IDE2LjQ3NzIgMzIuNDc3MiA4IDQ4IDhaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4=',
    badge: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiIGZpbGw9IiNjMDM5MmIiLz4KPC9zdmc+',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'فتح التطبيق',
        icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMiA3djEwbDEwIDV6IiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4='
      },
      {
        action: 'close',
        title: 'إغلاق',
        icon: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTE4IDZMNiAxOGw2LTEyeiIgZmlsbD0iI2ZmNjZiIi8+Cjwvc3ZnPg=='
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('Beauty Academy', options)
  );
});

// Notification click
self.addEventListener('notificationclick', event => {
  event.notification.close();

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});
