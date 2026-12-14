# LuCI-App-Traffic-Quota — CLAUDE

`luci-app-traffic-quota`: LuCI app for OpenWrt 25.12+ (apk) / 24.10 (ipk). Daily + monthly internet volume per device (by MAC), over the limit slow down (nft policer, default 512 kbit) or cut off. FA/EN, RTL, works best with the CoreNet theme. Repo: github.com/Plus98ir/luci-app-traffic-quota (public). Page: https://corenetbase.com/luci-app-traffic-quota/ (gh-pages from site/).

Read next: TASKS.md → latest journal/ month → memory/README.md. Docs index: docs/README.md.

## Layout
- `luci-app-traffic-quota/Makefile` - luci.mk package. PKG_VERSION: never bump without asking.
- `root/usr/sbin/tquota` - ucode daemon + CLI (`daemon`, `status`, `reset <sid|MAC>`, `save`). Own nft table `inet tquota`: dynamic v4/v6 sets with counters (u4/d4/u6/d6), read + zeroed with `nft -j reset set`. Upload hook prerouting -300 (MAC block/policer), download hook postrouting 300 (IP). Usage in /tmp/tquota/, saved to /etc/tquota.usage.json every 15 min.
- `root/etc/init.d/tquota` - procd, respawn, reload trigger on uci tquota.
- `htdocs/luci-static/resources/view/tquota.js` - the page (dashboard, usage table with drag/resize columns, settings, devices GridSection, "?" help popovers).
- `site/` - project web page (index.html, img/, fonts/) → gh-pages by .github/workflows/pages.yml.
- `screenshots/` - README images (demo data only, never real devices/MACs).

## Build / release
- Tag `v*` → build.yml builds apk (25.12.6 SDK) + ipk (latest 24.10 SDK), release gets the ipk + `unsigned-<apk>`.
- Signing + feed: done by Plus98ir/luci-theme-corenet `.github/workflows/feed.yml` (shared CoreNet feed, keys APK_SIGN_KEY / OPKG_SIGN_KEY live there). It runs every 3 h and after CoreNet builds; run it by hand after a release: `gh workflow run feed.yml --repo Plus98ir/luci-theme-corenet`.
- Feed: https://corenetbase.com/luci-theme-corenet/apk/packages.adb and .../ipk.

## Rules
- Flow offloading must be OFF on the router or counting breaks (page warns).
- Never test throttle/block on Sadeq's PC (it stalled his YouTube).
- Commit author PluS98, no Claude attribution.
