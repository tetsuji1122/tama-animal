# 🦏 たまどうぶつひみつかいぎ

動物たちのひみつの会話をのぞいてみよう！インタラクティブなチャット体験が楽しめるWebアプリケーションです。

## 📖 概要

「たまどうぶつひみつかいぎ」は、多摩動物公園の動物たちがこっそりおしゃべりする様子を体験できるチャットアプリケーションです。ライオン、コアラ、オランウータン、インドサイの4匹の動物と会話を楽しむことができます。

## ✨ 主な機能

- 🦁 **ライオンのモルト** - 百獣の王として威厳を持ちながらも、仲間思いで優しい性格
- 🦧 **オランウータンのキーボー** - 知恵深く思慮深い、心の先生的存在
- 🐨 **コアラのココア** - のんびりマイペースな癒し系キャラクター
- 🦏 **インドサイのデコポン** - 力強く頼れる、どっしりとした安定感のある性格

### 🌟 特徴
- **インタラクティブなチャット** - AIを活用した自然な会話
- **音声入力対応** - 音声で動物たちと会話可能
- **ドラッグ&ドロップ** - 直感的な動物選択UI
- **飼育員解説** - 動物の生態や特徴を詳しく解説
- **レスポンシブデザイン** - モバイル・デスクトップ両対応

## 🏗️ アーキテクチャ

### フロントエンド
- **HTML5** - セマンティックなマークアップ
- **CSS3** - Tailwind CSSによるモダンなスタイリング
- **JavaScript (ES6+)** - モジュラー設計による保守性の高いコード

### バックエンド
- **Netlify Functions** - サーバーレス環境変数管理
- **Dify AI API** - 自然言語処理による会話生成

### ファイル構成
```
tama-animal/
├── index.html                 # ランディングページ
├── chat.html                  # チャットアプリケーション
├── js/                        # JavaScriptファイル
│   ├── config.js             # 設定・定数管理
│   ├── env-loader.js         # 環境変数読み込み
│   ├── state.js              # 状態管理
│   ├── utils.js              # ユーティリティ関数
│   ├── conversation-manager.js # 会話ID管理
│   ├── api-client.js         # API通信処理
│   ├── voice-input.js        # 音声入力機能
│   ├── ui-manager.js         # UI管理
│   ├── conversation-system.js # 会話システム
│   └── app.js                # メインアプリケーション
├── functions/                 # Netlify Functions
│   └── get-env.js            # 環境変数取得API
├── style.css                  # カスタムスタイル
├── netlify.toml              # Netlify設定
├── package.json              # プロジェクト設定
└── .gitignore                # Git除外設定
```

## 🚀 セットアップ

### 前提条件
- **Node.js** 18.0.0以上
- **Git** 2.0.0以上
- **Netlifyアカウント**（本番環境用）

### 1. リポジトリのクローン
```bash
git clone https://github.com/yourusername/tama-animal.git
cd tama-animal
```

### 2. 依存関係のインストール
```bash
npm install
```

### 3. 環境変数の設定

#### ローカル開発環境
プロジェクトルートに`.env`ファイルを作成：
```env
# Dify API設定
DIFY_API_URL=https://api.dify.ai/v1/chat-messages

# 動物ごとのAPI Key設定
LEO_API_KEY=your_leo_api_key_here
RAINBOW_API_KEY=your_rainbow_api_key_here
KOALA_API_KEY=your_koala_api_key_here
RHINO_API_KEY=your_rhino_api_key_here
```

#### 本番環境（Netlify）
Netlifyダッシュボードで環境変数を設定：

| Key | Value | 説明 |
|-----|-------|------|
| `DIFY_API_URL` | `https://api.dify.ai/v1/chat-messages` | Dify APIのエンドポイント |
| `LEO_API_KEY` | `app-xxxxxxxxxxxx` | ライオンのモルト用APIキー |
| `RAINBOW_API_KEY` | `app-xxxxxxxxxxxx` | オランウータンのキーボー用APIキー |
| `KOALA_API_KEY` | `app-xxxxxxxxxxxx` | コアラのココア用APIキー |
| `RHINO_API_KEY` | `app-xxxxxxxxxxxx` | インドサイのデコポン用APIキー |

