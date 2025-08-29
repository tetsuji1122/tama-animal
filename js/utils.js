// =============================================================================
// ユーティリティ関数
// =============================================================================

function getAPIKey(animalId) {
    const apiKey = ANIMAL_API_KEYS[animalId];
    if (!apiKey || apiKey.includes('YOUR_')) {
        throw new Error(`${animals[animalId]?.name || animalId}のAPI Keyが設定されていません。ANIMAL_API_KEYSオブジェクトで設定してください。`);
    }
    return apiKey;
}

function normalizeText(text) {
    return text.replace(/\s+/g, ' ').trim();
}

function setElementsVisibility(visible, elementArrays) {
    if (!Array.isArray(elementArrays)) {
        elementArrays = [elementArrays];
    }
    
    elementArrays.forEach(arr => {
        if (!Array.isArray(arr)) {
            arr = [arr];
        }
        arr.forEach(el => {
            if (el && el.classList) {
                if (visible) {
                    el.classList.remove('hidden');
                } else {
                    el.classList.add('hidden');
                }
            }
        });
    });
}

// DOM要素初期化
function initializeElements() {
    elements.body = document.body;
    elements.bubbles = [
        document.getElementById('animal1-bubble')?.querySelector('p'), 
        document.getElementById('animal2-bubble')?.querySelector('p')
    ].filter(el => el);
    elements.icons = [
        document.getElementById('display-animal1-icon'), 
        document.getElementById('display-animal2-icon')
    ].filter(el => el);
    elements.names = [
        document.getElementById('display-animal1-name'), 
        document.getElementById('display-animal2-name')
    ].filter(el => el);
    elements.clickables = [
        document.getElementById('clickable-animal1'), 
        document.getElementById('clickable-animal2')
    ].filter(el => el);
    elements.conversationHistory = document.getElementById('conversation-history');
    elements.initialPrompt = document.getElementById('initial-prompt');
    elements.mainDisplay = document.getElementById('main-dialogue-display');
    elements.historyContainer = document.getElementById('conversation-history-container');
    elements.dropZoneContainer = document.querySelector('.drop-zone-container');
    elements.selectionArea = document.querySelector('.selection-area');
    elements.modeArea = document.querySelector('.mode-select-area');
    elements.chatArea = document.getElementById('chat-input-area');
    elements.userInput = document.getElementById('user-input');
    elements.sendButton = document.getElementById('send-button');
    elements.keeperButton = document.getElementById('keeper-button');
    elements.voiceButton = document.getElementById('voice-button');
    elements.clearButton = document.getElementById('clear-input-button');
    elements.voiceStatus = document.getElementById('voice-status');
    elements.profileScreen = document.getElementById('animal-profile-screen');
    elements.profileName = document.getElementById('profile-name');
    elements.profileIcon = document.getElementById('profile-icon');
    elements.profileDescription = document.getElementById('profile-description');
    elements.profileFact = document.getElementById('profile-fact');
    elements.dropZones = [
        document.getElementById('drop-zone-0'), 
        document.getElementById('drop-zone-1')
    ].filter(el => el);
    elements.resetButton = document.getElementById('reset-selection-button');
}

// シンプルなプロンプト生成（相手の発言を含む）- 生態情報付き
function generatePrompt(speakerId, listenerId, isFirst = false, otherAnimalLastMessage = '') {
    const speaker = animals[speakerId];
    const listener = animals[listenerId];
    
    if (isFirst) {
        // 最初の挨拶でのみ生態情報を含める（100%の確率）
        const ecologyTopics = [
            '好きな食べ物や普段食べているもの',
            '住んでいる場所や環境',
            '普段の行動や生活習慣',
            '得意なことや特技',
            '1日の過ごし方'
        ];
        
        const randomTopic = ecologyTopics[Math.floor(Math.random() * ecologyTopics.length)];
        const ecologyPrompt = `挨拶の際に、自分の${randomTopic}について簡潔に話してください。`;
        
        return `多摩動物公園で${speaker.name.split('（')[0]}と${listener.name.split('（')[0]}がひみつの会議で会話しています。最初の挨拶をしてください。${ecologyPrompt}`;
    } else {
        // 2回目以降は自然な会話のみ（生態情報なし）
        return `多摩動物公園で${speaker.name.split('（')[0]}と${listener.name.split('（')[0]}がひみつの会議で会話しています。

${listener.name.split('（')[0]}が「${otherAnimalLastMessage}」と言いました。

これに対して自然に反応してください。短めに、親しみやすく答えてください。`;
    }
}

// シンプルなユーザー応答プロンプト生成 - 生態情報付き
function generateResponsePrompt(speakerId, otherAnimalId, userMessage) {
    const speaker = animals[speakerId];
    const other = animals[otherAnimalId];
    
    // ユーザーメッセージへの応答では生態情報を含める（70%の確率）
    const ecologyTopics = [
        '好きな食べ物や普段食べているもの',
        '住んでいる場所や環境',  
        '普段の行動や生活習慣',
        '得意なことや特技',
        '1日の過ごし方',
        '家族や仲間との関係',
        '季節による行動の変化'
    ];
    
    const includeEcology = Math.random() < 0.7; // 70%の確率
    const randomTopic = ecologyTopics[Math.floor(Math.random() * ecologyTopics.length)];
    
    const ecologyPrompt = includeEcology ? 
        `答える際に、自分の${randomTopic}について簡潔に触れてください。` : '';
    
    return `多摩動物公園で${speaker.name.split('（')[0]}と${other.name.split('（')[0]}がひみつの会議で来園者と会話しています。

来園者が「${userMessage}」と言いました。

これに対して親しみやすく答えてください。${ecologyPrompt}`;
}