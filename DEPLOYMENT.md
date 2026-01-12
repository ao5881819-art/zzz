# دليل النشر (Deployment Guide)

## المتطلبات الأساسية للنشر

### 1. متطلبات الخادم
- **Web Server**: Apache, Nginx, أو أي web server يدعم HTTP/HTTPS
- **HTTPS**: شهادة SSL/TLS (مطلوبة لـ PWA)
- **Compression**: Gzip/Brotli compression
- **Caching**: Proper cache headers

### 2. متطلبات المتصفح
- المتصفحات الحديثة التي تدعم:
  - ES6+ JavaScript
  - CSS Grid و Flexbox
  - Service Workers (لـ PWA)

## طرق النشر

### الطريقة الأولى: Static Hosting (موصى به)

#### 1. Netlify
```bash
# تثبيت Netlify CLI
npm install -g netlify-cli

# نشر الموقع
netlify deploy --prod --dir .
```

**مميزات:**
- مجاني للمشاريع الصغيرة
- HTTPS تلقائي
- CDN عالمي
- دعم PWA

#### 2. Vercel
```bash
# تثبيت Vercel CLI
npm install -g vercel

# نشر الموقع
vercel --prod
```

**مميزات:**
- مجاني للمشاريع الصغيرة
- HTTPS تلقائي
- CDN عالمي
- تحليلات مدمجة

#### 3. GitHub Pages
```bash
# إنشاء gh-pages branch
git checkout --orphan gh-pages
git add .
git commit -m "Deploy to GitHub Pages"
git push origin gh-pages
```

**مميزات:**
- مجاني للمشاريع العامة
- HTTPS تلقائي
- سهولة الربط مع GitHub

### الطريقة الثانية: Traditional Web Hosting

#### 1. Apache Server
```apache
# .htaccess file
<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</IfModule>

# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache headers
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType text/css "access plus 1 month"
    ExpiresByType application/javascript "access plus 1 month"
    ExpiresByType image/png "access plus 1 month"
    ExpiresByType image/jpg "access plus 1 month"
    ExpiresByType image/jpeg "access plus 1 month"
    ExpiresByType image/gif "access plus 1 month"
    ExpiresByType image/ico "access plus 1 month"
    ExpiresByType image/icon "access plus 1 month"
    ExpiresByType text/html "access plus 1 hour"
</IfModule>
```

#### 2. Nginx Server
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/your/project;
    index index.html;

    # Enable gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Cache static files
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Handle SPA routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
}
```

## إعدادات HTTPS

### 1. Let's Encrypt (مجاني)
```bash
# تثبيت Certbot
sudo apt-get install certbot python3-certbot-nginx

# الحصول على شهادة
sudo certbot --nginx -d your-domain.com

# تجديد تلقائي
sudo crontab -e
# أضف السطر التالي:
0 12 * * * /usr/bin/certbot renew --quiet
```

### 2. Cloudflare (مجاني)
1. سجل في Cloudflare
2. أضف نطاقك
3. غيير nameservers إلى Cloudflare
4. فعّل SSL/TLS في "Full" mode

## تحسينات الأداء للنشر

### 1. Minification
```bash
# تثبيت أدوات minification
npm install -g html-minifier-terser clean-css-cli terser

# ضغط HTML
html-minifier --collapse-whitespace --remove-comments --remove-optional-tags --remove-redundant-attributes --remove-script-type-attributes --remove-style-link-type-attributes --use-short-doctype --minify-css true --minify-js true -o index.min.html index.html

# ضغط CSS
cleancss -o styles.min.css styles.css

# ضغط JavaScript
terser -o script.min.js script.js
```

### 2. Image Optimization
```bash
# تثبيت imagemin-cli
npm install -g imagemin-cli

# ضغط الصور
imagemin images/* --out-dir=images/optimized
```

## التحقق من النشر

### 1. اختبار الموقع
```bash
# تثبيت Lighthouse CLI
npm install -g lighthouse

# تشغيل Lighthouse
lighthouse https://your-domain.com --output html --output-path ./lighthouse-report.html
```

### 2. اختبار PWA
```bash
# تثبيت PWA Builder CLI
npm install -g pwabuilder-cli

# التحقق من PWA
pwabuilder https://your-domain.com
```

### 3. اختبار الأداء
```bash
# تثبيت WebPageTest CLI
npm install -g webpagetest

# تشغيل WebPageTest
webpagetest test https://your-domain.com --location "Dulles:Chrome" --runs 3
```

## مراقبة وتحليلات

### 1. Google Analytics
```html
<!-- أضف إلى index.html قبل </head> -->
<script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
</script>
```

### 2. Google Search Console
1. اذهب إلى [Google Search Console](https://search.google.com/search-console)
2. أضف نطاقك
3. تحقق من الملكية
4. أرسل sitemap

## استكشاف الأخطاء بعد النشر

### مشاكل شائعة

#### 1. CSS لا يعمل
**المشكلة:** الأنماط لا تظهر
**الحل:** تحقق من مسارات ملفات CSS و HTTPS

#### 2. JavaScript لا يعمل
**المشكلة:** الوظائف التفاعلية لا تعمل
**الحل:** تحقق من console errors ومسارات JS

#### 3. الصور لا تظهر
**المشكلة:** الصور لا تعرض
**الحل:** تحقق من مسارات الصور وحالة HTTP

#### 4. PWA لا يعمل
**المشكلة:** لا يمكن تثبيت التطبيق
**الحل:** تحقق من manifest.json و Service Worker

## الصيانة المستمرة

### 1. التحديثات الدورية
- تحديث المتصفحات المدعومة
- مراجعة وتحسين الأداء
- تحديث المحتوى والصور

### 2. النسخ الاحتياطي
```bash
# نسخ احتياطي للملفات
tar -czf backup-$(date +%Y%m%d).tar.gz .

# نسخ احتياطي للقاعدة (إن وجدت)
mysqldump -u username -p database_name > backup-$(date +%Y%m%d).sql
```

### 3. المراقبة
- مراقبة uptime
- تحليل أداء الموقع
- مراقبة الأخطاء

---

**ملاحظة:** هذا الدليل يفترض أن لديك خبرة أساسية في إدارة المواقع والخوادم. إذا كنت بحاجة إلى مساعدة، يرجى التواصل مع فريق الدعم الفني.
