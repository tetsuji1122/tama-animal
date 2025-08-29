// =============================================================================
// 会話システムファイル
// =============================================================================

function startAIConversation() {
    if (isAutoActive || !selectedAnimals[0] || !selectedAnimals[1]) return;
    
    isAutoActive = true;
    turnCount = 0;
    currentSpeaker = 0; // 最初は動物1から開始
    lastMessages = ['', '']; // 最後の発言をリセット

    function nextTurn(speakerIndex, isFirst = false) {
        if (!isAutoActive || isProfileActive) return;

        const speakerId = selectedAnimals[speakerIndex];
        const listenerId = selectedAnimals[1 - speakerIndex];
        const targetBubble = elements.bubbles[speakerIndex];
        const otherBubble = elements.bubbles[1 - speakerIndex];

        if (otherBubble) otherBubble.textContent = '';
        
        // 相手の最後の発言を取得
        const otherAnimalLastMessage = lastMessages[1 - speakerIndex] || '';
        const prompt = generatePrompt(speakerId, listenerId, isFirst, otherAnimalLastMessage);

        callDifyAPI(speakerId, prompt, targetBubble, () => {
            // タイプライター表示完了後の処理
            console.log(`[CONVERSATION] Animal ${speakerId} finished speaking (turn ${turnCount + 1})`);
            
            turnCount++;
            currentSpeaker = 1 - speakerIndex; // 次のスピーカーを設定
            
            if (turnCount >= 6) {
                isAutoActive = false;
                // タイプライター表示完了後、少し待ってからユーザー参加メッセージ表示
                setTimeout(() => {
                    addSystemMessage(`次は${animals[selectedAnimals[currentSpeaker]].name.split('（')[0]}が答えてくれます。メッセージを送ってひみつ会議に参加しましょう！`);
                    setElementsVisibility(true, [elements.chatArea]);
                    console.log(`Auto conversation ended. Next user message will be answered by: ${selectedAnimals[currentSpeaker]}`);
                }, 1000);
            } else {
                // タイプライター表示完了後、適切な間隔で次のターン開始
                setTimeout(() => nextTurn(1 - speakerIndex), 3000); // 3秒待機（タイプライター完了 + 読む時間）
            }
        });
    }

    nextTurn(0, true); // 動物1から開始
}

function resumeConversation() {
    // 自動会話が停止している場合のみ再開
    if (!isAutoActive && selectedAnimals[0] && selectedAnimals[1]) {
        setTimeout(() => {
            if (!isAutoActive && !isSending) {
                addSystemMessage('動物たちが会話を続けています...');
                
                // 現在のスピーカーでない方の動物が反応（交互になるように）
                const reactingSpeaker = 1 - currentSpeaker;
                const speakerId = selectedAnimals[reactingSpeaker];
                const listenerId = selectedAnimals[currentSpeaker];
                const targetBubble = elements.bubbles[reactingSpeaker];
                const otherBubble = elements.bubbles[currentSpeaker];
                
                if (otherBubble) otherBubble.textContent = '';
                
                // 相手の最後の発言を取得してプロンプト生成
                const otherAnimalLastMessage = lastMessages[currentSpeaker] || '';
                const prompt = generatePrompt(speakerId, listenerId, false, otherAnimalLastMessage);
                
                callDifyAPI(speakerId, prompt, targetBubble, () => {
                    // タイプライター表示完了後の処理
                    console.log(`[RESUME] Animal ${speakerId} finished responding`);
                    currentSpeaker = reactingSpeaker; // スピーカーを更新
                    
                    // さらに会話を継続（チェーン反応）- タイプライター完了後
                    continueChainConversation();
                });
            }
        }, 4000); // 4秒後に会話継続（ユーザー入力後の間隔）
    }
}

function continueChainConversation() {
    // 50%の確率で会話を継続
    if (Math.random() > 0.5 && !isAutoActive && !isSending) {
        setTimeout(() => {
            if (!isAutoActive && !isSending) {
                // 再び反対の動物が反応
                const reactingSpeaker = 1 - currentSpeaker;
                const speakerId = selectedAnimals[reactingSpeaker];
                const listenerId = selectedAnimals[currentSpeaker];
                const targetBubble = elements.bubbles[reactingSpeaker];
                const otherBubble = elements.bubbles[currentSpeaker];
                
                if (otherBubble) otherBubble.textContent = '';
                
                // 相手の最後の発言を取得してプロンプト生成
                const otherAnimalLastMessage = lastMessages[currentSpeaker] || '';
                const prompt = generatePrompt(speakerId, listenerId, false, otherAnimalLastMessage);
                
                callDifyAPI(speakerId, prompt, targetBubble, () => {
                    // タイプライター表示完了後の処理
                    console.log(`[CHAIN] Animal ${speakerId} finished chain conversation`);
                    currentSpeaker = reactingSpeaker; // スピーカーを更新
                });
            }
        }, 5000); // 5秒後にさらに継続（前の動物の発言を読む時間も含む）
    }
}

async function sendMessage() {
    if (isSending) return;
    
    if (!elements.userInput) return;
    const message = elements.userInput.value.trim();
    if (!message) return;

    if (isAutoActive) {
        clearTimeout(autoTimeout);
        isAutoActive = false;
    }

    isSending = true;
    if (elements.sendButton) {
        elements.sendButton.disabled = true;
        elements.sendButton.innerHTML = '<div class="loading-spinner"></div>';
    }
    if (elements.userInput) {
        elements.userInput.disabled = true;
    }

    // ユーザーメッセージを画面に表示
    addMessage('user', 'あなた', message);
    if (elements.userInput) {
        elements.userInput.value = '';
    }

    // 現在のスピーカーの動物だけが回答
    const speakerId = selectedAnimals[currentSpeaker];
    const targetBubble = elements.bubbles[currentSpeaker];
    const otherBubble = elements.bubbles[1 - currentSpeaker];

    // もう一方の吹き出しをクリア
    if (otherBubble) otherBubble.textContent = '';

    console.log(`[USER_MESSAGE] Current speaker: ${currentSpeaker}, Animal: ${speakerId}`);

    // シンプルなユーザーメッセージ応答プロンプトを生成
    const otherAnimalId = selectedAnimals[1 - currentSpeaker];
    const prompt = generateResponsePrompt(speakerId, otherAnimalId, message);
    console.log(`[USER_MESSAGE] Generated prompt for ${speakerId}:`, prompt.substring(0, 100) + '...');

    await callDifyAPI(speakerId, prompt, targetBubble, () => {
        // タイプライター表示完了後の処理
        console.log(`[USER_MESSAGE] Animal ${speakerId} finished responding to user`);
        
        // 重要：次回のユーザーメッセージでは反対の動物が最初に回答
        currentSpeaker = 1 - currentSpeaker;
        console.log(`[USER_MESSAGE] Next speaker will be: ${currentSpeaker}, Animal: ${selectedAnimals[currentSpeaker]}`);
        
        isSending = false;
        if (elements.sendButton) {
            elements.sendButton.disabled = false;
            elements.sendButton.innerHTML = '送信';
        }
        if (elements.userInput) {
            elements.userInput.disabled = false;
        }

        // メッセージ送信後に会話を継続（動物同士の対話）- タイプライター完了後
        resumeConversation();
    });
}