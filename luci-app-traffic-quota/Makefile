#
# Traffic Quota for LuCI - https://corenetbase.com/luci-app-traffic-quota/
# Copyright 2026 PluS98
# Licensed under the Apache License 2.0
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=Traffic Quota - daily / monthly volume limit per device (FA/EN)
LUCI_DEPENDS:=+luci-base +ucode +ucode-mod-fs +ucode-mod-uci +nftables
LUCI_PKGARCH:=all

PKG_NAME:=luci-app-traffic-quota
PKG_VERSION:=1.0.0
PKG_RELEASE:=1
PKG_LICENSE:=Apache-2.0
PKG_MAINTAINER:=PluS98

define Package/luci-app-traffic-quota/conffiles
/etc/config/tquota
/etc/tquota.usage.json
endef

define Package/luci-app-traffic-quota/prerm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	/etc/init.d/tquota stop 2>/dev/null
	/etc/init.d/tquota disable 2>/dev/null
	nft delete table inet tquota 2>/dev/null
}
exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
