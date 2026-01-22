# Vibium フルページスクリーンショット ユーティリティ

Vibiumを使った高品質なフルページスクリーンショット機能を提供します。

## 特徴

✅ **複数画像を自動結合** - スクロールしながら撮影した複数のスクリーンショットを1枚の縦長画像に結合  
✅ **重複自動除去** - ページ最下部での重複画像を自動検出・除去  
✅ **精密な継ぎ目** - スクロール量と切り取り位置を正確に計算し、綺麗に繋がる  
✅ **Yahoo乗換案内対応** - 経路検索の専用モジュール付き  
✅ **汎用性** - どんなWebページでも使用可能

## インストール

```bash
npm install vibium sharp
```

## 必要な依存関係（WSL環境）

WSL環境でChromeを動かすために必要なライブラリ：

```bash
sudo apt update
sudo apt install -y libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2
```

日本語フォント（日本語サイトをキャプチャする場合）：

```bash
sudo apt install -y fonts-noto-cjk fonts-noto-cjk-extra
```

## 使い方

### 1. Yahoo乗換案内（シンプル）

```javascript
const { searchRoute } = require('./lib/yahoo-route')

// 葛西駅から八丁堀駅までの経路をキャプチャ
await searchRoute('葛西', '八丁堀', 'route.png')
```

### 2. Yahoo乗換案内（オプション指定）

```javascript
await searchRoute('東京', '大阪', 'route-tokyo-osaka.png', {
    scrollStep: 500,        // スクロール量（px）
    maxScreenshots: 20,     // 最大撮影枚数
    waitTime: 10000,        // ページ読み込み待機時間（ms）
    headless: true,         // ヘッドレスモード
    verbose: true           // ログ出力
})
```

### 3. 汎用フルページスクリーンショット

```javascript
const { browserSync } = require('vibium')
const { saveFullPageScreenshot } = require('./lib/fullpage-screenshot')

const vibe = browserSync.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
})

vibe.go('https://example.com')

// ページ読み込み待機
let start = Date.now()
while (Date.now() - start < 3000) { }

// フルページスクリーンショット撮影
await saveFullPageScreenshot(vibe, 'output.png', {
    scrollStep: 400,        // スクロール量（デフォルト: 400）
    maxScreenshots: 15,     // 最大撮影枚数（デフォルト: 15）
    scrollDelay: 700,       // スクロール後の待機時間（デフォルト: 700ms）
    verbose: true           // ログ出力（デフォルト: true）
})

vibe.quit()
```

### 4. 複数の経路を一括取得

```javascript
const routes = [
    { from: '葛西', to: '八丁堀', output: 'route1.png' },
    { from: '東京', to: '品川', output: 'route2.png' },
    { from: '新宿', to: '池袋', output: 'route3.png' }
]

for (const route of routes) {
    await searchRoute(route.from, route.to, route.output)
}
```

## ファイル構成

```
.
├── lib/
│   ├── fullpage-screenshot.js  # 汎用フルページスクリーンショット機能
│   └── yahoo-route.js          # Yahoo乗換案内専用モジュール
├── examples.js                 # Yahoo乗換案内の使用例
├── examples-generic.js         # 汎用スクリーンショットの使用例
└── README.md                   # このファイル
```

## API リファレンス

### `saveFullPageScreenshot(vibe, outputPath, options)`

フルページスクリーンショットを撮影して保存

**パラメータ:**
- `vibe` - Vibiumブラウザインスタンス
- `outputPath` - 出力ファイルパス
- `options` (オプション)
  - `scrollStep` - スクロール量（デフォルト: 400）
  - `maxScreenshots` - 最大撮影枚数（デフォルト: 15）
  - `scrollDelay` - スクロール後の待機時間（デフォルト: 700ms）
  - `verbose` - ログ出力（デフォルト: true）

### `searchRoute(from, to, outputPath, options)`

Yahoo乗換案内で経路を検索してスクリーンショット保存

**パラメータ:**
- `from` - 出発駅
- `to` - 到着駅
- `outputPath` - 出力ファイルパス
- `options` (オプション)
  - `headless` - ヘッドレスモード（デフォルト: true）
  - `waitTime` - ページ読み込み待機時間（デフォルト: 8000ms）
  - `verbose` - ログ出力（デフォルト: true）
  - その他 `saveFullPageScreenshot` のオプション

## 実行例

```bash
# Yahoo乗換案内の例を実行
node examples.js

# 汎用スクリーンショットの例を実行
node examples-generic.js
```

## トラブルシューティング

### 文字化けする場合

日本語フォントをインストールしてください：

```bash
sudo apt install -y fonts-noto-cjk fonts-noto-cjk-extra
```

### ブラウザが起動しない場合

必要なライブラリをインストールしてください：

```bash
sudo apt install -y libnss3 libnspr4 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libasound2
```

### 継ぎ目が不自然な場合

`scrollStep` の値を調整してください：

```javascript
await saveFullPageScreenshot(vibe, 'output.png', {
    scrollStep: 450  // 値を変更してテスト
})
```

## ライセンス

MIT

## 作成背景

WSL環境でVibiumを使用し、Yahoo乗換案内の経路検索結果を1枚の画像として保存するために開発されました。
