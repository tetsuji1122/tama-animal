// =============================================================================
// API通信ファイル - タイプライター効果付き
// =============================================================================

// 固定user ID
const FIXED_USER_ID = 'tamazoo-user-fixed';

// タイプライター効果の設定
const TYPEWRITER_SPEED = 50; // ミリ秒（数値が小さいほど早い）
const TYPEWRITER_PAUSE_ON_PUNCTUATION = 200; // 句読点での停止時間

async function callDifyAPI(animalId, message, targetBubble, onComplete) {
    try {
        const apiKey = getAPIKey(animalId);
        
        // Promiseでタイプライター完了を待つ
        await new Promise((resolve, reject) => {
            sendAPIRequest(animalId, message, targetBubble, apiKey, false, resolve, reject);
        });
        
        // タイプライター表示が完了してからonCompleteを呼び出し
        console.log(`[API_COMPLETE] Animal: ${animalId}, API call and typewriter completed`);
        onComplete();
        
    } catch (error) {
        console.error("API Error:", error);
        const errorMsg = error.message === 'TIMEOUT' ? 'タイムアウトしました（60秒）' : 
                        error.message.includes('Failed to fetch') ? 'CORS エラー: Chrome拡張機能「CORS Unblock」を使用してください' : 
                        error.message.includes('API Key') ? error.message :
                        `エラー: ${error.message}`;
        if (targetBubble) {
            targetBubble.textContent = errorMsg;
        }
        onComplete();
    }
}

async function sendAPIRequest(animalId, message, targetBubble, apiKey, isRetry = false, resolve = null, reject = null) {
    // 該当動物の個別conversation_idを取得
    let conversationId = getOrCreateConversationId(animalId);
    
    const payload = {
        inputs: {},
        query: message,
        response_mode: 'streaming',
        user: FIXED_USER_ID  // 固定のuser ID
    };
    
    // conversation_idがある場合のみ送信（リトライ時は必ず新規作成）
    if (!isRetry && conversationId) {
        payload.conversation_id = conversationId;
        console.log(`[REQUEST] Animal: ${animalId}, Using EXISTING Conversation ID: ${conversationId}`);
    } else {
        console.log(`[REQUEST] Animal: ${animalId}, Starting NEW conversation (isRetry: ${isRetry})`);
    }
    
    console.log(`[REQUEST] Animal: ${animalId}, User ID: ${FIXED_USER_ID}`);
    console.log(`[REQUEST] Animal: ${animalId}, Query: "${message.substring(0, 150)}${message.length > 150 ? '...' : ''}"`);
    console.log(`[REQUEST] Animal: ${animalId}, Full Payload:`, JSON.stringify(payload, null, 2));

    if (targetBubble) {
        targetBubble.innerHTML = '思考中<span class="streaming-cursor">|</span>';
    }

    try {
        const response = await Promise.race([
            fetch(DIFY_API_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'Accept': 'text/event-stream'
                },
                body: JSON.stringify(payload)
            }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('TIMEOUT')), 60000))
        ]);

        console.log(`[RESPONSE] Animal: ${animalId}, Status: ${response.status} ${response.statusText}`);
        console.log(`[RESPONSE] Animal: ${animalId}, Headers:`, Object.fromEntries(response.headers.entries()));

        if (!response.ok) {
            let errorDetails = `HTTP ${response.status}`;
            try {
                const errorText = await response.text();
                console.error(`[ERROR] Animal: ${animalId}, Response Body:`, errorText);
                
                // JSONエラーレスポンスを解析
                try {
                    const errorData = JSON.parse(errorText);
                    errorDetails = errorData.message || errorData.error || errorDetails;
                    console.error(`[ERROR] Animal: ${animalId}, Parsed Error:`, errorData);
                } catch (parseError) {
                    errorDetails = errorText.substring(0, 200);
                    console.error(`[ERROR] Animal: ${animalId}, Raw Error Text:`, errorDetails);
                }
            } catch (e) {
                console.error(`[ERROR] Animal: ${animalId}, Failed to read error response:`, e);
            }
            
            // Conversation関連エラーまたは400/404エラーの場合、会話IDをリセットして再試行
            if (!isRetry && (
                errorDetails.includes('Conversation Not Exists') || 
                errorDetails.includes('conversation') ||
                errorDetails.includes('not found') ||
                response.status === 400 || 
                response.status === 404
            )) {
                console.log(`[ERROR] Animal: ${animalId}, Conversation error detected (${response.status}), clearing conversation ID and retrying...`);
                console.log(`[ERROR] Animal: ${animalId}, Current stored conversation IDs:`, conversationIds);
                
                // 該当動物の会話IDをクリア
                clearConversationId(animalId);
                
                // 新しい会話として再試行
                console.log(`[RETRY] Animal: ${animalId}, Retrying with new conversation...`);
                return await sendAPIRequest(animalId, message, targetBubble, apiKey, true, resolve, reject);
            }
            
            const error = new Error(`${animals[animalId]?.name || animalId}: ${errorDetails}`);
            if (reject) reject(error);
            throw error;
        }

        // ストリーミング処理（タイプライター完了までPromiseで待機）
        await processStreamingResponseWithPromise(response, animalId, targetBubble, resolve, reject);
        
    } catch (error) {
        if (reject) reject(error);
        throw error;
    }
}

