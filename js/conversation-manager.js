// =============================================================================
// 会話ID管理ファイル
// =============================================================================

// 固定conversation_ID（テスト用）
const FIXED_CONVERSATION_IDS = {
};

function saveConversationIds() {
    try {
        const saveData = {
            conversationIds: conversationIds,
            selectedAnimals: selectedAnimals,
            timestamp: Date.now()
        };
        localStorage.setItem('tamazoo-conversations', JSON.stringify(saveData));
        console.log('[STORAGE] Conversation IDs saved:', saveData);
    } catch (e) {
        console.log('[STORAGE] Failed to save conversation IDs:', e);
    }
}

function loadConversationIds() {
    try {
        const savedData = localStorage.getItem('tamazoo-conversations');
        if (savedData) {
            const data = JSON.parse(savedData);
            conversationIds = data.conversationIds || {};
            console.log('[STORAGE] Conversation IDs loaded from storage:', data);
        }
        
        // 固定IDを強制的に設定（ストレージの値を上書き）
        Object.keys(FIXED_CONVERSATION_IDS).forEach(animalId => {
            const oldId = conversationIds[animalId];
            conversationIds[animalId] = FIXED_CONVERSATION_IDS[animalId];
            if (oldId !== FIXED_CONVERSATION_IDS[animalId]) {
                console.log(`[FIXED_ID] OVERRIDING stored ID for ${animalId}: "${oldId}" → "${FIXED_CONVERSATION_IDS[animalId]}"`);
            } else {
                console.log(`[FIXED_ID] Set fixed conversation ID for ${animalId}: ${FIXED_CONVERSATION_IDS[animalId]}`);
            }
        });
        
        return true;
    } catch (e) {
        console.log('[STORAGE] Failed to load conversation IDs:', e);
    }
    return false;
}

function getOrCreateConversationId(animalId) {
    console.log(`[GET_ID] Called for ${animalId}, current stored ID: ${conversationIds[animalId]}`);
    
    // 固定IDが設定されている場合は常にそれを使用
    if (FIXED_CONVERSATION_IDS[animalId]) {
        const fixedId = FIXED_CONVERSATION_IDS[animalId];
        
        // 現在保存されているIDが固定IDと異なる場合は修正
        if (conversationIds[animalId] !== fixedId) {
            console.warn(`[GET_ID] MISMATCH DETECTED for ${animalId}: stored="${conversationIds[animalId]}" vs fixed="${fixedId}"`);
            conversationIds[animalId] = fixedId;
            saveConversationIds();
            console.log(`[GET_ID] CORRECTED to fixed ID for ${animalId}: ${fixedId}`);
        }
        
        console.log(`[GET_ID] Returning FIXED ID for ${animalId}: ${fixedId}`);
        return fixedId;
    }
    
    // 既存のconversation_idがある場合はそれを使用
    if (conversationIds[animalId] && conversationIds[animalId].trim() !== '') {
        console.log(`[GET_ID] Using existing ID for ${animalId}: ${conversationIds[animalId]}`);
        return conversationIds[animalId];
    }
    
    console.log(`[GET_ID] No existing ID for ${animalId}, will create new conversation`);
    return null;
}

function setConversationId(animalId, conversationId) {
    console.log(`[SET_ID] Called for ${animalId} with ID: ${conversationId}`);
    
    if (!conversationId || conversationId.trim() === '') {
        console.warn(`[SET_ID] Invalid conversation ID for ${animalId}:`, conversationId);
        return;
    }
    
    // 固定IDが設定されている場合は変更を拒否
    if (FIXED_CONVERSATION_IDS[animalId]) {
        if (conversationId !== FIXED_CONVERSATION_IDS[animalId]) {
            console.warn(`[SET_ID] BLOCKED: Attempted to change fixed ID for ${animalId}`);
            console.warn(`[SET_ID] Attempted: "${conversationId}"`);
            console.warn(`[SET_ID] Fixed:     "${FIXED_CONVERSATION_IDS[animalId]}"`);
            console.warn(`[SET_ID] STACK TRACE:`, new Error().stack);
            return;
        } else {
            console.log(`[SET_ID] Confirmed fixed ID for ${animalId}: ${conversationId}`);
            return;
        }
    }
    
    const previousId = conversationIds[animalId];
    
    // 既に同じIDが設定されている場合は何もしない
    if (previousId === conversationId) {
        console.log(`[SET_ID] ID already set for ${animalId}: ${conversationId}`);
        return;
    }
    
    // IDが変更される場合は警告ログを出力
    if (previousId && previousId !== conversationId) {
        console.warn(`[SET_ID] WARNING: Conversation ID changed for ${animalId} from "${previousId}" to "${conversationId}"`);
    }
    
    conversationIds[animalId] = conversationId;
    saveConversationIds();
    console.log(`[SET_ID] Set conversation ID for ${animalId}: ${conversationId}`);
}

