import { sm4 } from 'sm-crypto'

/**
 * =============================
 *  固定配置（与后端保持一致）
 * =============================
 */

// 密钥
const KEY_BASE64 = 'MxZyhAEbKd85Zkfia1ewlw=='

// IV
const IV_STR = 'fa5b1a8f91ea426d'

function base64ToBytes(base64) {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i)
    }
    return bytes
}

function bytesToHex(bytes) {
    return Array.from(bytes)
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
}

function hexToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2)
    for (let i = 0; i < hex.length; i += 2) {
        bytes[i / 2] = parseInt(hex.substr(i, 2), 16)
    }
    return bytes
}

function bytesToBase64(bytes) {
    let binary = ''
    bytes.forEach(b => (binary += String.fromCharCode(b)))
    return btoa(binary)
}

function getJavaDefaultIvHex() {
    const bytes = new Uint8Array(16)
    for (let i = 0; i < 16; i++) {
        bytes[i] = IV_STR.charCodeAt(i)
    }
    return bytesToHex(bytes)
}

/**
 * SM4 加密
 * @param {string} plainText 明文
 * @returns {string} Base64 密文
 */
export function sm4Encrypt(plainText) {
    const keyHex = bytesToHex(base64ToBytes(KEY_BASE64))
    const ivHex = getJavaDefaultIvHex()

    const cipherHex = sm4.encrypt(plainText, keyHex, {
        mode: 'cbc',
        iv: ivHex
        // padding: true // PKCS7Padding
    })

    return bytesToBase64(hexToBytes(cipherHex))
}

/**
 * SM4 解密
 * @param {string} cipherBase64 Base64 密文
 * @returns {string} 明文
 */
export function sm4Decrypt(cipherBase64) {
    const keyHex = bytesToHex(base64ToBytes(KEY_BASE64))
    const ivHex = getJavaDefaultIvHex()

    const cipherHex = bytesToHex(base64ToBytes(cipherBase64))

    return sm4.decrypt(cipherHex, keyHex, {
        mode: 'cbc',
        iv: ivHex
        // padding: true // PKCS7Padding
    })
}


/**
 * SM4 测试用例
 * @param {string}
 */

/*
handleSM() {
    try {
        const encrypted = sm4Encrypt('13381692481')
        console.log('加密(Base64):', encrypted)

        const decrypted = sm4Decrypt(encrypted)
        console.log('解密:', decrypted)
    } catch (e) {
        console.error('SM4 异常:', e)
    }
}
*/
