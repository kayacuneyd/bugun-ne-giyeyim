# 👔 Bugün Ne Giyeyim?

Hava durumuna göre kıyafet önerisi veren eğlenceli bir Vue.js uygulaması.

## 🚀 Özellikler

- 🌡️ Gerçek zamanlı hava durumu bilgisi
- 👔 Sıcaklığa göre akıllı kıyafet önerileri
- 📍 Konum bazlı veya şehir adı ile arama
- 🔄 Son aramaları hatırlama
- 💨 Rüzgar, yağmur, kar uyarıları
- 📱 Responsive tasarım
- 🎨 Modern ve renkli UI
- 🕒 Saatlik ve 7 günlük tahmin
- ☀️ UV ve yağış olasılığı uyarıları
- 📦 PWA çevrimdışı kabuğu
- 🧩 `<outfit-widget>` gömülebilir özel HTML elementi

## 📦 Kurulum

### 1. Projeyi klonla
```bash
git clone <repo-url>
cd bugun-ne-giyeyim
```

### 2. Dependencies'i kur
```bash
npm install
```

### 3. Çalıştır ve test et

API anahtarı gerekmez. Şehir araması ve güncel hava durumu için [Open-Meteo](https://open-meteo.com/en/docs) kullanılır.

```bash
npm run dev
npm test
npm run build
```

Tarayıcıda `http://localhost:5173` adresini aç. Konum izni vermezsen şehir adıyla arama yapabilirsin.

**Veri kaynakları:** Open-Meteo hava durumu ve GeoNames tabanlı Open-Meteo geocoding. Öneriler genel amaçlıdır; güvenlik/sağlık tavsiyesi değildir.

## Widget olarak kullanma

Build çıktısındaki `widget.html` gömülü kullanım demosunu gösterir. Kendi sayfanızda Vite build sonucundaki widget scriptini ve özel elementi kullanabilirsiniz:

```html
<outfit-widget city="Istanbul"></outfit-widget>
```

`city` özelliği isteğe bağlıdır. Belirtilirse widget bu şehir için başlatılır; belirtilmezse tarayıcıdan konum talep eder.

## 🏗️ Production Build

```bash
npm run build
```

Build dosyaları `dist/` klasörüne oluşturulur.

## 🖥️ VPS'e Deploy

### Nginx ile deploy:

1. Build al:
```bash
npm run build
```

2. Dosyaları VPS'e aktar:
```bash
scp -r dist/* user@your-vps:/var/www/bugun-ne-giyeyim/
```

3. Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/bugun-ne-giyeyim;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

4. SSL ekle (Let's Encrypt):
```bash
sudo certbot --nginx -d your-domain.com
```

### Docker ile deploy:

`Dockerfile` oluştur:
```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build ve çalıştır:
```bash
docker build -t bugun-ne-giyeyim .
docker run -p 80:80 bugun-ne-giyeyim
```

## 🎨 Teknolojiler

- **Vue 3** - Composition API
- **Vite** - Build tool
- **Axios** - HTTP client
- **Open-Meteo API** - Hava durumu verisi

## 📝 Kıyafet Önerisi Mantığı

- **< 0°C**: Kalın mont, bere, eldiven
- **0-10°C**: Mont, kazak
- **10-15°C**: İnce ceket, hırka
- **15-20°C**: Sweatshirt, gömlek
- **20-25°C**: Tişört, pantolon
- **> 25°C**: Tişört, şort

**Ek uyarılar:**
- ☂️ Yağmur → Şemsiye/yağmurluk
- ❄️ Kar → Su geçirmez ayakkabı
- 💨 Kuvvetli rüzgar → Rüzgarlık

## 🤝 Katkıda Bulunma

Pull request'ler memnuniyetle karşılanır!

## 📄 Lisans

MIT

## 👨‍💻 Geliştirici

Cüneyt - [GitHub](https://github.com/yourusername)

---

**Not:** API key'ini public repository'lerde paylaşma!

## Canlı demo

GitHub Pages dağıtımı: https://kayacuneyd.github.io/bugun-ne-giyeyim/ — her `master` güncellemesinde test ve build sonrası yenilenir.
