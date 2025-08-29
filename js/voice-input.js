// =============================================================================
// 音声入力機能ファイル
// =============================================================================

class VoiceInput {
    constructor() {
        this.recognition = null;
        this.isRecording = false;
        this.isSupported = false;
        this.finalTranscript = '';
        this.interimTranscript = '';
        
        this.init();
    }
    
    init() {
        // Web Speech API対応チェック
        if ('webkitSpeechRecognition' in window) {
            this.recognition = new webkitSpeechRecognition();
            this.isSupported = true;
        } else if ('SpeechRecognition' in window) {
            this.recognition = new SpeechRecognition();
            this.isSupported = true;
        } else {
            console.warn('音声認識はこのブラウザでサポートされていません');
            this.showUnsupportedMessage();
            return;
        }
        
        this.setupRecognition();
        this.setupEventListeners();
        
        console.log('[VOICE] 音声入力機能が初期化されました');
    }
    
    setupRecognition() {
        if (!this.recognition) return;
        
        // 音声認識の設定
        this.recognition.continuous = true;          // 連続認識
        this.recognition.interimResults = true;      // 途中結果も取得
        this.recognition.lang = 'ja-JP';             // 日本語
        this.recognition.maxAlternatives = 1;        // 候補は1つ
        
        // イベントハンドラー設定
        this.recognition.onstart = () => this.onStart();
        this.recognition.onresult = (event) => this.onResult(event);
        this.recognition.onerror = (event) => this.onError(event);
        this.recognition.onend = () => this.onEnd();
    }
    
