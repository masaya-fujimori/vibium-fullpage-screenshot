const { searchRoute } = require('./lib/yahoo-route')

/**
 * 使用例: Yahoo乗換案内で経路を検索してスクリーンショット保存
 */

// 基本的な使い方
async function example1() {
    await searchRoute('葛西', '八丁堀', 'route-kasai-hatchobori.png')
}

// オプション指定の例
async function example2() {
    await searchRoute('東京', '大阪', 'route-tokyo-osaka.png', {
        scrollStep: 500,        // スクロール量を500pxに
        maxScreenshots: 20,     // 最大20枚撮影
        waitTime: 10000,        // 10秒待機
        verbose: true           // ログ出力
    })
}

// GUIモードで動作確認
async function example3() {
    await searchRoute('新宿', '渋谷', 'route-shinjuku-shibuya.png', {
        headless: false,        // GUIモード
        verbose: true
    })
}

// 複数の経路を一括取得
async function example4() {
    const routes = [
        { from: '葛西', to: '八丁堀', output: 'route-kasai-hatchobori.png' },
        { from: '東京', to: '品川', output: 'route-tokyo-shinagawa.png' },
        { from: '新宿', to: '池袋', output: 'route-shinjuku-ikebukuro.png' }
    ]
    
    for (const route of routes) {
        console.log(`\n処理中: ${route.from} → ${route.to}`)
        await searchRoute(route.from, route.to, route.output)
    }
    
    console.log('\n全ての経路の取得が完了しました！')
}

// メイン処理
async function main() {
    try {
        // 使いたい例を選んで実行
        await example1()
        
        // 複数実行する場合:
        // await example1()
        // await example2()
        // await example4()
        
    } catch (error) {
        console.error('エラー:', error)
        process.exit(1)
    }
}

main()
