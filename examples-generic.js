const { browserSync } = require('vibium')
const { saveFullPageScreenshot } = require('./lib/fullpage-screenshot')

/**
 * 汎用フルページスクリーンショットの使用例
 * どんなWebページでも使える
 */

// 例1: 任意のページのフルページスクリーンショット
async function example1() {
    const vibe = browserSync.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage']
    })
    
    console.log('Example.comにアクセス...')
    vibe.go('https://example.com')
    
    // ページ読み込み待機
    let start = Date.now()
    while (Date.now() - start < 3000) { }
    
    console.log('フルページスクリーンショット撮影...')
    await saveFullPageScreenshot(vibe, 'example-com-fullpage.png')
    
    vibe.quit()
    console.log('完了！')
}

// 例2: Wikipediaの記事をキャプチャ
async function example2() {
    const vibe = browserSync.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage']
    })
    
    console.log('Wikipediaにアクセス...')
    vibe.go('https://ja.wikipedia.org/wiki/%E6%97%A5%E6%9C%AC')
    
    let start = Date.now()
    while (Date.now() - start < 5000) { }
    
    console.log('フルページスクリーンショット撮影...')
    await saveFullPageScreenshot(vibe, 'wikipedia-japan.png', {
        scrollStep: 600,        // Wikipediaは長いのでスクロール量を増やす
        maxScreenshots: 30      // 最大30枚
    })
    
    vibe.quit()
    console.log('完了！')
}

// 例3: ニュースサイトのキャプチャ
async function example3() {
    const vibe = browserSync.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage']
    })
    
    console.log('Yahoo!ニュースにアクセス...')
    vibe.go('https://news.yahoo.co.jp/')
    
    let start = Date.now()
    while (Date.now() - start < 5000) { }
    
    console.log('フルページスクリーンショット撮影...')
    await saveFullPageScreenshot(vibe, 'yahoo-news.png', {
        scrollStep: 800,
        maxScreenshots: 10
    })
    
    vibe.quit()
    console.log('完了！')
}

// 例4: フォーム入力後のページをキャプチャ
async function example4() {
    const vibe = browserSync.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage']
    })
    
    console.log('Google検索ページにアクセス...')
    vibe.go('https://www.google.com')
    
    let start = Date.now()
    while (Date.now() - start < 3000) { }
    
    // 検索ワードを入力
    const searchBox = vibe.find('textarea[name="q"]')
    searchBox.type('Vibium browser automation')
    searchBox.type('\n')  // Enter押下
    
    // 検索結果の読み込み待機
    start = Date.now()
    while (Date.now() - start < 5000) { }
    
    console.log('検索結果のフルページスクリーンショット撮影...')
    await saveFullPageScreenshot(vibe, 'google-search-results.png')
    
    vibe.quit()
    console.log('完了！')
}

// 例5: カスタマイズされた設定
async function example5() {
    const vibe = browserSync.launch({
        headless: false,  // GUIで確認
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--start-maximized']
    })
    
    vibe.go('https://github.com')
    
    let start = Date.now()
    while (Date.now() - start < 5000) { }
    
    await saveFullPageScreenshot(vibe, 'github-homepage.png', {
        scrollStep: 450,
        maxScreenshots: 15,
        scrollDelay: 1000,      // スクロール後1秒待機（アニメーション対策）
        verbose: true
    })
    
    vibe.quit()
    console.log('完了！')
}

async function main() {
    try {
        // 使いたい例を選んで実行
        await example1()
        
    } catch (error) {
        console.error('エラー:', error)
        process.exit(1)
    }
}

main()