// タイプライター効果付きの文字表示関数（Promise版）
function typewriterEffectWithPromise(targetBubble, fullText, animalId = null) {
    return new Promise((resolve) => {
        if (!targetBubble) {
            resolve();
            return;
        }
        
        // 動物のフォントクラスを適用
        if (animalId && animals[animalId] && animals[animalId].fontClass) {
            targetBubble.classList.add(animals[animalId].fontClass);
        }
        
        let currentIndex = 0;
        targetBubble.innerHTML = '';
        
        function typeNextCharacter() {
            if (currentIndex < fullText.length) {
                const char = fullText[currentIndex];
                targetBubble.innerHTML += char;
                currentIndex++;
                
                // 句読点での停止時間を長くする
                const isPunctuation = ['。', '！', '？', '、', '，', '.', '!', '?', ','].includes(char);
                const delay = isPunctuation ? TYPEWRITER_PAUSE_ON_PUNCTUATION : TYPEWRITER_SPEED;
                
                setTimeout(typeNextCharacter, delay);
            } else {
                // タイピング完了
                resolve();
            }
        }
        
        typeNextCharacter();
    });
}

async function processStreamingResponseWithPromise(response, animalId, targetBubble, resolve, reject) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';
    let lastThought = '';
    let receivedConversationId = null;

    console.log(`[STREAM] Animal: ${animalId}, Starting to process streaming response...`);

    // 最初に「思考中」表示をクリア
    if (targetBubble) {
        targetBubble.innerHTML = '';
    }

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) {
                console.log(`[STREAM] Animal: ${animalId}, Stream completed`);
                break;
            }

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (!line.startsWith('data: ')) continue;
                
                try {
                    const data = JSON.parse(line.slice(6));
                    
                    // conversation_idを受信した場合は保存（一度だけ）
                    if (data.conversation_id && !receivedConversationId) {
                        receivedConversationId = data.conversation_id;
                        console.log(`[STREAM] Animal: ${animalId}, Received conversation ID: ${receivedConversationId}`);
                    }
                    
                    // デバッグ用：受信したイベントをログ
                    if (data.event) {
                        console.log(`[STREAM] Animal: ${animalId}, Event: ${data.event}`, data.conversation_id ? `Conversation ID: ${data.conversation_id}` : '');
                    }
                    
                    if ((data.event === 'message' || data.event === 'agent_message') && data.answer) {
                        fullResponse += data.answer;
                        // ストリーミング中はリアルタイム表示せず、蓄積のみ
                    }
                    
                    if (data.event === 'agent_thought') {
                        const thought = data.thought || data.observation || data.content || '';
                        if (!thought) continue;

                        const normalized = normalizeText(thought);
                        const normalizedLast = normalizeText(lastThought);
                        const normalizedFull = normalizeText(fullResponse);

                        if (!lastThought) {
                            fullResponse = thought;
                            lastThought = thought;
                        } else if (normalized !== normalizedLast && !normalizedFull.includes(normalized)) {
                            if (normalized.startsWith(normalizedLast) && thought.length > lastThought.length) {
                                fullResponse += thought.substring(lastThought.length);
                            } else {
                                fullResponse += '\n' + thought;
                            }
                            lastThought = thought;
                        }
                        // ストリーミング中はリアルタイム表示せず、蓄積のみ
                    }

                    if (data.event === 'message_end' || data.event === 'workflow_finished') {
                        // 最終的にconversation_idを設定（ストリーム全体で受信したIDを使用）
                        const finalConversationId = data.conversation_id || receivedConversationId;
                        if (finalConversationId) {
                            setConversationId(animalId, finalConversationId);
                        } else {
                            console.warn(`[RESPONSE] Animal: ${animalId}, No conversation_id received in entire response`);
                        }
                        
                        // ストリーミング完了後にタイプライター効果で表示
                        const finalText = fullResponse || 'レスポンスが完了しました。';
                        console.log(`[TYPEWRITER] Animal: ${animalId}, Starting typewriter effect for text: "${finalText.substring(0, 50)}..."`);
                        
                        // タイプライター効果で表示（Promise版で待機）
                        await typewriterEffectWithPromise(targetBubble, finalText, animalId);
                        console.log(`[TYPEWRITER] Animal: ${animalId}, Typewriter effect completed`);
                        
                        // 表示が完了してから履歴に追加
                        if (fullResponse) {
                            console.log(`[DISPLAY] Animal: ${animalId}, Adding response to display:`, fullResponse.substring(0, 100) + '...');
                            // 画面表示のみ（サーバー側で履歴管理されるため）
                            addDisplayMessage('animal', animalId, fullResponse);
                        }
                        
                        // 完了をresolve
                        if (resolve) resolve();
                        return; // ストリーミング処理完了
                    }
                    
                } catch (parseError) {
                    if (line.slice(6).trim()) {
                        console.warn(`[STREAM] Animal: ${animalId}, Parse error:`, parseError, 'Line:', line.slice(6));
                    }
                }
            }
        }

        // ストリーミングが終了したが message_end イベントがなかった場合の処理
        if (fullResponse) {
            console.log(`[FALLBACK] Animal: ${animalId}, Using fallback typewriter effect`);
            await typewriterEffectWithPromise(targetBubble, fullResponse, animalId);
            addDisplayMessage('animal', animalId, fullResponse);
        } else {
            console.warn(`[STREAM] Animal: ${animalId}, No response content received`);
        }
        
        if (resolve) resolve();
        
    } catch (error) {
        console.error(`[STREAM_ERROR] Animal: ${animalId}, Error in streaming:`, error);
        if (reject) reject(error);
    }
}

