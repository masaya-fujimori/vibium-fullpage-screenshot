const { browserSync } = require('vibium')
const { saveFullPageScreenshot } = require('./fullpage-screenshot')

/**
 * Yahoo乗換案内で経路を検索してスクリーンショットを保存
 * @param {string} from - 出発駅
 * @param {string} to - 到着駅
 * @param {string} outputPath - 出力ファイルパス
 * @param {Object} options - オプション
 * @param {boolean} options.headless - ヘッドレスモードで実行（デフォルト: true）
 * @param {number} options.waitTime - ページ読み込み待機時間（デフォルト: 8000ms）
 * @param {boolean} options.verbose - ログ出力するかどうか（デフォルト: true）
 * @returns {Promise<void>}
 */
async function searchRoute(from, to, outputPath, options = {}) {
    const {
        headless = true,
        waitTime = 8000,
        verbose = true,
        ...screenshotOptions
    } = options
    
    if (verbose) {
        console.log('=== Yahoo乗換案内で経路検索 ===')
        console.log(`出発: ${from}`)
        console.log(`到着: ${to}\n`)
    }
    
    try {
        const vibe = browserSync.launch({
            headless: headless,
            args: ['--no-sandbox', '--disable-dev-shm-usage']
        })
        
        // 検索URLを構築
        const fromEncoded = encodeURIComponent(from)
        const toEncoded = encodeURIComponent(to)
        const searchUrl = `https://transit.yahoo.co.jp/search/result?from=${fromEncoded}&to=${toEncoded}`
        
        if (verbose) {
            console.log('1. 検索URLに直接アクセス...')
            console.log(`   ${searchUrl}\n`)
        }
        vibe.go(searchUrl)
        
        if (verbose) {
            console.log(`2. 検索結果を待機中（${waitTime/1000}秒）...`)
        }
        let start = Date.now()
        while (Date.now() - start < waitTime) { }
        
        if (verbose) {
            console.log('3. フルページスクリーンショット撮影開始...\n')
        }
        
        // フルページスクリーンショット撮影
        await saveFullPageScreenshot(vibe, outputPath, {
            verbose: verbose,
            ...screenshotOptions
        })
        
        vibe.quit()
        
        if (verbose) {
            console.log('\n=== 完了！ ===')
        }
        
    } catch (error) {
        console.error('\n❌ エラーが発生しました:')
        console.error('メッセージ:', error.message)
        console.error('スタック:', error.stack)
        throw error
    }
}

module.exports = {
    searchRoute
}
