<h1 align="center">سهمیه ترافیک — سقف اینترنت هر دستگاه برای OpenWrt</h1>

<p align="center"><a href="https://hits.sh/github.com/Plus98ir/luci-app-traffic-quota/"><img src="https://hits.sh/github.com/Plus98ir/luci-app-traffic-quota.svg?style=for-the-badge&label=views&color=f38020" alt="Views"></a> <a href="https://corenetbase.com/#support"><img src="https://img.shields.io/badge/support-buy%20me%20a%20coffee-e11d2a?style=for-the-badge&logo=buymeacoffee&logoColor=white" alt="Support"></a> <a href="https://github.com/Plus98ir/luci-app-traffic-quota/releases/latest"><img src="https://img.shields.io/github/v/release/Plus98ir/luci-app-traffic-quota?style=for-the-badge&label=release&color=8b7cf6" alt="Latest release"></a> <a href="https://openwrt.org/"><img src="https://img.shields.io/badge/OpenWrt-25.12%2B%20apk%20%C2%B7%2024.10%20ipk-00b5e2?style=for-the-badge" alt="OpenWrt 25.12+ apk, 24.10 ipk"></a> <a href="https://corenetbase.com/luci-app-traffic-quota/"><img src="https://img.shields.io/badge/web-corenetbase.com-22c55e?style=for-the-badge" alt="Web page"></a></p>

<div align="center">

[<img src="https://flagcdn.com/w40/us.png" width="20" alt=""> &nbsp;**English**](README.md) &nbsp;&nbsp;|&nbsp;&nbsp; [<img src="https://flagcdn.com/w40/ir.png" width="20" alt=""> &nbsp;**فارسی**](README.fa.md)

</div>

<details>
<summary><b>☕ Support · حمایت</b> — USDT (TRC20) / TRX</summary>
<br>
<p align="center"><img src="https://raw.githubusercontent.com/Plus98ir/.github/main/tron-qr.png" width="200" alt="TRON address QR"></p>

```
TA53aFyGNfSAcrCaJi9QmA9x5W47nPJcf7
```

> [!WARNING]
> **TRON network only.** Sending from ERC20 / BEP20 will lose the funds.<br>
> **فقط شبکه‌ی TRON.** ارسال از ERC20 یا BEP20 پول را از بین می‌برد.

</details>

![Traffic Quota](luci-app-traffic-quota.png)

<div dir="rtl">

**سهمیه ترافیک به هر دستگاه شبکه‌ی خانه یک حجم اینترنت روزانه و ماهانه می‌دهد.** وقتی دستگاهی سهمیه‌اش را تمام کند، تا روز یا ماه بعد کند می‌شود (پیش‌فرض ۵۱۲ کیلوبیت) یا کاملاً قطع می‌شود. در پنل وب زنده می‌بینید چه کسی چقدر مصرف کرده — امروز، این ماه و از اول. فارسی و انگلیسی (راست‌به‌چپ)، حدود ۴۰ کیلوبایت، بدون نصب برنامه‌ی اضافه.

### تصاویر

| مصرف فعلی (فارسی) | مصرف فعلی (انگلیسی) |
|---|---|
| ![مصرف](screenshots/usage-fa.png) | ![Usage](screenshots/usage-en.png) |
| **تنظیمات** | |
| ![تنظیمات](screenshots/settings-en.png) | |

### امکانات

| | |
|---|---|
| 📊 **مصرف زنده** | مصرف امروز، این ماه و کل هر دستگاه با نوار پیشرفت، هر چند ثانیه به‌روز. داشبورد بالای صفحه کل خانه را نشان می‌دهد: امروز، این ماه، پرمصرف‌ترین دستگاه و تعداد دستگاه‌های محدود. |
| 🎚️ **سقف برای هر دستگاه** | گیگ روزانه و ماهانه برای هر دستگاه، یا پیش‌فرض تنظیمات. `۰` یعنی بدون سقف. با برداشتن تیک **سقف** دستگاه فقط شمرده می‌شود (دوربین، کامپیوتر…). |
| 🐢 **کند یا قطع** | بعد از سقف، دستگاه تا سرعتی که انتخاب کرده‌اید کند می‌شود (دانلود و آپلود) یا کاملاً قطع می‌شود — تا شروع روز یا ماه بعد. |
| 🏷️ **با MAC، نه IP** | هر دستگاه با آدرس MAC شناخته می‌شود (گوشی با MAC خصوصی وای‌فای می‌تواند دو تا داشته باشد). IPv4 و IPv6 آن خودکار پیدا می‌شود. دستگاه‌ها را با اسمشان از فهرست کلاینت‌ها انتخاب کنید. |
| 🌐 **IPv4 و IPv6** | هر دو شمرده می‌شوند. ترافیک بین دستگاه‌های داخل خانه حساب نمی‌شود. |
| 🔁 **صفر کردن** | شمارنده‌ی یک دستگاه با یک کلیک صفر می‌شود. مصرف هر ۱۵ دقیقه و موقع ری‌استارت در حافظه ذخیره می‌شود. |
| 🕐 **منطقه‌ی زمانی** | روز ساعت ۰۰:۰۰ منطقه‌ی زمانی روتر شروع می‌شود، یا یکی را انتخاب کنید (مثلاً ‎UTC+03:30 ایران). |
| 👥 **دستگاه‌های ناشناس** | اختیاری: دستگاه‌هایی که در فهرست نیستند هم سقف پیش‌فرض بگیرند. |
| ❓ **راهنمای هر گزینه** | پشت هر **؟** یک توضیح کوتاه فارسی و انگلیسی. ستون‌ها جابه‌جا و هم‌اندازه می‌شوند و چیدمان یادش می‌ماند. |
| 🧩 **سبک** | جدول nftables جدا (`inet tquota`) و یک سرویس کوچک ucode. چیز دیگری لازم نیست. |