async function processStreamingResponse(response, animalId, targetBubble) {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';
    let lastThought = '';
    let receivedConversationId = null;

    console.log(`[STREAM] Animal: ${animalId}, Starting to process streaming response...`);

    // 最初に「思考中」表示をクリア
    if (targetBubble) {
        targetBubble.innerHTML = '';
    }

    while (true) {
        const { done, value } = await reader.read();
        if (done) {
            console.log(`[STREAM] Animal: ${animalId}, Stream completed`);
            break;
        }

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
            if (!line.startsWith('data: ')) continue;
            
            try {
                const data = JSON.parse(line.slice(6));
                
                // conversation_idを受信した場合は保存（一度だけ）
                if (data.conversation_id && !receivedConversationId) {
                    receivedConversationId = data.conversation_id;
                    console.log(`[STREAM] Animal: ${animalId}, Received conversation ID: ${receivedConversationId}`);
                }
                
                // デバッグ用：受信したイベントをログ
                if (data.event) {
                    console.log(`[STREAM] Animal: ${animalId}, Event: ${data.event}`, data.conversation_id ? `Conversation ID: ${data.conversation_id}` : '');
                }
                
                if ((data.event === 'message' || data.event === 'agent_message') && data.answer) {
                    fullResponse += data.answer;
                    // ストリーミング中はリアルタイム表示せず、蓄積のみ
                }
                
                if (data.event === 'agent_thought') {
                    const thought = data.thought || data.observation || data.content || '';
                    if (!thought) continue;

                    const normalized = normalizeText(thought);
                    const normalizedLast = normalizeText(lastThought);
                    const normalizedFull = normalizeText(fullResponse);

                    if (!lastThought) {
                        fullResponse = thought;
                        lastThought = thought;
                    } else if (normalized !== normalizedLast && !normalizedFull.includes(normalized)) {
                        if (normalized.startsWith(normalizedLast) && thought.length > lastThought.length) {
                            fullResponse += thought.substring(lastThought.length);
                        } else {
                            fullResponse += '\n' + thought;
                        }
                        lastThought = thought;
                    }
                    // ストリーミング中はリアルタイム表示せず、蓄積のみ
                }

                if (data.event === 'message_end' || data.event === 'workflow_finished') {
                    // 最終的にconversation_idを設定（ストリーム全体で受信したIDを使用）
                    const finalConversationId = data.conversation_id || receivedConversationId;
                    if (finalConversationId) {
                        setConversationId(animalId, finalConversationId);
                    } else {
                        console.warn(`[RESPONSE] Animal: ${animalId}, No conversation_id received in entire response`);
                    }
                    
                    // ストリーミング完了後にタイプライター効果で表示
                    const finalText = fullResponse || 'レスポンスが完了しました。';
                    console.log(`[TYPEWRITER] Animal: ${animalId}, Starting typewriter effect for text: "${finalText.substring(0, 50)}..."`);
                    
                    // タイプライター効果で表示（非同期）
                    typewriterEffect(targetBubble, finalText, () => {
                        console.log(`[TYPEWRITER] Animal: ${animalId}, Typewriter effect completed`);
                        
                        // 表示が完了してから履歴に追加
                        if (fullResponse) {
                            console.log(`[DISPLAY] Animal: ${animalId}, Adding response to display:`, fullResponse.substring(0, 100) + '...');
                            // 画面表示のみ（サーバー側で履歴管理されるため）
                            addDisplayMessage('animal', animalId, fullResponse);
                        }
                    });
                    
                    return; // ストリーミング処理完了
                }
                
            } catch (parseError) {
                if (line.slice(6).trim()) {
                    console.warn(`[STREAM] Animal: ${animalId}, Parse error:`, parseError, 'Line:', line.slice(6));
                }
            }
        }
    }

    // ストリーミングが終了したが message_end イベントがなかった場合の処理
    if (fullResponse) {
        console.log(`[FALLBACK] Animal: ${animalId}, Using fallback typewriter effect`);
        typewriterEffect(targetBubble, fullResponse, () => {
            addDisplayMessage('animal', animalId, fullResponse);
        });
    } else {
        console.warn(`[STREAM] Animal: ${animalId}, No response content received`);
    }
}