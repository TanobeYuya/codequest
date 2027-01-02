/**
 * CodeQuest（仮）ブートローダー（v0.26）
 * --------------------------------------------------------------------
 * 【何のために外部ファイル化しているか】
 *   index.html に直接 <script>...</script>（インラインスクリプト）を書くと、
 *   CSP の `script-src 'self'` と衝突して XSS 防御が弱くなる。
 *   外部ファイル `js/boot.js` にまとめることで、高いセキュリティを維持しつつ
 *   キャッシュ対策（?t=タイムスタンプ）付きの順次読み込みを実現している。
 */
(function () {
  // ページ読込時刻をクエリパラメータに付け、ブラウザの古いキャッシュ参照を防ぐ
  var bust = Date.now();
  var link = document.getElementById('app-stylesheet');
  if (link) {
    link.href = 'css/style.css?t=' + bust;
  }

  // 強制再読み込みボタンの配線
  // file:// 直開き時は origin が文字列 "null" になるため、href ベースへ安全にフォールバックする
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

  // 依存関係を壊さないよう、土台 → データ → アチーブメント → 共通UI → メインロジック の順に直列読込する
  var scripts = [
    'js/assets.js',
    'js/sound.js',
    'js/score.js',
    'data/puzzles.js',
    'data/puzzles-bootstrap.js',
    'data/boss.js',
    'data/story.js',
    'js/achievements.js',
    'js/inspector.js',
    'js/main.js'
  ];

  // 再帰的に1ファイルずつ <script> を差し込み、onload 後に次を読み込む
  function loadNext(index) {
    if (index >= scripts.length) return;
    var s = document.createElement('script');
    s.src = scripts[index] + '?t=' + bust;
    s.onload = function () {
      loadNext(index + 1);
    };
    s.onerror = function () {
      // 読み込み失敗時は内部パスを出さず、利用者向けの案内だけを表示する
      var box = document.getElementById('runtime-alert');
      var msg = document.getElementById('runtime-alert-msg');
      if (msg) msg.textContent = 'ファイルの読み込みに失敗しました。再読み込みしてください。';
      if (box) box.classList.remove('hidden');
    };
    document.body.appendChild(s);
  }

  loadNext(0);
})();
