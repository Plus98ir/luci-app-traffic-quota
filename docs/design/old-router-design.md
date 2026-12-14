# Traffic quota (tquota) — design

Source: `traffic-quota/root/` (mirrors router paths), deploy with `traffic-quota/deploy.sh root@192.168.30.1`.

- `/usr/sbin/tquota` (ucode, procd daemon `/etc/init.d/tquota`). Every `interval` s (15): `nft -j reset counters table inet tquota` (atomic read+zero), IP -> MAC via /tmp/dhcp.leases + /proc/net/arp (LAN subnet only), adds to per-MAC day/month totals, evaluates groups, updates nft sets `blk` / `thr`.
- nft table `inet tquota` (own table, fw4 reloads don't touch it): one named counter per LAN host IP and direction (`u_a_b_c_d`, `d_a_b_c_d`) via maps `umap`/`dmap`.
  - upload: hook prerouting prio -300, iif br-lan, saddr LAN, daddr not LAN (before passwall tproxy -> proxied traffic counted too).
  - download: hook postrouting prio 300, oif br-lan, daddr LAN, saddr not LAN (after NAT; also xray's replies from the router).
  - block: drop from/to `@blk`. Throttle: per-IP policer `update @thr_u/@thr_d { ip limit rate over <rate> bytes/second burst <rate> bytes } drop`.
- Per MAC: du/dd (day), mu/md (month), tu/td (total since start, never reset).
- Usage: /tmp/tquota/usage.json every tick, /etc/tquota.usage.json every 15 min, on day change and on stop (final tick). Status for LuCI: /tmp/tquota/status.json.
- Day/month keys use `utc_offset` minutes (router clock is UTC; Iran = 210). GB = GiB (1024^3).
- Config re-read every tick (no restart needed). Reset: `tquota reset <section|MAC>` drops a request file the daemon handles at once.
- LuCI: Services > Traffic Quota (`view/tquota.js`), FA/EN from CoreNet's `data-cn-lang`, RTL in FA. Menu FA title via custom.js CN_HELP entry.
- IPv4 only (no IPv6 on the WAN). Software flow offloading must stay OFF (it would bypass the hooks).
- Measured: 512 kbit/s setting -> ~450 kbit/s single download; YouTube drops quality / stalls (wanted).
