# Package lives in the shared CoreNet feed
**Status:** active
- Decision: no own feed/keys. The release has unsigned packages; luci-theme-corenet's feed.yml signs both packages with the CoreNet keys and publishes one feed (apk + opkg) at corenetbase.com/luci-theme-corenet/.
- Why: one key and one feed line for users; no new secrets in this repo.
- Alternatives: own feed + own keys (two keys / two feed lines for users).
- Asked by: Sadeq, 2026-12-14 (option "feed moshtarak ba corenet").
