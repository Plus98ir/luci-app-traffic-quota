'use strict';
'require view';
'require form';
'require fs';
'require ui';
'require poll';
'require network';
'require dom';
'require uci';

const STATUS = '/tmp/tquota/status.json';

function isFa() {
	const l = document.documentElement.getAttribute('data-cn-lang') || L.env.lang || '';
	return l.indexOf('fa') === 0;
}
function T(en, fa) { return isFa() ? fa : en; }
function digits(s) {
	return isFa() ? String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/\./g, '٫') : String(s);
}
function ltr(s) { return '⁦' + s + '⁩'; }
function size(b) {
	if (!b) return ltr(digits('0 MB'));
	const g = b / 1073741824;
	const s = g >= 0.95 ? g.toFixed(2) + ' GB' : (b / 1048576).toFixed(b < 10485760 ? 1 : 0) + ' MB';
	return ltr(digits(s));
}

const STATE = {
	ok: [ '#22c55e', 'OK', 'مجاز' ],
	nolimit: [ '#64748b', 'No limit', 'بدون سقف' ],
	throttle: [ '#f59e0b', 'Slowed', 'کند شده' ],
	block: [ '#ef4444', 'Blocked', 'قطع' ]
};

function badge(st, reason) {
	const s = STATE[st] || STATE.ok;
	let txt = T(s[1], s[2]);
	if (reason == 'day') txt += ' · ' + T('daily limit', 'سقف روزانه');
	if (reason == 'month') txt += ' · ' + T('monthly limit', 'سقف ماهانه');
	return E('span', { 'style': 'display:inline-block;padding:2px 10px;border-radius:999px;font-size:12px;white-space:nowrap;' +
		'color:#fff;background:' + s[0] }, txt);
}

function bar(used, limit) {
	const txt = size(used) + (limit ? (isFa() ? ' از ' : ' / ') + size(limit) : '');
	if (!limit) return E('div', {}, txt);
	const p = Math.min(100, Math.round(used / limit * 100));
	const col = p >= 100 ? '#ef4444' : (p >= 80 ? '#f59e0b' : '#3b82f6');
	return E('div', { 'style': 'min-width:130px' }, [
		E('div', { 'style': 'font-size:12px;margin-bottom:3px;white-space:nowrap' }, txt),
		E('div', { 'style': 'height:6px;border-radius:3px;background:rgba(127,127,127,.25);overflow:hidden' },
			E('div', { 'style': 'height:6px;width:' + p + '%;background:' + col }))
	]);
}

function help(text) {
	return E('span', { 'class': 'tq-help', 'tabindex': 0, 'data-tip': text,
		'draggable': 'false', 'mousedown': (ev) => ev.stopPropagation() }, '?');
}

function left(used, limit) {
	return limit ? Math.max(0, limit - used) : null;
}

// three lines: today / month / total, with what is left of each limit
function usageLines(d) {
	if (!d) return [ E('em', { 'style': 'opacity:.6' }, T('no data yet', 'هنوز داده‌ای نیست')) ];
	const line = (label, used, limit) => {
		const l = left(used, limit);
		return E('div', { 'style': 'white-space:nowrap' }, [
			E('span', { 'style': 'opacity:.7' }, label + ' '),
			E('strong', {}, size(used)),
			(l != null) ? E('span', { 'style': 'opacity:.85;color:' + (l > 0 ? '#22c55e' : '#ef4444') },
				'  ·  ' + T('left ', 'مانده ') + size(l)) : ''
		]);
	};
	return [
		line(T('Today:', 'امروز:'), d.day, d.day_limit),
		line(T('Month:', 'ماه:'), d.month, d.month_limit),
		E('div', { 'style': 'white-space:nowrap' }, [
			E('span', { 'style': 'opacity:.7' }, T('Total:', 'کل:') + ' '), E('strong', {}, size(d.total || 0))
		])
	];
}