    setupEventListeners() {
        const voiceButton = document.getElementById('voice-button');
        const clearButton = document.getElementById('clear-input-button');
        
        if (voiceButton) {
            voiceButton.addEventListener('click', () => this.toggleRecording());
        }
        
        if (clearButton) {
            clearButton.addEventListener('click', () => this.clearInput());
        }
        
        // スペースキー長押しで音声入力（Push-to-Talk）
        let spaceKeyTimer = null;
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !e.repeat && !this.isInputFocused()) {
                e.preventDefault();
                spaceKeyTimer = setTimeout(() => {
                    if (!this.isRecording) {
                        this.startRecording();
                    }
                }, 500); // 0.5秒長押し
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.code === 'Space') {
                if (spaceKeyTimer) {
                    clearTimeout(spaceKeyTimer);
                    spaceKeyTimer = null;
                }
                if (this.isRecording) {
                    this.stopRecording();
                }
            }
        });
    }
    
    isInputFocused() {
        const userInput = document.getElementById('user-input');
        return document.activeElement === userInput;
    }
    
    toggleRecording() {
        if (!this.isSupported) {
            this.showUnsupportedMessage();
            return;
        }
        
        if (this.isRecording) {
            this.stopRecording();
        } else {
            this.startRecording();
        }
    }
    
    async startRecording() {
        if (!this.recognition || this.isRecording) return;
        
        try {
            // マイクの許可を確認
            const permissionResult = await navigator.permissions.query({name: 'microphone'});
            if (permissionResult.state === 'denied') {
                this.showPermissionMessage();
                return;
            }
            
            console.log('[VOICE] 音声認識開始');
            this.isRecording = true;
            this.finalTranscript = '';
            this.interimTranscript = '';
            
            this.updateUI();
            this.recognition.start();
            
        } catch (error) {
            console.error('[VOICE] 音声認識開始エラー:', error);
            this.showErrorMessage('音声認識を開始できませんでした');
            this.isRecording = false;
            this.updateUI();
        }
    }
    
    stopRecording() {
        if (!this.recognition || !this.isRecording) return;
        
        console.log('[VOICE] 音声認識停止');
        this.isRecording = false;
        this.recognition.stop();
    }
    
    onStart() {
        console.log('[VOICE] 音声認識が開始されました');
        this.updateUI();
        
        // 3秒後に自動で止まるタイマー設定（子供の使いやすさのため）
        setTimeout(() => {
            if (this.isRecording && this.finalTranscript.trim() === '') {
                this.showHelpMessage();
            }
        }, 3000);
        
        // 10秒後に自動終了
        setTimeout(() => {
            if (this.isRecording) {
                this.stopRecording();
            }
        }, 10000);
    }
    
    onResult(event) {
        let interimTranscript = '';
        let finalTranscript = '';
        
        // 認識結果を処理
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const transcript = result[0].transcript;
            
            if (result.isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }
        
        this.finalTranscript += finalTranscript;
        this.interimTranscript = interimTranscript;
        
        // リアルタイムで入力フィールドを更新
        this.updateInputField();
        
        console.log('[VOICE] 認識結果:', this.finalTranscript, '途中:', this.interimTranscript);
        
        // 文末詞を検出したら自動で停止（より確実な検出）
        const fullText = this.finalTranscript + this.interimTranscript;
        if (fullText.match(/[。！？]$/) || 
            fullText.match(/(です|だね|かな|よね|ですか|ますか)$/) ||
            (this.finalTranscript.length > 0 && this.interimTranscript === '')) {
            setTimeout(() => {
                if (this.isRecording) {
                    console.log('[VOICE] 文末検出または無音により録音を停止');
                    this.stopRecording();
                }
            }, 1000); // 1秒待機してから停止
        }
    }
    
    onError(event) {
        console.error('[VOICE] 音声認識エラー:', event.error);
        this.isRecording = false;
        this.updateUI();
        
        let errorMessage = '音声認識でエラーが発生しました';
        
        switch (event.error) {
            case 'not-allowed':
                errorMessage = 'マイクの使用が許可されていません。ブラウザの設定を確認してください。';
                break;
            case 'no-speech':
                errorMessage = '音声が検出されませんでした。もう一度お試しください。';
                break;
            case 'audio-capture':
                errorMessage = 'マイクにアクセスできません。';
                break;
            case 'network':
                errorMessage = 'ネットワークエラーが発生しました。';
                break;
        }
        
        this.showErrorMessage(errorMessage);
    }
    
    onEnd() {
        console.log('[VOICE] 音声認識が終了しました');
        this.isRecording = false;
        this.updateUI();
        
        // 認識結果があれば入力フィールドに反映して自動送信
        if (this.finalTranscript.trim()) {
            console.log('[VOICE] 最終認識結果:', this.finalTranscript);
            this.updateInputField();
            
            // 1秒後に自動送信（子供が内容を確認できる時間を確保）
            setTimeout(() => {
                if (this.finalTranscript.trim()) {
                    console.log('[VOICE] 自動送信を実行します');
                    this.sendMessage();
                }
            }, 1000);
        } else {
            // 音声が認識されなかった場合のメッセージ
            this.showMessage('音声が聞き取れませんでした。もう一度お試しください。', 'info');
        }
    }
    
    updateInputField() {
        const userInput = document.getElementById('user-input');
        if (userInput) {
            const fullText = this.finalTranscript + this.interimTranscript;
            userInput.value = fullText;
        }
    }
    
    updateUI() {
        const voiceButton = document.getElementById('voice-button');
        const voiceStatus = document.getElementById('voice-status');
        const voiceStatusText = document.getElementById('voice-status-text');
        
        if (voiceButton) {
            if (this.isRecording) {
                voiceButton.classList.remove('bg-red-500', 'hover:bg-red-600');
                voiceButton.classList.add('bg-green-500', 'hover:bg-green-600', 'voice-recording');
                voiceButton.textContent = '⏹️';
                voiceButton.title = '録音停止';
            } else {
                voiceButton.classList.remove('bg-green-500', 'hover:bg-green-600', 'voice-recording');
                voiceButton.classList.add('bg-red-500', 'hover:bg-red-600');
                voiceButton.textContent = '🎤';
                voiceButton.title = '音声で話す（話し終わると自動で送信されます）';
            }
        }
        
        if (voiceStatus && voiceStatusText) {
            if (this.isRecording) {
                voiceStatus.classList.remove('hidden');
                voiceStatusText.textContent = '🎤 話しかけてね！（話し終わると自動で送信されます）';
            } else {
                voiceStatus.classList.add('hidden');
            }
        }
    }
    
    clearInput() {
        const userInput = document.getElementById('user-input');
        if (userInput) {
            userInput.value = '';
            this.finalTranscript = '';
            this.interimTranscript = '';
        }
        console.log('[VOICE] 入力がクリアされました');
    }
    
    sendMessage() {
        const userInput = document.getElementById('user-input');
        const sendButton = document.getElementById('send-button');
        
        if (!userInput || !userInput.value.trim()) {
            console.log('[VOICE] 送信する内容がありません');
            return;
        }
        
        console.log('[VOICE] メッセージを送信します:', userInput.value);
        
        // sendMessageボタンのclickイベントを発火
        if (sendButton) {
            sendButton.click();
        } else if (typeof sendMessage === 'function') {
            // グローバルのsendMessage関数が存在する場合はそれを呼び出し
            sendMessage();
        } else {
            console.error('[VOICE] 送信機能が見つかりません');
            this.showMessage('送信機能が見つかりません。送信ボタンを押してください。', 'error');
        }
        
        // 送信後にリセット
        this.finalTranscript = '';
        this.interimTranscript = '';
    }
    
    showUnsupportedMessage() {
        const voiceButton = document.getElementById('voice-button');
        if (voiceButton) {
            voiceButton.disabled = true;
            voiceButton.textContent = '❌';
            voiceButton.title = 'このブラウザは音声入力に対応していません';
            voiceButton.classList.add('opacity-50', 'cursor-not-allowed');
        }
        
        this.showMessage('このブラウザは音声入力に対応していません。Chrome、Edge、Safariでお試しください。', 'warning');
    }
    
    showPermissionMessage() {
        this.showMessage('マイクの使用を許可してください。ブラウザのアドレスバー横のマイクアイコンをクリックして許可してください。', 'warning');
    }
    
    showErrorMessage(message) {
        this.showMessage(message, 'error');
    }
    
    showHelpMessage() {
        this.showMessage('🎤 マイクに向かって話しかけてください！「こんにちは」「げんき？」など話してみてね', 'info');
    }
    
    showMessage(message, type = 'info') {
        // 一時的なメッセージ表示
        console.log(`[VOICE] ${type.toUpperCase()}: ${message}`);
        
        // システムメッセージとして表示
        if (typeof addSystemMessage === 'function') {
            const prefix = type === 'error' ? '❌ ' : 
                          type === 'warning' ? '⚠️ ' : 
                          type === 'info' ? 'ℹ️ ' : '';
            addSystemMessage(prefix + message);
        }
    }
}

// 音声入力インスタンスをグローバルに作成
let voiceInput = null;

// DOM読み込み完了後に初期化
document.addEventListener('DOMContentLoaded', () => {
    voiceInput = new VoiceInput();
    console.log('[VOICE] 音声入力システムが読み込まれました');
});