### 4. ローカルでの実行
```bash
# 開発サーバーの起動
npm run dev

# または、ブラウザで直接HTMLファイルを開く
open index.html
```

### 5. 本番環境へのデプロイ
```bash
# ビルド
npm run build

# Gitにコミット
git add .
git commit -m "Ready for production deployment"
git push origin main
```

Netlifyが自動的にデプロイを実行します。

## 🔧 開発

### 開発サーバーの起動
```bash
npm run dev
```

### ビルド
```bash
npm run build
```

### テスト
```bash
npm test
```

## 🌐 使用方法

### 1. 動物の選択
1. チャットページを開く
2. 2匹の動物をドラッグ&ドロップで選択
3. 動物の組み合わせが確定すると会話が開始

### 2. チャットの開始
- 動物たちが自動的に会話を開始
- 6ターン後にユーザー参加可能
- テキスト入力または音声入力で会話に参加

### 3. 音声入力
- 🎤ボタンをクリックして音声入力開始
- スペースキー長押しでも音声入力可能
- 日本語音声認識に対応

### 4. 飼育員解説
- 🧑‍⚕️ボタンで動物の生態や特徴を解説
- 専門的な情報を分かりやすく説明

## 🔒 セキュリティ

### APIキーの管理
- **ローカル開発**: `.env`ファイルで管理（Gitにコミットしない）
- **本番環境**: Netlify環境変数で管理
- **コード内**: APIキーは直接記述せず、環境変数から動的取得

### 除外ファイル
`.gitignore`で以下のファイルを除外：
```
.env
js/secrets.js
secrets.js
api-keys.js
```

## 📱 対応ブラウザ

- **Chrome** 90以上
- **Firefox** 88以上
- **Safari** 14以上
- **Edge** 90以上

## 🎨 カスタマイズ

### 新しい動物の追加
1. `js/config.js`に動物データを追加
2. `chat.html`に動物選択ボタンを追加
3. 対応するAPIキーを環境変数に設定

### スタイルの変更
- `style.css`でカスタムスタイルを定義
- Tailwind CSSクラスでレイアウト調整

## 🐛 トラブルシューティング

### よくある問題

#### APIキーが読み込まれない
```bash
# ブラウザコンソールで確認
checkEnvironmentVariables();
getEnvironmentVariable('LEO_API_KEY');
```

#### 音声入力が動作しない
- HTTPS環境で実行しているか確認
- ブラウザの権限設定を確認
- Web Speech API対応ブラウザか確認

#### Netlify Functionsが動作しない
- `netlify.toml`の設定を確認
- 環境変数が正しく設定されているか確認
- デプロイログでエラーがないか確認

### ログの確認
ブラウザの開発者ツールで以下を確認：
- コンソールログ
- ネットワークタブでのAPI呼び出し
- エラーメッセージ

## 📊 パフォーマンス

### 最適化
- 画像の遅延読み込み
- CSS/JSファイルの圧縮
- 効率的なDOM操作

### 監視
- ページ読み込み時間
- API応答時間
- ユーザーインタラクション

## 🤝 コントリビューション

### 開発への参加
1. このリポジトリをフォーク
2. フィーチャーブランチを作成
3. 変更をコミット
4. プルリクエストを作成

### 報告事項
- バグ報告
- 機能要望
- ドキュメント改善

## 📄 ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 👥 作者

- **開発者**: Your Name
- **プロジェクト**: たまどうぶつひみつかいぎ
- **バージョン**: 1.0.0

## 🙏 謝辞

- **多摩動物公園** - 動物たちの情報提供
- **Dify AI** - 自然言語処理API
- **Netlify** - ホスティング・サーバーレス機能
- **Tailwind CSS** - 美しいUIフレームワーク

## 📞 サポート

- **Issues**: GitHubのIssuesページ
- **ドキュメント**: このREADMEファイル
- **ライブデモ**: [Netlify URL]

---

**たまどうぶつひみつかいぎ**で、動物たちとの素敵な会話をお楽しみください！ 🦁🦧🐨🦏
