// =============================================================================
// メインアプリケーションファイル
// =============================================================================

function init() {
    selectedAnimals = [null, null];
    isProfileActive = false;
    isSending = false;
    isAutoActive = false;
    turnCount = 0;
    currentSpeaker = 0; // スピーカーもリセット
    lastMessages = ['', '']; // 最後の発言をリセット
    
    // 会話IDを完全にリセット（リセットボタンで新しい会話を開始）
    console.log('[INIT] Clearing all conversation IDs for fresh start');
    conversationIds = {}; // 全ての会話IDをクリア
    saveConversationIds(); // リセットした状態を保存
    
    clearTimeout(autoTimeout);
    
    if (elements.sendButton) {
        elements.sendButton.disabled = false;
        elements.sendButton.innerHTML = '送信';
    }
    if (elements.userInput) {
        elements.userInput.disabled = false;
    }
    
    elements.dropZones.forEach((_, i) => updateDropZone(i));
    elements.icons.forEach(el => { if (el) el.textContent = ''; });
    elements.names.forEach(el => { if (el) el.textContent = ''; });
    elements.bubbles.forEach(el => { if (el) el.textContent = ''; });
    if (elements.conversationHistory) {
        elements.conversationHistory.innerHTML = '';
    }
    
    const promptP = elements.initialPrompt?.querySelector('p');
    if (promptP) {
        promptP.textContent = 'ひみつの会話をのぞきたい動物を2匹選んでね！';
    }
    
    setElementsVisibility(true, [
        elements.initialPrompt, 
        elements.dropZoneContainer, 
        elements.selectionArea, 
        elements.resetButton
    ]);
    setElementsVisibility(false, [
        elements.mainDisplay, 
        elements.historyContainer, 
        elements.chatArea, 
        elements.profileScreen
    ]);
    
    console.log('[INIT] Application initialization completed - fresh conversation IDs');
}

// イベントリスナー設定
document.addEventListener('DOMContentLoaded', () => {
    // DOM要素を初期化
    initializeElements();
    
    // 動物ボタン
    document.querySelectorAll('.animal-draggable').forEach(btn => {
        btn.addEventListener('click', () => showProfile(btn.dataset.animalId));
        btn.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', btn.dataset.animalId);
            e.dataTransfer.effectAllowed = 'move';
        });
    });

    // ドロップゾーン
    elements.dropZones.forEach((zone, index) => {
        if (!zone) return;
        
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });
        zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            const animalId = e.dataTransfer.getData('text/plain');
            
            if (selectedAnimals[index] === animalId) return;
            
            const otherIndex = 1 - index;
            if (selectedAnimals[otherIndex] === animalId) {
                selectedAnimals[otherIndex] = null;
                updateDropZone(otherIndex);
            }
            
            selectedAnimals[index] = animalId;
            updateDropZone(index);
            updateConversationArea();
        });
    });

    // ボタン
    const backButton = document.getElementById('back-button');
    
    if (elements.resetButton) elements.resetButton.addEventListener('click', init);
    if (backButton) backButton.addEventListener('click', hideProfile);
    if (elements.sendButton) elements.sendButton.addEventListener('click', sendMessage);
    if (elements.keeperButton) elements.keeperButton.addEventListener('click', showKeeperExplanation);
    if (elements.userInput) {
        elements.userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    init();
});