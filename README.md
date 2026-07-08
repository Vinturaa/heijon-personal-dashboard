# Heijon Personal Dashboard

🌍 *[Türkçe](#türkçe) ∙ [English](#english)*

---

<a id="türkçe"></a>
## 🇹🇷 Türkçe

**Heijon**, günlük yaşamınızı kolaylaştırmak, üretkenliğinizi artırmak ve bilgilerinizi tek bir merkezden yönetmek için tasarlanmış modern, şık ve tamamen özelleştirilebilir bir kişisel yönetim panosudur (dashboard).

![Heijon Ekran Görüntüsü](https://via.placeholder.com/1200x600?text=Heijon+Dashboard+Screenshot)

### 🚀 Özellikler
- **Gelişmiş Widget Sistemi:** Sürükle ve bırak (Drag & Drop) desteği ile arayüzü tamamen kendi kullanım alışkanlıklarınıza göre düzenleyin. İstemediğiniz widget'ları kapatın.
- **Dinamik Arama & Hızlı Hesaplama:** Arama çubuğu üzerinden (Google, YouTube, Wikipedia, GitHub vb.) hızlıca arama yapın. Aynı çubukta matematiksel formülleri (`2+2`, `15% 200` vb.) anında hesaplayın.
- **Dil Seçeneği:** Ayarlar bölümünden Türkçe veya İngilizce arayüz dilini seçin.
- **Zaman Yönetimi:** Pomodoro, Kronometre ve Alarm.
- **Kişisel Verimlilik:** Notlar & Yapılacaklar (To-Do), Takvim.
- **Bilgi & Günlük Keşifler:** Hava Durumu, Tarihte Bugün, NASA Günün Görseli.
- **Modern Arayüz Tasarımı:** Glassmorphism etkileri, göz yormayan renk paletleri ve Dark/Light/Cyberpunk gibi tam destekli tema yapısı.

### 🛠️ Kullanılan Teknolojiler
- **HTML5 & CSS3:** Saf CSS kullanılarak (Grid & Flexbox mimarisiyle) mükemmel performans ve esneklik sağlandı. Framework kullanılmadı.
- **Vanilla JavaScript:** Framework karmaşası olmadan, hızlı ve modern ES6+ JS modülleri ile kodlandı.
- **Vite:** Süper hızlı geliştirme sunucusu ve derleme (build) aracı.
- **SortableJS:** Widget'ların kusursuz şekilde sürüklenip yer değiştirilebilmesi için.

### 📦 Kurulum
1. Repoyu Klonlayın: `git clone https://github.com/Vinturaa/heijon-personal-dashboard.git`
2. Bağımlılıkları Yükleyin: `npm install`
3. Çevre Değişkenlerini Ayarlayın: `cp .env.example .env` (Kendi API anahtarlarınızı `.env` dosyasına ekleyin)
4. Sunucuyu Başlatın: `npm run dev` (Tarayıcınızda `http://localhost:5173` adresine gidin)

### 🔑 API Kurulumları
- **Hava Durumu:** [OpenWeatherMap](https://openweathermap.org/api) üzerinden ücretsiz bir API anahtarı almanız gerekir.
- **NASA:** İsteğe bağlı olarak kendi [NASA API](https://api.nasa.gov/) anahtarınızı kullanabilirsiniz (varsayılan: `DEMO_KEY`).

---

<a id="english"></a>
## 🇬🇧 English

**Heijon** is a modern, elegant, and highly customizable personal management dashboard designed to simplify your daily life, boost your productivity, and centralize your information.

![Heijon Screenshot](https://via.placeholder.com/1200x600?text=Heijon+Dashboard+Screenshot)

### 🚀 Features
- **Advanced Widget System:** Fully customize the interface according to your usage habits with drag-and-drop support. Disable any widgets you don't need.
- **Dynamic Search & Quick Calculation:** Quickly search across platforms (Google, YouTube, Wikipedia, GitHub, etc.) directly from the search bar. Instantly calculate mathematical formulas (`2+2`, `15% 200`, etc.) in the same bar.
- **Language Option:** Choose Turkish or English as the interface language from Settings.
- **Time Management:** Pomodoro, Chronometer, and Alarm.
- **Personal Productivity:** Notes & To-Do lists, Calendar.
- **Knowledge & Daily Discovery:** Real-time Weather, Today in History, NASA Astronomy Picture of the Day.
- **Modern UI Design:** Glassmorphism effects, pleasing color palettes, and full theme support including Dark, Light, and Cyberpunk.

### 🛠️ Technologies Used
- **HTML5 & CSS3:** Pure CSS (Grid & Flexbox architecture) for excellent performance and flexibility. No CSS frameworks used.
- **Vanilla JavaScript:** Fast and modern ES6+ JS modules without the overhead of heavy frameworks.
- **Vite:** Blazing fast development server and build tool.
- **SortableJS:** For flawless drag-and-drop widget reordering.

### 📦 Installation
1. Clone the repository: `git clone https://github.com/Vinturaa/heijon-personal-dashboard.git`
2. Install dependencies: `npm install`
3. Setup Environment Variables: `cp .env.example .env` (Add your own API keys to the `.env` file)
4. Run the development server: `npm run dev` (Open `http://localhost:5173` in your browser)

### 🔑 API Requirements
- **Weather:** You need to get a free API key from [OpenWeatherMap](https://openweathermap.org/api).
- **NASA:** You can optionally use your own [NASA API](https://api.nasa.gov/) key (default: `DEMO_KEY`).
