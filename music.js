// CityRP menu music page. The game cannot run script in this page; it only changes the address fragment and reads the page title.
// In:  #n=<command number>&id=<11-char YouTube id or ->&p=<1 play|0 pause>&v=<0-100>&m=<1 muted|0>&at=<start seconds>
//      "at" is used only when the page loads or the video changes, so a reload resumes where the music was.
// Out: document.title = "CRP|n=<last applied command>|id=<id or ->|s=<load|idle|play|pause|buf|end|err>|pos=<s>|dur=<s>|v=<0-100>|m=<0|1>|e=<YouTube error or 0>"
// The game never shows this page; it plays through YouTube's official IFrame player, streamed, never downloaded.
(function () {
	'use strict';

	var ID = /^[A-Za-z0-9_-]{11}$/;
	var player = null;
	var ready = false;
	var want = read();
	var appliedId = '';
	var appliedSeq = -1;
	var error = 0;
	var lastTitle = '';

	function int(text, min, max, fallback) {
		if (!/^-?\d{1,9}$/.test(text)) return fallback;
		return Math.min(max, Math.max(min, parseInt(text, 10)));
	}

	function read() {
		var o = { n: 0, id: '', p: 0, v: 30, m: 0, at: 0 };
		var hash = (location.hash || '').replace(/^#/, '');
		if (hash.length > 200) return o;
		hash.split('&').forEach(function (pair) {
			var i = pair.indexOf('=');
			if (i < 1) return;
			var key = pair.slice(0, i);
			var value = pair.slice(i + 1);
			if (key === 'id') o.id = ID.test(value) ? value : '';
			else if (key === 'n') o.n = int(value, 0, 2147483647, 0);
			else if (key === 'p') o.p = value === '1' ? 1 : 0;
			else if (key === 'm') o.m = value === '1' ? 1 : 0;
			else if (key === 'v') o.v = int(value, 0, 100, 30);
			else if (key === 'at') o.at = int(value, 0, 86400, 0);
		});
		return o;
	}

	function state() {
		if (!ready) return 'load';
		if (error) return 'err';
		switch (player.getPlayerState()) {
			case 1: return 'play';
			case 2: return 'pause';
			case 3: return 'buf';
			case 0: return 'end';
			default: return 'idle';
		}
	}

	function report() {
		var pos = 0, dur = 0;
		if (ready) {
			pos = Math.floor(player.getCurrentTime() || 0);
			dur = Math.floor(player.getDuration() || 0);
		}
		var title = 'CRP|n=' + appliedSeq + '|id=' + (appliedId || '-') + '|s=' + state() + '|pos=' + pos + '|dur=' + dur +
			'|v=' + want.v + '|m=' + want.m + '|e=' + error;
		if (title !== lastTitle) {
			lastTitle = title;
			document.title = title;
		}
	}

	function apply() {
		if (!ready) { report(); return; }
		var w = want;
		if (w.id && w.id !== appliedId) {
			error = 0;
			if (w.p) player.loadVideoById({ videoId: w.id, startSeconds: w.at });
			else player.cueVideoById({ videoId: w.id, startSeconds: w.at });
			appliedId = w.id;
		} else if (w.id) {
			var s = player.getPlayerState();
			var going = s === 1 || s === 3;
			if (w.p && !going) player.playVideo();
			else if (!w.p && going) player.pauseVideo();
		} else if (!w.id) {
			error = 0;
			if (appliedId) player.stopVideo();
			appliedId = '';
		}
		player.setVolume(w.v);
		if (w.m) player.mute(); else player.unMute();
		appliedSeq = w.n;
		report();
	}

	window.addEventListener('hashchange', function () {
		want = read();
		apply();
	});

	window.onYouTubeIframeAPIReady = function () {
		player = new YT.Player('player', {
			width: '100%',
			height: '100%',
			playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, origin: location.origin },
			events: {
				onReady: function () { ready = true; apply(); },
				onStateChange: function () { report(); },
				onError: function (e) { error = (e && e.data) || 1; report(); }
			}
		});
	};

	setInterval(report, 1000);
	report();
})();
