const crypto = require('crypto')

/**
 * フルページスクリーンショットユーティリティ
 * Vibiumで任意のページの縦長スクリーンショットを撮影・結合
 */

/**
 * 画像のMD5ハッシュを計算
 * @param {Buffer} buffer - 画像データ
 * @returns {string} ハッシュ値
 */
function getImageHash(buffer) {
    return crypto.createHash('md5').update(buffer).digest('hex')
}

/**
 * 重複している画像を除去
 * @param {Buffer[]} screenshots - スクリーンショットの配列
 * @param {boolean} verbose - ログ出力するかどうか
 * @returns {Buffer[]} 重複を除去したスクリーンショットの配列
 */
function removeDuplicates(screenshots, verbose = true) {
    const uniqueScreenshots = []
    const seenHashes = new Set()
    
    for (let i = 0; i < screenshots.length; i++) {
        const hash = getImageHash(screenshots[i])
        
        if (!seenHashes.has(hash)) {
            uniqueScreenshots.push(screenshots[i])
            seenHashes.add(hash)
            if (verbose) {
                console.log(`  画像${i+1}: 追加 (ハッシュ: ${hash.substring(0, 8)}...)`)
            }
        } else {
            if (verbose) {
                console.log(`  画像${i+1}: スキップ（重複）`)
            }
        }
    }
    
    return uniqueScreenshots
}

/**
 * 複数のスクリーンショットを1枚の縦長画像に結合
 * @param {Buffer[]} imageBuffers - 画像データの配列
 * @param {number} scrollStep - スクロール量（ピクセル）
 * @param {string} outputPath - 出力ファイルパス
 * @param {boolean} verbose - ログ出力するかどうか
 */
async function mergeScreenshots(imageBuffers, scrollStep, outputPath, verbose = true) {
    const sharp = (await import('sharp')).default
    
    const images = await Promise.all(
        imageBuffers.map(buffer => sharp(buffer).metadata())
    )
    
    const width = images[0].width
    const height = images[0].height
    
    if (verbose) {
        console.log(`  元画像サイズ: ${width} x ${height}`)
        console.log(`  画像枚数: ${images.length}枚`)
        console.log(`  スクロール量: ${scrollStep}px`)
    }
    
    const compositeImages = []
    let currentY = 0
    
    for (let i = 0; i < imageBuffers.length; i++) {
        let cropTop = 0
        let cropHeight = height
        
        if (i > 0) {
            // 2枚目以降: スクロール分だけ新しい内容を使用
            cropTop = height - scrollStep
            cropHeight = scrollStep
        }
        
        if (verbose) {
            console.log(`  画像${i+1}: top=${cropTop}px, height=${cropHeight}px → Y位置=${currentY}px`)
        }
        
        const croppedImage = await sharp(imageBuffers[i])
            .extract({
                left: 0,
                top: cropTop,
                width: width,
                height: cropHeight
            })
            .toBuffer()
        
        compositeImages.push({
            input: croppedImage,
            top: currentY,
            left: 0
        })
        
        currentY += cropHeight
    }
    
    const totalHeight = currentY
    if (verbose) {
        console.log(`  結合後のサイズ: ${width} x ${totalHeight}`)
    }
    
    await sharp({
        create: {
            width: width,
            height: totalHeight,
            channels: 3,
            background: { r: 255, g: 255, b: 255 }
        }
    })
    .composite(compositeImages)
    .png()
    .toFile(outputPath)
}

/**
 * フルページスクリーンショットを撮影
 * @param {Object} vibe - Vibiumブラウザインスタンス
 * @param {Object} options - オプション
 * @param {number} options.scrollStep - スクロール量（デフォルト: 400px）
 * @param {number} options.maxScreenshots - 最大撮影枚数（デフォルト: 15）
 * @param {number} options.scrollDelay - スクロール後の待機時間（デフォルト: 700ms）
 * @param {boolean} options.verbose - ログ出力するかどうか（デフォルト: true）
 * @returns {Promise<Buffer[]>} スクリーンショットの配列
 */
async function captureFullPage(vibe, options = {}) {
    const {
        scrollStep = 400,
        maxScreenshots = 15,
        scrollDelay = 700,
        verbose = true
    } = options
    
    if (verbose) {
        console.log('フルページスクリーンショットを撮影中...')
    }
    
    // トップに戻る
    vibe.evaluate('window.scrollTo(0, 0)')
    let start = Date.now()
    while (Date.now() - start < 1000) { }
    
    const screenshots = []
    
    for (let i = 0; i < maxScreenshots; i++) {
        screenshots.push(vibe.screenshot())
        if (verbose) {
            console.log(`  ✓ スクリーンショット ${i+1}/${maxScreenshots}`)
        }
        
        if (i < maxScreenshots - 1) {
            vibe.evaluate(`window.scrollBy(0, ${scrollStep})`)
            start = Date.now()
            while (Date.now() - start < scrollDelay) { }
        }
    }
    
    return screenshots
}

/**
 * フルページスクリーンショットを撮影して1枚の画像として保存
 * @param {Object} vibe - Vibiumブラウザインスタンス
 * @param {string} outputPath - 出力ファイルパス
 * @param {Object} options - オプション（captureFullPageと同じ）
 */
async function saveFullPageScreenshot(vibe, outputPath, options = {}) {
    const verbose = options.verbose !== false
    const scrollStep = options.scrollStep || 400
    
    // スクリーンショット撮影
    const screenshots = await captureFullPage(vibe, options)
    
    // 重複除去
    if (verbose) {
        console.log('重複画像を除去中...')
    }
    const uniqueScreenshots = removeDuplicates(screenshots, verbose)
    if (verbose) {
        console.log(`  → ${screenshots.length}枚 → ${uniqueScreenshots.length}枚（${screenshots.length - uniqueScreenshots.length}枚削除）`)
    }
    
    // 画像結合
    if (verbose) {
        console.log('画像を結合中...')
    }
    await mergeScreenshots(uniqueScreenshots, scrollStep, outputPath, verbose)
    
    if (verbose) {
        console.log(`✓ 保存完了: ${outputPath}`)
    }
}

module.exports = {
    captureFullPage,
    saveFullPageScreenshot,
    mergeScreenshots,
    removeDuplicates,
    getImageHash
}
