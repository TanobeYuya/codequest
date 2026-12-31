/**
 * CodeQuest（仮）ブートローダー（v0.19）
 * --------------------------------------------------------------------
 * CSP（script-src 'self'）に準拠するため、インラインスクリプトを廃止し
 * 外部ファイルからキャッシュバスティング付きで CSS/JS を順次読み込む。
 */
(function () {
  var bust = Date.now();
  var link = document.getElementById('app-stylesheet');
  if (link) {
    link.href = 'css/style.css?t=' + bust;
  }

  var reloadBtn = document.getElementById('btn-force-reload');
  if (reloadBtn) {
    reloadBtn.addEventListener('click', function () {
      var base =
        window.location.origin && window.location.origin !== 'null'
          ? window.location.origin + window.location.pathname
          : window.location.href.split('#')[0].split('?')[0];
      window.location.replace(base + '?reload=' + Date.now());
    });
  }

  var scripts = [
    'js/assets.js',
    'js/score.js',
    'data/puzzles.js',
    'data/boss.js',
    'js/inspector.js',
    'js/main.js'
  ];

  function loadNext(index) {
    if (index >= scripts.length) return;
    var s = document.createElement('script');
    s.src = scripts[index] + '?t=' + bust;
    s.onload = function () {
      loadNext(index + 1);
    };
    s.onerror = function () {
      var box = document.getElementById('runtime-alert');
      var msg = document.getElementById('runtime-alert-msg');
      if (msg) msg.textContent = 'ファイルの読み込みに失敗しました。再読み込みしてください。';
      if (box) box.classList.remove('hidden');
    };
    document.body.appendChild(s);
  }

  loadNext(0);
})();
