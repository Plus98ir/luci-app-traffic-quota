# Build / release gotchas

- Scripts need the exec bit IN GIT (`git update-index --chmod=+x`): commits from Windows are 100644 and the apk keeps that mode (the ipk did not), so init.d/tquota gave "Permission denied".
- Never publish a changed package under the same file name: corenetbase.com is behind Cloudflare and edges keep the old .apk for a long time -> apk "ADB integrity error". Bump PKG_RELEASE (ask Sadeq first).
- After a release run the feed by hand: `gh workflow run feed.yml --repo Plus98ir/luci-theme-corenet` (otherwise it runs within 3 h).
