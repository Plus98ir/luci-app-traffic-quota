<h1 align="center">Traffic Quota — per-device internet limits for OpenWrt</h1>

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

**Traffic Quota gives every device on your network a daily and a monthly internet volume.** When a device uses up its quota it is slowed down (default 512 kbit/s) or cut off until the next day or month. You see who used how much — today, this month and in total — live in the web panel. English and Persian (RTL), about 40 KB, no extra daemons to install.

### Screenshots

| Usage now (English) | Usage now (Persian, RTL) |
|---|---|
| ![Usage](screenshots/usage-en.png) | ![Usage FA](screenshots/usage-fa.png) |
| **Settings** | |
| ![Settings](screenshots/settings-en.png) | |

### Features

| | |
|---|---|
| 📊 **Live usage** | Today / this month / total per device with progress bars, refreshed every few seconds. A dashboard on top shows the whole home: today, this month, the biggest user, and how many devices are limited now. |
| 🎚️ **Limits per device** | Daily and monthly GB for each device, or the defaults from Settings. `0` = no limit. Untick **Limit** to only count a device (camera, PC…). |
| 🐢 **Slow down or cut off** | Over the quota a device is slowed to the speed you choose (both directions), or blocked completely — until the day or month starts again. |
| 🏷️ **By MAC, not by IP** | A device is matched by its MAC addresses (a phone with private Wi-Fi MAC can have two). Its IPv4 and IPv6 addresses are found automatically. Pick devices from the list of known clients with their names. |
| 🌐 **IPv4 + IPv6** | Both are counted. Traffic between devices inside the home is not counted. |
| 🔁 **Reset** | Zero a device's counters with one click. Usage is saved to flash every 15 minutes and on reboot. |
| 🕐 **Time zone** | The day starts at 00:00 of the router's time zone, or pick one (for example UTC+03:30). |
| 👥 **Unlisted devices** | Optional: devices that are not in the list get the default limits too. |
| ❓ **Help on every option** | A short explanation behind every **?**, in English and Persian. Columns can be reordered and resized; the layout is remembered. |
| 🧩 **Light** | Own nftables table (`inet tquota`) and a small ucode service. Nothing else to install. |

### Install

**OpenWrt 25.12+ (apk), from the web panel**

1. **System › Administration › Repo Public Keys** — paste this key once (not needed if you already use the CoreNet theme feed):
   ```
   -----BEGIN PUBLIC KEY-----
   MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEddziHMBCZj3GlDV2RsEBaoz1O2MP
   QrpFaEhmFk9456QWGmnq9HSk6ECbrauI9sN+2+KPvVDnyKDP75yLtu2lNA==
   -----END PUBLIC KEY-----
   ```
2. Add this line to `/etc/apk/repositories.d/customfeeds.list`:
   ```
   https://corenetbase.com/luci-theme-corenet/apk/packages.adb
   ```
3. System › Software › **Update lists…**, search `luci-app-traffic-quota`, **Install**. Updates then show up in the *Updates* tab.

Or download the signed `.apk` linked on the [release page](https://github.com/Plus98ir/luci-app-traffic-quota/releases/latest) and use **Upload Package…** (step 1 still needed).

**OpenWrt 24.10 (opkg)** — download the `.ipk` from [Releases](https://github.com/Plus98ir/luci-app-traffic-quota/releases/latest) and use **System › Software › Upload Package…**. For updates add the CoreNet opkg key in Repo Public Keys:
```
untrusted comment: CoreNet opkg feed key
RWQTjd/GSrhfyNPEfnD9ixBDZUAsrAzQVdB0AIdxKXO+HsR3HBTT2Hxm
```
and this line to `/etc/opkg/customfeeds.conf`:
```
src/gz corenet https://corenetbase.com/luci-theme-corenet/ipk
```

**From SSH**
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

Then open **Services › Traffic Quota**. Nothing is limited until you add devices (or turn on *Limit devices not in the list*).

### How to use

1. **Settings** — the default daily / monthly GB, what happens over the limit (*Slow down* or *Cut off*), the slow speed, and the time zone the day starts in.
2. **Devices** — *Add*, give a name and pick the device's MAC (phones with private Wi-Fi MAC: add both the 2.4 and 5 GHz ones). Leave the GB fields empty to use the defaults.
3. **Save & Apply.** The table at the top shows the usage; **Reset** gives a device a fresh start.

**Limit vs. After limit:** *Limit* (the tick box) says whether the device has a quota at all — off means it is only counted. *After limit* says what happens once the quota is used up.

### Settings from the command line

```sh
uci set tquota.settings.day_gb=5          # default daily GB (0 = none)
uci set tquota.settings.month_gb=20       # default monthly GB (0 = none)
uci set tquota.settings.action=throttle   # throttle | block
uci set tquota.settings.rate_kbit=512     # speed of a slowed device
uci set tquota.settings.utc_offset=210    # minutes from UTC (empty = router time zone)
uci add tquota device
uci set tquota.@device[-1].name='Kids tablet'
uci add_list tquota.@device[-1].mac='AA:BB:CC:DD:EE:FF'
uci set tquota.@device[-1].day_gb=2
uci commit tquota
```
`tquota status` prints the live usage as JSON, `tquota reset <MAC>` zeroes one device.

### Good to know

- **Turn off flow offloading** (Network › Firewall › *Software / Hardware flow offloading*). Offloaded connections skip the counters, so usage would be far too low. The page warns you when it is on.
- Usage is kept in RAM and written to `/etc/tquota.usage.json` every 15 minutes, on day change and on shutdown; a power cut can lose up to 15 minutes.
- Counting is at the router, so the numbers are close to, but not exactly, what your ISP counts.
- Removing the package deletes its firewall table; your settings and usage file stay.

### Requirements

OpenWrt **25.12 or newer** (`.apk`) or **24.10** (`.ipk`), with nftables (fw4 — the default). Architecture-independent, so it installs on every router model. Looks best with the [CoreNet theme](https://github.com/Plus98ir/luci-theme-corenet), works with every LuCI theme.

### Build from source

The package follows the LuCI feed layout (`luci-app-traffic-quota/Makefile`). Copy it into `package/` of an OpenWrt SDK with the `luci` feed installed and run `make package/luci-app-traffic-quota/compile`. The workflow in `.github/workflows/build.yml` builds the apk and ipk on every tag; the shared CoreNet feed signs and publishes them.

### License

Apache-2.0.