### نصب

**OpenWrt 25.12 به بعد (apk)، از پنل وب**

۱. **System › Administration › Repo Public Keys** — این کلید را یک بار وارد کنید (اگر فید تم CoreNet را دارید لازم نیست):

</div>

```
-----BEGIN PUBLIC KEY-----
MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEddziHMBCZj3GlDV2RsEBaoz1O2MP
QrpFaEhmFk9456QWGmnq9HSk6ECbrauI9sN+2+KPvVDnyKDP75yLtu2lNA==
-----END PUBLIC KEY-----
```

<div dir="rtl">

۲. این خط را به فایل `/etc/apk/repositories.d/customfeeds.list` اضافه کنید:

</div>

```
https://corenetbase.com/luci-theme-corenet/apk/packages.adb
```

<div dir="rtl">

۳. **System › Software** → دکمه‌ی **Update lists…**، `luci-app-traffic-quota` را جست‌وجو و **Install** کنید. نسخه‌های بعدی در تب *Updates* دیده می‌شوند.

یا فایل `.apk` امضاشده را از لینک [صفحه‌ی ریلیز](https://github.com/Plus98ir/luci-app-traffic-quota/releases/latest) بگیرید و با **Upload Package…** نصب کنید (مرحله‌ی ۱ لازم است).

**OpenWrt 24.10 (opkg)** — فایل `.ipk` را از [Releases](https://github.com/Plus98ir/luci-app-traffic-quota/releases/latest) بگیرید و در **System › Software › Upload Package…** نصب کنید. برای آپدیت، این کلید را در Repo Public Keys بگذارید:

</div>

```
untrusted comment: CoreNet opkg feed key
RWQTjd/GSrhfyNPEfnD9ixBDZUAsrAzQVdB0AIdxKXO+HsR3HBTT2Hxm
```

<div dir="rtl">

و این خط را به `/etc/opkg/customfeeds.conf` اضافه کنید:

</div>

```
src/gz corenet https://corenetbase.com/luci-theme-corenet/ipk
```

<div dir="rtl">

**از SSH**

</div>

```sh
# OpenWrt 25.12+
wget -O /etc/apk/keys/corenet.pem https://corenetbase.com/luci-theme-corenet/apk/corenet.pem
echo https://corenetbase.com/luci-theme-corenet/apk/packages.adb >> /etc/apk/repositories.d/customfeeds.list
apk update && apk add luci-app-traffic-quota

# OpenWrt 24.10
wget -O /tmp/corenet-opkg.pub https://corenetbase.com/luci-theme-corenet/ipk/corenet-opkg.pub
opkg-key add /tmp/corenet-opkg.pub
echo 'src/gz corenet https://corenetbase.com/luci-theme-corenet/ipk' >> /etc/opkg/customfeeds.conf
opkg update && opkg install luci-app-traffic-quota
```

<div dir="rtl">

بعد به **Services › Traffic Quota** (سرویس‌ها › سهمیه ترافیک) بروید. تا دستگاهی اضافه نکنید (یا «دستگاه‌های خارج از لیست هم سقف داشته باشند» را روشن نکنید) هیچ چیزی محدود نمی‌شود.

### طرز استفاده

۱. **تنظیمات** — گیگ روزانه و ماهانه‌ی پیش‌فرض، بعد از سقف چه شود (*کند شود* یا *قطع شود*)، سرعت حالت کند و منطقه‌ی زمانی شروع روز.
۲. **دستگاه‌ها** — *Add*، یک اسم بدهید و MAC دستگاه را انتخاب کنید (گوشی‌هایی که MAC خصوصی دارند: هر دو MAC وای‌فای ۲.۴ و ۵ گیگ را بگذارید). خانه‌های گیگ را خالی بگذارید تا پیش‌فرض بگیرند.
۳. **Save & Apply.** جدول بالا مصرف را نشان می‌دهد؛ **صفر کن** مصرف دستگاه را از نو شروع می‌کند.

**فرق «سقف» و «بعد از سقف»:** *سقف* (تیک) یعنی اصلاً برای دستگاه سهمیه هست یا نه — خاموش یعنی فقط شمرده می‌شود. *بعد از سقف* یعنی وقتی سهمیه تمام شد چه اتفاقی بیفتد.

### نکته‌ها

- **Flow offloading را خاموش کنید** (Network › Firewall › *Software / Hardware flow offloading*). اتصال‌های offload شده از شمارنده رد نمی‌شوند و مصرف خیلی کم نشان داده می‌شود. اگر روشن باشد صفحه هشدار می‌دهد.
- مصرف در RAM است و هر ۱۵ دقیقه، موقع عوض شدن روز و موقع خاموش شدن در `/etc/tquota.usage.json` ذخیره می‌شود؛ با قطع برق حداکثر ۱۵ دقیقه از دست می‌رود.
- شمارش در روتر است؛ عددها نزدیک به شمارش اپراتور است ولی دقیقاً یکی نیست.
- با حذف پکیج جدول فایروالش پاک می‌شود؛ تنظیمات و فایل مصرف می‌مانند.

### پیش‌نیاز

OpenWrt **25.12 یا جدیدتر** (`.apk`) یا **24.10** (`.ipk`) با nftables (fw4، پیش‌فرض). وابسته به معماری نیست و روی همه‌ی مدل‌های روتر نصب می‌شود. با [تم CoreNet](https://github.com/Plus98ir/luci-theme-corenet) بهترین ظاهر را دارد و با همه‌ی تم‌های LuCI کار می‌کند.

### مجوز

Apache-2.0.

</div>
