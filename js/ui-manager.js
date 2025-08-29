// =============================================================================
// UI管理ファイル
// =============================================================================

function addMessage(role, animalIdOrName, text) {
    // 単純に addDisplayMessage を呼び出すだけ
    addDisplayMessage(role, animalIdOrName, text);
}

function addSystemMessage(text) {
    if (!elements.conversationHistory) return;
    
    const msg = document.createElement('div');
    msg.classList.add('text-sm', 'text-gray-500', 'italic', 'text-center');
    msg.textContent = text;
    elements.conversationHistory.appendChild(msg);
    elements.conversationHistory.scrollTop = elements.conversationHistory.scrollHeight;
}

function addKeeperMessage(text) {
    if (!elements.conversationHistory) return;
    
    const msg = document.createElement('div');
    msg.classList.add('message', 'keeper');
    msg.innerHTML = `<strong class="${keeper.color}">${keeper.emoji} ${keeper.name}:</strong> ${text}`;
    elements.conversationHistory.appendChild(msg);
    elements.conversationHistory.scrollTop = elements.conversationHistory.scrollHeight;
}

function showKeeperExplanation() {
    if (!selectedAnimals[0] || !selectedAnimals[1]) {
        addKeeperMessage('動物を2匹選んでから解説をお聞きください。');
        return;
    }
    
    // 現在選択されている動物たちについて解説
    const animal1 = animals[selectedAnimals[0]];
    const animal2 = animals[selectedAnimals[1]];
    
    addKeeperMessage(`${animal1.name.split('（')[0]}と${animal2.name.split('（')[0]}についてご説明しますね！`);
    
    setTimeout(() => {
        const explanation1 = getKeeperExplanation(selectedAnimals[0]);
        addKeeperMessage(`【${animal1.name.split('（')[0]}について】 ${explanation1}`);
    }, 1500);
    
    setTimeout(() => {
        const explanation2 = getKeeperExplanation(selectedAnimals[1]);
        addKeeperMessage(`【${animal2.name.split('（')[0]}について】 ${explanation2}`);
    }, 3000);
    
    setTimeout(() => {
        addKeeperMessage('何か他にも聞きたいことがあれば、いつでもお声かけくださいね！');
    }, 4500);
}

function updateDropZone(index) {
    if (!elements.dropZones[index]) return;
    
    const zone = elements.dropZones[index];
    const animalId = selectedAnimals[index];
    zone.innerHTML = '';
    
    if (animalId) {
        const animal = animals[animalId];
        const display = document.createElement('div');
        display.classList.add('selected-animal-display');
        display.innerHTML = `
            <span class="emoji-icon">${animal.emoji}</span>
            <span class="animal-name-small">${animal.name.split('（')[0]}</span>
        `;
        zone.appendChild(display);
    } else {
        zone.innerHTML = '<p>ここに動物をドラッグ！</p>';
    }
}

function updateConversationArea() {
    if (isProfileActive) return;

    const [animal1Id, animal2Id] = selectedAnimals;
    
    if (animal1Id && animal2Id) {
        // 動物を選び直すたびに会話IDをリセット
        console.log('[RESET] Clearing conversation IDs for new animal pair');
        conversationIds = {}; // 全ての会話IDをクリア
        saveConversationIds(); // リセットした状態を保存
        
        setElementsVisibility(false, [
            elements.initialPrompt, 
            elements.dropZoneContainer, 
            elements.selectionArea
        ]);
        setElementsVisibility(true, [
            elements.mainDisplay, 
            elements.historyContainer
        ]);

        [animal1Id, animal2Id].forEach((id, i) => {
            const animal = animals[id];
            if (elements.icons[i]) elements.icons[i].textContent = animal.emoji;
            if (elements.names[i]) elements.names[i].textContent = animal.name;
            if (elements.clickables[i]) {
                elements.clickables[i].onclick = () => showProfile(id);
            }
        });

        if (elements.conversationHistory) {
            elements.conversationHistory.innerHTML = '';
        }
        addSystemMessage('動物たちのひみつ会議が始まります...');
        
        // 会話IDを初期化（新しいペアなので新規会話として開始）
        initializeConversationForPair(animal1Id, animal2Id);
        
        startAIConversation();
    } else {
        setElementsVisibility(true, [
            elements.initialPrompt, 
            elements.dropZoneContainer, 
            elements.selectionArea
        ]);
        setElementsVisibility(false, [
            elements.mainDisplay, 
            elements.historyContainer, 
            elements.chatArea
        ]);
        if (elements.conversationHistory) {
            elements.conversationHistory.innerHTML = '';
        }
    }
}

function showProfile(animalId) {
    isProfileActive = true;
    if (isAutoActive) {
        clearTimeout(autoTimeout);
        isAutoActive = false;
    }

    const animal = animals[animalId];
    if (elements.profileName) elements.profileName.textContent = animal.name;
    if (elements.profileIcon) elements.profileIcon.textContent = animal.emoji;
    if (elements.profileDescription) elements.profileDescription.textContent = animal.description;
    if (elements.profileFact) {
        elements.profileFact.innerHTML = `<strong>豆知識：</strong> ${animal.fact}`;
    }

    setElementsVisibility(false, [
        elements.initialPrompt, 
        elements.mainDisplay, 
        elements.historyContainer, 
        elements.dropZoneContainer, 
        elements.selectionArea, 
        elements.resetButton, 
        elements.chatArea
    ]);
    
    if (elements.profileScreen) {
        elements.profileScreen.classList.remove('hidden');
        elements.profileScreen.style.display = 'flex';
    }
}

function hideProfile() {
    isProfileActive = false;
    if (elements.profileScreen) {
        elements.profileScreen.classList.add('hidden');
        elements.profileScreen.style.display = 'none';
    }
    
    setElementsVisibility(true, [
        elements.initialPrompt, 
        elements.dropZoneContainer, 
        elements.selectionArea, 
        elements.resetButton
    ]);
    updateConversationArea();
}