// household totals: big cards at the top of the page
function dashboard(st) {
	const devs = (st && st.devices) || [];
	const sum = (k) => devs.reduce((a, d) => a + (d[k] || 0), 0);
	const slowed = devs.filter((d) => d.state == 'throttle').length;
	const cut = devs.filter((d) => d.state == 'block').length;
	const top = devs.slice().sort((a, b) => b.month - a.month)[0];
	const card = (label, value, sub, color) => E('div', { 'style': 'padding:14px 16px;border-radius:12px;' +
		'background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.18);border-top:3px solid ' + color }, [
		E('div', { 'style': 'font-size:12px;opacity:.7;margin-bottom:6px' }, label),
		E('div', { 'style': 'font-size:22px;font-weight:700;line-height:1.2' }, value),
		E('div', { 'style': 'font-size:12px;opacity:.7;margin-top:4px;min-height:16px' }, sub || '')
	]);
	return [
		card(T('Today, all devices', 'امروز، همه‌ی دستگاه‌ها'), size(sum('day')), st ? ltr(digits(st.day || '')) : '', '#3b82f6'),
		card(T('This month, all devices', 'این ماه، همه‌ی دستگاه‌ها'), size(sum('month')),
			(top && top.month) ? T('Most: ', 'بیشترین: ') + top.name + ' (' + size(top.month) + ')' : '', '#8b5cf6'),
		card(T('Total since start', 'کل از شروع'), size(sum('total')), T('%d devices', '%d دستگاه').format(devs.length).replace(/\d+/, (n) => digits(n)), '#14b8a6'),
		card(T('Limited now', 'الان محدود'), digits(String(slowed + cut)),
			T('slowed: ', 'کند: ') + digits(String(slowed)) + '  ·  ' + T('cut off: ', 'قطع: ') + digits(String(cut)), (slowed + cut) ? '#f59e0b' : '#22c55e')
	];
}

// click the section title to open / close it; remembered in the browser
function collapsible(sec, key, openDefault) {
	const h = sec && sec.querySelector(':scope > h3');
	if (!h) return;
	const saved = localStorage.getItem('tquota-open-' + key);
	const set = (open) => {
		sec.classList.toggle('tq-closed', !open);
		h.setAttribute('data-open', open ? '1' : '0');
		localStorage.setItem('tquota-open-' + key, open ? '1' : '0');
	};
	h.style.cursor = 'pointer';
	h.style.userSelect = 'none';
	h.insertBefore(E('span', { 'class': 'tq-chev' }, '▾'), h.firstChild);
	h.addEventListener('click', () => set(sec.classList.contains('tq-closed')));
	set(saved == null ? openDefault : saved == '1');
}

const COLS = [ 'dev', 'addr', 'today', 'month', 'total', 'state', 'act' ];
function colOrder() {
	try {
		const o = JSON.parse(localStorage.getItem('tquota-cols'));
		if (Array.isArray(o) && o.length == COLS.length && COLS.every((k) => o.includes(k))) return o;
	} catch (e) {}
	return COLS.slice();
}

function colWidths() {
	try { return JSON.parse(localStorage.getItem('tquota-widths')) || {}; } catch (e) { return {}; }
}

function parse(raw) {
	try { return JSON.parse(raw); } catch (e) { return null; }
}

