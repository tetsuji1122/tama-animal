// =============================================================================
// 状態管理ファイル
// =============================================================================

// グローバル状態
let selectedAnimals = [null, null];
let isProfileActive = false;
let isSending = false;
let isAutoActive = false;
let autoTimeout;
let conversationIds = {}; // 動物ごとの個別Dify会話IDを保存
let turnCount = 0;
let currentSpeaker = 0; // 現在話している動物のインデックス（0 or 1）
let lastMessages = ['', '']; // 各動物の最後の発言を保存（プロンプト用）

// DOM要素 - 安全に取得
const elements = {};

// 画面表示用の簡単なメッセージ追加関数（フォント対応）
function addDisplayMessage(role, name, message) {
    // 動物の最後の発言を記録（プロンプト生成用）
    if (role === 'animal') {
        const animalIndex = selectedAnimals.indexOf(name);
        if (animalIndex !== -1) {
            lastMessages[animalIndex] = message;
            console.log(`[LAST_MESSAGE] Updated for ${name}: ${message.substring(0, 50)}...`);
        }
    }
    
    // 画面に表示
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', role);
    
    if (role === 'user') {
        messageDiv.innerHTML = `<strong>あなた:</strong> ${message}`;
    } else {
        const animal = animals[name];
        const displayName = animal ? animal.name.split('（')[0] : name;
        const color = animal ? animal.color : 'text-gray-600';
        const fontClass = animal ? animal.fontClass : '';
        
        // 動物のフォントクラスを適用
        if (fontClass) {
            messageDiv.classList.add(fontClass);
        }
        
        messageDiv.innerHTML = `<strong class="${color}">${displayName}:</strong> <span class="animal-message-text ${fontClass}">${message}</span>`;
    }
    
    if (elements.conversationHistory) {
        elements.conversationHistory.appendChild(messageDiv);
        elements.conversationHistory.scrollTop = elements.conversationHistory.scrollHeight;
    }
}