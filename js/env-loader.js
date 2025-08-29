// =============================================================================
// 環境変数読み込みファイル
// =============================================================================

// 環境変数を読み込む関数
async function loadEnvironmentVariables() {
    try {
        let env = {};
        
        // ローカル開発環境の判定
        const isLocalDev = window.location.hostname === 'localhost' || 
                          window.location.hostname === '127.0.0.1' ||
                          window.location.protocol === 'file:';
        
        if (isLocalDev) {
            console.log('[ENV] Local development environment detected');
            
            // ローカル開発用のフォールバック値
            env = {
                DIFY_API_URL: 'https://api.dify.ai/v1/chat-messages',
                LEO_API_KEY: null,
                RAINBOW_API_KEY: null,
                KOALA_API_KEY: null,
                RHINO_API_KEY: null
            };
            
            console.warn('[ENV] Using development fallback - API keys not configured');
            console.warn('[ENV] Chat functionality will not work in local development');
            
        } else {
            console.log('[ENV] Production environment detected - loading from Netlify Functions');
            
            try {
                // Netlify Functionsから環境変数を取得
                const response = await fetch('/.netlify/functions/get-env');
                
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                
                const result = await response.json();
                
                if (result.success && result.data) {
                    env = result.data;
                    console.log('[ENV] Environment variables loaded successfully from Netlify Functions');
                } else {
                    throw new Error(result.error || 'Invalid response format');
                }
                
            } catch (fetchError) {
                console.error('[ENV] Failed to fetch from Netlify Functions:', fetchError);
                
                // フォールバック用のデフォルト値
                env = {
                    DIFY_API_URL: 'https://api.dify.ai/v1/chat-messages',
                    LEO_API_KEY: null,
                    RAINBOW_API_KEY: null,
                    KOALA_API_KEY: null,
                    RHINO_API_KEY: null
                };
                
                console.warn('[ENV] Using fallback configuration due to fetch error');
            }
        }
        
        // グローバル変数として設定
        window.ENV = env;
        
        // 環境変数の読み込み状況をログ出力
        console.log('[ENV] Environment variables status:');
        console.log('[ENV] DIFY_API_URL:', env.DIFY_API_URL ? '✓ Configured' : '✗ Not configured');
        console.log('[ENV] LEO_API_KEY:', env.LEO_API_KEY ? '✓ Configured' : '✗ Not configured');
        console.log('[ENV] RAINBOW_API_KEY:', env.RAINBOW_API_KEY ? '✓ Configured' : '✗ Not configured');
        console.log('[ENV] KOALA_API_KEY:', env.KOALA_API_KEY ? '✓ Configured' : '✗ Not configured');
        console.log('[ENV] RHINO_API_KEY:', env.RHINO_API_KEY ? '✓ Configured' : '✗ Not configured');
        
        // APIキーの設定状況をチェック
        const missingKeys = [];
        if (!env.LEO_API_KEY) missingKeys.push('LEO_API_KEY');
        if (!env.RAINBOW_API_KEY) missingKeys.push('RAINBOW_API_KEY');
        if (!env.KOALA_API_KEY) missingKeys.push('KOALA_API_KEY');
        if (!env.RHINO_API_KEY) missingKeys.push('RHINO_API_KEY');
        
        if (missingKeys.length > 0) {
            if (isLocalDev) {
                console.warn('[ENV] Development mode: API keys not configured (this is normal for local development)');
            } else {
                console.warn('[ENV] Missing API keys:', missingKeys.join(', '));
                console.warn('[ENV] Please configure these keys in Netlify environment variables');
            }
        } else {
            console.log('[ENV] All API keys are configured ✓');
        }
        
    } catch (error) {
        console.error('[ENV] Failed to load environment variables:', error);
        
        // フォールバック用のデフォルト値
        window.ENV = {
            DIFY_API_URL: 'https://api.dify.ai/v1/chat-messages',
            LEO_API_KEY: null,
            RAINBOW_API_KEY: null,
            KOALA_API_KEY: null,
            RHINO_API_KEY: null
        };
        
        console.warn('[ENV] Using fallback configuration due to error');
    }
}

// 環境変数の読み込み状況を確認する関数
function checkEnvironmentVariables() {
    if (!window.ENV) {
        console.error('[ENV] Environment variables not loaded');
        return false;
    }
    
    const requiredKeys = ['LEO_API_KEY', 'RAINBOW_API_KEY', 'KOALA_API_KEY', 'RHINO_API_KEY'];
    const missingKeys = requiredKeys.filter(key => !window.ENV[key]);
    
    if (missingKeys.length > 0) {
        const isLocalDev = window.location.hostname === 'localhost' || 
                          window.location.hostname === '127.0.0.1' ||
                          window.location.protocol === 'file:';
        
        if (isLocalDev) {
            console.warn('[ENV] Development mode: Some API keys are missing (this is normal for local development)');
            return true; // 開発環境では警告のみ
        } else {
            console.error('[ENV] Missing required environment variables:', missingKeys);
            return false;
        }
    }
    
    console.log('[ENV] All required environment variables are available ✓');
    return true;
}

// 特定のAPIキーを取得する関数
function getEnvironmentVariable(key) {
    if (!window.ENV) {
        console.error('[ENV] Environment variables not loaded');
        return null;
    }
    
    return window.ENV[key] || null;
}

// ページ読み込み時に環境変数を読み込み
document.addEventListener('DOMContentLoaded', loadEnvironmentVariables);

// グローバル関数として公開
window.checkEnvironmentVariables = checkEnvironmentVariables;
window.getEnvironmentVariable = getEnvironmentVariable;
