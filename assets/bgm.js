// 블로그 배경 노래 (2026-12-06): 한끼한밤 테마곡 "한 걸음씩, 여기까지"
// - 2026-12-07: 자동 재생 없음(접속·첫 화면·첫 터치·글 이동 모두 무음). 오른쪽 아래 '듣기' 버튼을 눌렀을 때만 재생, '끄기'는 즉시 멈춤
// - 오른쪽 아래 둥근 버튼으로 켜고 끔
// - 다른 글로 옮기면 꺼진 채로 시작. 다시 누르면 듣던 곳부터 이어서(sessionStorage에 재생 위치 저장)
// - 글 속 유튜브 영상을 누르거나 다른 탭으로 가면 끔(저절로 다시 켜지지 않음)
(function () {
  if (window.__hkBgm) return; window.__hkBgm = true;   // 한 페이지에 하나만
  var me = document.currentScript;
  var SRC = new URL('audio/theme.mp3', me ? me.src : location.href).href;
  var VOL = 0.35, KEY_OFF = 'hk-bgm-off', KEY_POS = 'hk-bgm-pos';
  var ls = function (k, v) { try { return v === undefined ? localStorage.getItem(k) : (v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)); } catch (e) {} };
  var ss = function (k, v) { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };

  var css = document.createElement('style');
  css.textContent =
    '.hk-bgm{position:fixed;right:16px;bottom:16px;z-index:50;display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 12px;' +
    'border:1px solid #E4D8C4;border-radius:999px;background:rgba(251,246,236,.96);color:#2B2520;font:500 14px/1 "Noto Sans KR","Apple SD Gothic Neo",sans-serif;' +
    'box-shadow:0 4px 14px rgba(43,37,32,.12);cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
    '.hk-bgm:hover{border-color:#C8643B}' +
    '.hk-bgm .eq{display:flex;align-items:flex-end;gap:2px;width:16px;height:14px}' +
    '.hk-bgm .eq i{flex:1;background:#C8643B;border-radius:1px;height:4px;transition:height .2s}' +
    '.hk-bgm.on .eq i{animation:hkeq 1s ease-in-out infinite}' +
    '.hk-bgm.on .eq i:nth-child(2){animation-delay:-.35s}.hk-bgm.on .eq i:nth-child(3){animation-delay:-.7s}' +
    '@keyframes hkeq{0%,100%{height:4px}50%{height:14px}}' +
    '.hk-bgm .t{white-space:nowrap}' +
    '@media (max-width:600px){.hk-bgm{right:12px;bottom:12px;height:44px;font-size:13px}}' +
    '@media (prefers-reduced-motion:reduce){.hk-bgm.on .eq i{animation:none;height:10px}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hk-bgm';
  btn.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="t"></span>';
  var label = btn.querySelector('.t');

  var audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  audio.volume = 0;
  // on = 사람이 '듣기'를 눌러서 켜 둔 상태. 이것만이 소리를 낼 수 있음 (자동 재생·재시도 없음)
  var on = false, loaded = false, fadeT, tries = 0;

  function show() {
    var playing = on && !audio.paused;
    btn.classList.toggle('on', playing);
    label.textContent = playing ? '테마곡 끄기' : '♪ 테마곡 듣기';
    btn.setAttribute('aria-label', playing ? '배경 노래 끄기' : '배경 노래 듣기: 한 걸음씩, 여기까지');
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }
  function fadeIn() {
    clearInterval(fadeT);
    fadeT = setInterval(function () {
      if (!on) { clearInterval(fadeT); return; }
      audio.volume = Math.min(VOL, audio.volume + 0.03);
      if (audio.volume >= VOL) clearInterval(fadeT);
    }, 60);
  }
  function play() {
    if (!loaded) {
      audio.src = SRC; loaded = true;
      var pos = parseFloat(ss(KEY_POS) || '0');
      if (pos > 0) audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = pos % (audio.duration || 1e9); } catch (e) {} }, { once: true });
    }
    var my = ++tries;
    audio.volume = 0;
    var p = audio.play();
    var after = function () { if (!on || my !== tries) { audio.pause(); } else { fadeIn(); } show(); };
    if (p && p.then) p.then(after).catch(function () { if (my === tries) on = false; show(); });
    else after();
  }
  function stop() {
    on = false; tries++;            // 진행 중인 재생 시도도 무효로
    clearInterval(fadeT);
    audio.pause();                  // 즉시 멈춤 (서서히 줄이지 않음)
    audio.volume = 0;
    if (audio.currentTime) ss(KEY_POS, String(audio.currentTime));
    show();
  }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (on) { stop(); ls(KEY_OFF, '1'); }
    else { on = true; ls(KEY_OFF, null); play(); show(); }
  });
  audio.addEventListener('play', function () { if (!on) audio.pause(); show(); });
  audio.addEventListener('pause', show);

  // 유튜브 영상을 누르거나(iframe으로 초점 이동) 다른 탭으로 가면 끔. 저절로 다시 켜지지 않음
  window.addEventListener('blur', function () {
    setTimeout(function () { var a = document.activeElement; if (on && a && a.tagName === 'IFRAME') stop(); }, 0);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden && on) stop(); });
  window.addEventListener('pagehide', function () { if (on && audio.currentTime) ss(KEY_POS, String(audio.currentTime)); audio.pause(); });

  show();
  (document.body || document.documentElement).appendChild(btn);
})();
