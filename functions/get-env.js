// =============================================================================
// Netlify Function: 環境変数取得
// =============================================================================

exports.handler = async function(event, context) {
    // CORS対応
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };

    // OPTIONSリクエスト（プリフライト）の処理
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: headers,
            body: ''
        };
    }

    try {
        // 環境変数を取得
        const env = {
            DIFY_API_URL: process.env.DIFY_API_URL || 'https://api.dify.ai/v1/chat-messages',
            LEO_API_KEY: process.env.LEO_API_KEY,
            RAINBOW_API_KEY: process.env.RAINBOW_API_KEY,
            KOALA_API_KEY: process.env.KOALA_API_KEY,
            RHINO_API_KEY: process.env.RHINO_API_KEY
        };

        // ログ出力（デバッグ用）
        console.log('[FUNCTION] Environment variables requested');
        console.log('[FUNCTION] DIFY_API_URL:', env.DIFY_API_URL ? '✓' : '✗');
        console.log('[FUNCTION] LEO_API_KEY:', env.LEO_API_KEY ? '✓' : '✗');
        console.log('[FUNCTION] RAINBOW_API_KEY:', env.RAINBOW_API_KEY ? '✓' : '✗');
        console.log('[FUNCTION] KOALA_API_KEY:', env.KOALA_API_KEY ? '✓' : '✗');
        console.log('[FUNCTION] RHINO_API_KEY:', env.RHINO_API_KEY ? '✓' : '✗');

        // 成功レスポンス
        return {
            statusCode: 200,
            headers: headers,
            body: JSON.stringify({
                success: true,
                data: env,
                timestamp: new Date().toISOString()
            })
        };

    } catch (error) {
        console.error('[FUNCTION] Error loading environment variables:', error);

        // エラーレスポンス
        return {
            statusCode: 500,
            headers: headers,
            body: JSON.stringify({
                success: false,
                error: 'Failed to load environment variables',
                message: error.message,
                timestamp: new Date().toISOString()
            })
        };
    }
};