function clearConversationId(animalId) {
    console.log(`[CLEAR_ID] Called for ${animalId}`);
    
    // 固定IDが設定されている場合はクリアを拒否
    if (FIXED_CONVERSATION_IDS[animalId]) {
        console.warn(`[CLEAR_ID] BLOCKED: Cannot clear fixed ID for ${animalId}: ${FIXED_CONVERSATION_IDS[animalId]}`);
        console.warn(`[CLEAR_ID] STACK TRACE:`, new Error().stack);
        return;
    }
    
    if (conversationIds[animalId]) {
        const clearedId = conversationIds[animalId];
        delete conversationIds[animalId];
        saveConversationIds();
        console.log(`[CLEAR_ID] Cleared conversation ID for ${animalId}: ${clearedId}`);
    } else {
        console.log(`[CLEAR_ID] No conversation ID to clear for ${animalId}`);
    }
}

function initializeConversationForPair(animal1Id, animal2Id) {
    console.log(`[INIT] ===== INITIALIZING CONVERSATION PAIR =====`);
    console.log(`[INIT] Animals: ${animal1Id}, ${animal2Id}`);
    console.log(`[INIT] Fixed IDs configured:`, FIXED_CONVERSATION_IDS);
    console.log(`[INIT] Current conversation IDs in memory:`, conversationIds);
    
    // 各動物の個別conversation_idをチェック
    const id1 = getOrCreateConversationId(animal1Id);
    const id2 = getOrCreateConversationId(animal2Id);
    
    console.log(`[INIT] ${animal1Id} conversation ID: ${id1 || 'NEW CONVERSATION'} ${FIXED_CONVERSATION_IDS[animal1Id] ? '(FIXED)' : ''}`);
    console.log(`[INIT] ${animal2Id} conversation ID: ${id2 || 'NEW CONVERSATION'} ${FIXED_CONVERSATION_IDS[animal2Id] ? '(FIXED)' : ''}`);
    console.log(`[INIT] ===== INITIALIZATION COMPLETE =====`);
}

// 会話IDを完全にクリアする関数（デバッグ用）
function resetAllConversationIds() {
    console.log(`[RESET] ===== RESETTING ALL CONVERSATION IDS =====`);
    console.log(`[RESET] Before reset:`, conversationIds);
    
    // 固定ID以外をクリア
    Object.keys(conversationIds).forEach(animalId => {
        if (!FIXED_CONVERSATION_IDS[animalId]) {
            delete conversationIds[animalId];
            console.log(`[RESET] Cleared ID for ${animalId}`);
        }
    });
    
    // 固定IDを再設定
    Object.keys(FIXED_CONVERSATION_IDS).forEach(animalId => {
        conversationIds[animalId] = FIXED_CONVERSATION_IDS[animalId];
        console.log(`[RESET] Restored fixed ID for ${animalId}: ${FIXED_CONVERSATION_IDS[animalId]}`);
    });
    
    saveConversationIds();
    console.log(`[RESET] After reset:`, conversationIds);
    console.log(`[RESET] Fixed IDs maintained:`, FIXED_CONVERSATION_IDS);
    console.log(`[RESET] ===== RESET COMPLETE =====`);
}

// デバッグ用：現在の状況を出力
function debugConversationState() {
    console.log(`[DEBUG] ===== CONVERSATION STATE DEBUG =====`);
    console.log(`[DEBUG] Fixed IDs configured:`, FIXED_CONVERSATION_IDS);
    console.log(`[DEBUG] Current IDs in memory:`, conversationIds);
    console.log(`[DEBUG] LocalStorage content:`, JSON.parse(localStorage.getItem('tamazoo-conversations') || '{}'));
    console.log(`[DEBUG] Selected animals:`, selectedAnimals);
    console.log(`[DEBUG] ===== DEBUG COMPLETE =====`);
}