return view.extend({
	load() {
		return Promise.all([
			L.resolveDefault(fs.read(STATUS), null),
			network.getHostHints(),
			L.resolveDefault(uci.load('firewall'), null)
		]);
	},

	statusRows(st) {
		if (!st || !st.devices) return [];
		return st.devices.map((d) => {
			const who = E('div', {}, [
				E('strong', {}, d.name),
				d.listed ? '' : E('div', { 'style': 'font-size:11px;opacity:.7' }, T('not in the list', 'در لیست نیست'))
			]);
			const addr = E('div', { 'style': 'font-size:12px' },
				d.hosts.map((h) => E('div', {}, E('span', { 'dir': 'ltr' }, h.mac + (h.ip ? '  ' + h.ip : '')))));
			const btn = E('button', {
				'class': 'btn cbi-button cbi-button-neutral',
				'title': T('Set today and this month back to zero', 'مصرف امروز و این ماه صفر شود'),
				'click': ui.createHandlerFn(this, 'handleReset', d)
			}, T('Reset', 'صفر کن'));
			const cells = {
				dev: who, addr, today: bar(d.day, d.day_limit), month: bar(d.month, d.month_limit),
				total: size(d.total || 0), state: badge(d.state, d.reason),
				act: E('div', { 'style': 'display:flex;justify-content:flex-end' }, btn)
			};
			return colOrder().map((k) => cells[k]);
		});
	},

	// header row; drag a title onto another one to move that column (saved in the browser)
	headerRow() {
		const titles = {
			dev: T('Device', 'دستگاه'), addr: 'MAC / IP', today: T('Today', 'امروز'), month: T('This month', 'این ماه'),
			total: [ T('Total', 'کل'), help(T('All traffic of this device since the quota was turned on. Not cleared by day/month or by Reset.', 'همه‌ی مصرف این دستگاه از وقتی سهمیه روشن شد. با روز و ماه جدید یا دکمه‌ی صفر کن پاک نمی‌شود.')) ],
			state: T('State', 'وضعیت'), act: ''
		};
		const widths = colWidths();
		const tr = E('tr', { 'class': 'tr table-titles' }, colOrder().map((k) => E('th', {
			'class': 'th', 'draggable': 'true', 'data-col': k,
			'style': 'cursor:grab;position:relative' + (widths[k] ? ';width:' + widths[k] + 'px' : ''),
			'dragstart': (ev) => { ev.dataTransfer.setData('text/plain', k); ev.dataTransfer.effectAllowed = 'move'; },
			'dragover': (ev) => { ev.preventDefault(); ev.currentTarget.style.outline = '2px dashed rgba(59,130,246,.7)'; },
			'dragleave': (ev) => { ev.currentTarget.style.outline = ''; },
			'drop': (ev) => {
				ev.preventDefault();
				ev.currentTarget.style.outline = '';
				const from = ev.dataTransfer.getData('text/plain');
				if (!from || from == k) return;
				const o = colOrder().filter((x) => x != from);
				o.splice(o.indexOf(k) + (colOrder().indexOf(from) < colOrder().indexOf(k) ? 1 : 0), 0, from);
				localStorage.setItem('tquota-cols', JSON.stringify(o));
				this.redrawTable();
			}
		}, titles[k])));
		tr.querySelectorAll('th').forEach((th) => th.appendChild(this.resizer(th)));
		return tr;
	},

	// handle on the inner edge of a column title: drag it to change the column width
	resizer(th) {
		const h = E('span', { 'class': 'tq-resize', 'title': T('Drag to resize', 'بکشید تا اندازه عوض شود') });
		h.addEventListener('pointerdown', (ev) => {
			ev.preventDefault();
			ev.stopPropagation();
			th.draggable = false;
			const rtl = getComputedStyle(th).direction == 'rtl';
			const x0 = ev.clientX, w0 = th.getBoundingClientRect().width;
			const move = (e) => {
				th.style.width = Math.max(50, Math.round(w0 + (e.clientX - x0) * (rtl ? -1 : 1))) + 'px';
			};
			const up = () => {
				document.removeEventListener('pointermove', move);
				document.removeEventListener('pointerup', up);
				th.draggable = true;
				const w = colWidths();
				w[th.getAttribute('data-col')] = parseInt(th.style.width);
				localStorage.setItem('tquota-widths', JSON.stringify(w));
			};
			document.addEventListener('pointermove', move);
			document.addEventListener('pointerup', up);
		});
		return h;
	},

	redrawTable() {
		const tbl = document.getElementById('tq-table');
		if (!tbl) return;
		while (tbl.firstChild) tbl.removeChild(tbl.firstChild);
		tbl.appendChild(this.headerRow());
		this.refresh();
	},

	updateStatus(st) {
		const tbl = document.getElementById('tq-table');
		const info = document.getElementById('tq-info');
		if (!tbl) return;
		if (info) {
			if (!st)
				info.textContent = T('Service is not running.', 'سرویس اجرا نمی‌شود.');
			else if (st.error)
				info.textContent = T('Error: ', 'خطا: ') + st.error;
			else if (!st.enabled)
				info.textContent = T('Quota is off.', 'سهمیه خاموش است.');
			else
				dom.content(info, [
					T('Day: ', 'روز: ') + ltr(digits(st.day)) + '   ·   ' + T('Month: ', 'ماه: ') + ltr(digits(st.month)) +
						'   ·   ' + T('Updated every ', 'به‌روزرسانی هر ') + digits(st.interval) + T(' s', ' ثانیه') + '   ·   ',
					E('a', { 'href': '#', 'click': (ev) => {
						ev.preventDefault();
						localStorage.removeItem('tquota-cols');
						localStorage.removeItem('tquota-widths');
						this.redrawTable();
					} }, T('Default columns (order + size)', 'ستون‌ها مثل اول (ترتیب و اندازه)'))
				]);
		}
		cbi_update_table(tbl, this.statusRows(st), E('em', {}, T('No data yet', 'هنوز داده‌ای نیست')));
		const dash = document.getElementById('tq-dash');
		if (dash) dom.content(dash, dashboard(st));
		this.byId = {};
		(st && st.devices || []).forEach((d) => { this.byId[d.id] = d; });
		document.querySelectorAll('.tq-usage[data-sid]').forEach((el) => {
			dom.content(el, usageLines(this.byId[el.getAttribute('data-sid')]));
		});
	},

	handleReset(d) {
		return fs.exec('/usr/sbin/tquota', [ 'reset', d.id ]).then(() => {
			ui.addNotification(null, E('p', {}, T('Usage of %s was reset.', 'مصرف %s صفر شد.').format(d.name)), 'info');
			return this.refresh();
		}).catch((e) => ui.addNotification(null, E('p', {}, e.message), 'error'));
	},

	refresh() {
		return L.resolveDefault(fs.read(STATUS), null).then((raw) => this.updateStatus(parse(raw)));
	},

	render(data) {
		const st = parse(data[0]);
		const hints = data[1];
		this.byId = {};
		(st && st.devices || []).forEach((d) => { this.byId[d.id] = d; });
		let m, s, o;

		m = new form.Map('tquota', T('Traffic Quota', 'سهمیه ترافیک'),
			T('Daily and monthly internet volume per device. When a device passes its limit it is slowed down or cut off until the next day / month (day starts at 00:00 of the chosen time zone). Traffic between devices inside the home is not counted.',
				'حجم اینترنت روزانه و ماهانه برای هر دستگاه. وقتی دستگاهی از سقفش رد شود تا روز یا ماه بعد کند یا قطع می‌شود (شروع روز ساعت ۰۰:۰۰ منطقه‌ی زمانی انتخاب‌شده). ترافیک بین دستگاه‌های داخل خانه شمرده نمی‌شود.'));

		/* ---- settings ---- */
		s = m.section(form.NamedSection, 'settings', 'settings', T('Settings', 'تنظیمات'));
		s.addremove = false;

		o = s.option(form.Flag, 'enabled', T('Enable quota', 'سهمیه روشن'),
			T('Off = nothing is counted or limited.', 'خاموش = نه چیزی شمرده می‌شود نه محدود.'));
		o.rmempty = false;
		o.default = '1';

		o = s.option(form.Value, 'day_gb', T('Daily limit (GB)', 'سقف روزانه (گیگ)'),
			T('Default for every device. 0 = no daily limit.', 'پیش‌فرض برای همه‌ی دستگاه‌ها. ۰ = بدون سقف روزانه.'));
		o.datatype = 'ufloat';
		o.placeholder = '5';

		o = s.option(form.Value, 'month_gb', T('Monthly limit (GB)', 'سقف ماهانه (گیگ)'),
			T('Default for every device. 0 = no monthly limit.', 'پیش‌فرض برای همه‌ی دستگاه‌ها. ۰ = بدون سقف ماهانه.'));
		o.datatype = 'ufloat';
		o.placeholder = '20';

		o = s.option(form.ListValue, 'action', T('When over the limit', 'بعد از رسیدن به سقف'),
			T('Default for every device: slow down to the speed below, or cut off completely, until the next day/month.', 'پیش‌فرض برای همه: تا سرعت پایین کند شود یا کاملاً قطع شود، تا روز یا ماه بعد.'));
		o.value('throttle', T('Slow down', 'کند شود'));
		o.value('block', T('Cut off', 'کاملاً قطع شود'));
		o.default = 'throttle';

		o = s.option(form.Value, 'rate_kbit', T('Slow speed (kbit/s)', 'سرعت بعد از سقف (کیلوبیت)'),
			T('Speed of a slowed device, each direction. 512 = enough for messengers, not for video.',
				'سرعت دستگاه کندشده، در هر جهت. ۵۱۲ = برای پیام‌رسان کافی است، برای ویدیو نه.'));
		o.datatype = 'range(8,1000000)';
		o.placeholder = '512';

		o = s.option(form.Flag, 'apply_to_unlisted', T('Limit devices not in the list', 'دستگاه‌های خارج از لیست هم سقف داشته باشند'),
			T('Devices that are not in the table below get the default limits.', 'دستگاه‌هایی که در جدول پایین نیستند سقف پیش‌فرض را می‌گیرند.'));
		o.default = '1';
		o.rmempty = false;

		o = s.option(form.ListValue, 'utc_offset', T('Time zone (day start)', 'منطقه‌ی زمانی (شروع روز)'),
			T('Daily usage goes back to zero at 00:00 of this time zone, monthly usage on the 1st of the month.', 'مصرف روزانه ساعت ۰۰:۰۰ این منطقه‌ی زمانی صفر می‌شود و مصرف ماهانه روز اول هر ماه.'));
		o.value('', T('Router time zone (System › System)', 'منطقه‌ی زمانی روتر (سیستم › سیستم)'));
		for (let mins = -720; mins <= 840; mins += 30) {
			const a = Math.abs(mins);
			o.value(String(mins), 'UTC%s%02d:%02d'.format(mins < 0 ? '−' : '+', Math.floor(a / 60), a % 60) +
				(mins == 210 ? T(' (Iran)', ' (ایران)') : ''));
		}
		o.default = '';

		/* ---- devices ---- */
		s = m.section(form.GridSection, 'device', T('Devices', 'دستگاه‌ها'),
			T('Group the MACs of one person here (a phone has a different MAC on 2.4 and 5 GHz). Empty limit = default.',
				'MACهای هر نفر را این‌جا یک‌جا کنید (گوشی روی ۲.۴ و ۵ گیگ دو MAC جدا دارد). سقف خالی = پیش‌فرض.'));
		s.addremove = true;
		s.anonymous = true;
		s.sortable = true;
		s.nodescriptions = true;
		s.addbtntitle = T('Add device', 'افزودن دستگاه');

		const H = {
			name: T('Name shown in this page.', 'اسمی که در این صفحه نشان داده می‌شود.'),
			mac: T('All MAC addresses of this person. They share one quota. A phone has a different MAC on 2.4 GHz and 5 GHz.', 'همه‌ی MACهای این نفر؛ با هم یک سهمیه دارند. گوشی روی ۲.۴ و ۵ گیگ دو MAC جدا دارد.'),
			limit: T('On = this device has a quota. Off = no limit, its traffic is only counted.', 'روشن = این دستگاه سهمیه دارد. خاموش = بدون سقف، فقط مصرفش شمرده می‌شود.'),
			day: T('Most it may use in one day (GB). Empty = the default from Settings. 0 = no daily limit.', 'حداکثر مصرف در یک روز (گیگ). خالی = پیش‌فرض تنظیمات. ۰ = بدون سقف روزانه.'),
			month: T('Most it may use in one month (GB). Empty = the default from Settings. 0 = no monthly limit.', 'حداکثر مصرف در یک ماه (گیگ). خالی = پیش‌فرض تنظیمات. ۰ = بدون سقف ماهانه.'),
			action: T('What happens after the limit is reached: slow down (to the speed in Settings) or cut off completely, until the next day/month.', 'بعد از رسیدن به سقف چه شود: کند شود (تا سرعت تنظیمات) یا کاملاً قطع شود، تا روز یا ماه بعد.'),
			usage: T('Used today, this month and in total, and what is left of each limit. Updates every few seconds.', 'مصرف امروز، این ماه و کل، و مقدار باقی‌مانده از هر سقف. هر چند ثانیه به‌روز می‌شود.')
		};
		this.help = H;

		o = s.option(form.Value, 'name', T('Name', 'نام'), H.name);
		o.rmempty = false;

		o = s.option(form.DynamicList, 'mac', T('MAC addresses', 'آدرس‌های MAC'), H.mac);
		o.datatype = 'macaddr';
		o.rmempty = false;
		hints.getMACHints(false).forEach((h) => o.value(h[0], h[1] ? '%s (%s)'.format(h[0], h[1]) : h[0]));
		o.textvalue = function(sid) {
			const v = L.toArray(this.cfgvalue(sid));
			return E('div', { 'style': 'font-size:12px' }, v.map((x) => E('div', {}, E('span', { 'dir': 'ltr' }, x))));
		};

		o = s.option(form.DummyValue, '_usage', T('Usage', 'مصرف'), H.usage);
		o.textvalue = (sid) => E('div', { 'class': 'tq-usage', 'data-sid': sid, 'style': 'font-size:12px;line-height:1.6' },
			usageLines(this.byId[sid]));
		o.renderWidget = function(sid) { return this.textvalue(sid); };

		o = s.option(form.Flag, 'enabled', T('Limit', 'سقف'), H.limit);
		o.default = '1';
		o.rmempty = false;
		o.editable = true;

		o = s.option(form.Value, 'day_gb', T('Daily GB', 'روزانه (گیگ)'), H.day);
		o.datatype = 'ufloat';
		o.placeholder = T('default', 'پیش‌فرض');
		o.textvalue = function(sid) { const v = this.cfgvalue(sid); return v ? digits(v) : T('default', 'پیش‌فرض'); };

		o = s.option(form.Value, 'month_gb', T('Monthly GB', 'ماهانه (گیگ)'), H.month);
		o.datatype = 'ufloat';
		o.placeholder = T('default', 'پیش‌فرض');
		o.textvalue = function(sid) { const v = this.cfgvalue(sid); return v ? digits(v) : T('default', 'پیش‌فرض'); };

		o = s.option(form.ListValue, 'action', T('After limit', 'بعد از سقف'), H.action);
		o.value('', T('default', 'پیش‌فرض'));
		o.value('throttle', T('Slow down', 'کند شود'));
		o.value('block', T('Cut off', 'قطع شود'));
		o.textvalue = function(sid) {
			const v = this.cfgvalue(sid);
			return v == 'block' ? T('Cut off', 'قطع شود') : (v == 'throttle' ? T('Slow down', 'کند شود') : T('default', 'پیش‌فرض'));
		};

		return m.render().then((node) => {
			const tbl = E('table', { 'class': 'table', 'id': 'tq-table' }, [ this.headerRow() ]);
			const usage = E('div', { 'class': 'cbi-section' }, [
				E('h3', {}, T('Usage now', 'مصرف فعلی')),
				E('div', { 'id': 'tq-info', 'class': 'cbi-section-descr' }),
				tbl
			]);
			if (isFa()) node.setAttribute('dir', 'rtl');
			// flow offloading skips the hooks that count traffic
			let off = false;
			uci.sections('firewall', 'defaults', (d) => { if (d.flow_offloading == '1') off = true; });
			if (off) node.prepend(E('div', { 'class': 'alert-message warning' }, [
				E('strong', {}, T('Flow offloading is on. ', 'Flow offloading روشن است. ')),
				T('Offloaded connections are not counted, so usage will be too low. Turn it off in Network › Firewall › General Settings › Routing/NAT Offloading.',
					'اتصال‌های offload شده شمرده نمی‌شوند و مصرف کمتر از واقع نشان داده می‌شود. آن را در شبکه › فایروال › تنظیمات عمومی › Routing/NAT Offloading خاموش کنید.')
			]));
			// "?" with a short explanation next to each column title of the device table
			const titles = [ [ T('Name', 'نام'), 'name' ], [ T('MAC addresses', 'آدرس‌های MAC'), 'mac' ], [ T('Usage', 'مصرف'), 'usage' ],
				[ T('Limit', 'سقف'), 'limit' ], [ T('Daily GB', 'روزانه (گیگ)'), 'day' ], [ T('Monthly GB', 'ماهانه (گیگ)'), 'month' ],
				[ T('After limit', 'بعد از سقف'), 'action' ] ];
			node.querySelectorAll('#cbi-tquota-device .cbi-section-table-titles th').forEach((th) => {
				const t = titles.find((x) => x[0] == th.textContent.trim());
				if (t) th.appendChild(help(this.help[t[1]]));
			});
			const dash = E('div', { 'id': 'tq-dash', 'style': 'display:grid;gap:12px;margin:12px 0 16px;' +
				'grid-template-columns:repeat(auto-fit,minmax(190px,1fr))' });
			const style = E('style', {}, '.tq-closed > :not(h3){display:none!important}' +
				'.tq-chev{display:inline-block;width:1.2em;transition:transform .15s}' +
				'.tq-closed .tq-chev{transform:rotate(-90deg)}[dir=rtl] .tq-closed .tq-chev{transform:rotate(90deg)}' +
				'#tq-table .th,#tq-table .td,#cbi-tquota-device .th,#cbi-tquota-device .td{text-align:start!important;vertical-align:middle}' +
				'#tq-table{width:100%}#tq-table .th[data-col=act]{width:1%}' +
				'.tq-resize{position:absolute;top:6px;bottom:6px;inset-inline-end:-5px;width:11px;cursor:col-resize;touch-action:none;z-index:2;' +
					'display:flex;justify-content:center}' +
				'.tq-resize::before{content:"";width:2px;height:100%;border-radius:1px;background:rgba(127,127,127,.45)}' +
				'.tq-resize:hover::before,.tq-resize:active::before{width:3px;background:#3b82f6}' +
				'#tq-table .th:last-child .tq-resize{display:none}' +
				'.tq-help{position:relative;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;' +
					'margin:0 4px;border-radius:50%;font-size:11px;font-weight:700;cursor:help;vertical-align:middle;' +
					'background:rgba(127,127,127,.25);text-transform:none;letter-spacing:0}' +
				'.tq-help:hover::after,.tq-help:focus::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 8px);' +
					'inset-inline-start:-8px;width:max-content;max-width:280px;white-space:normal;padding:8px 10px;border-radius:8px;' +
					'font-size:12px;font-weight:400;line-height:1.6;text-align:start;z-index:50;pointer-events:none;' +
					'background:#1e293b;color:#f1f5f9;box-shadow:0 6px 20px rgba(0,0,0,.4)}');
			const descr = node.querySelector('.cbi-map-descr');
			if (descr) { descr.after(usage); descr.after(dash); } else { node.prepend(usage); node.prepend(dash); }
			node.prepend(style);
			collapsible(usage, 'usage', true);
			const settingsSec = [ ...node.querySelectorAll('.cbi-section') ].find((x) =>
				x.querySelector('[data-name="day_gb"], [id$=".settings.day_gb"]') && !x.closest('#cbi-tquota-device'));
			collapsible(settingsSec, 'settings', false);
			collapsible(node.querySelector('#cbi-tquota-device'), 'devices', false);
			this.updateStatus(st);
			poll.add(() => this.refresh(), 15);
			return node;
		});
	}
});
