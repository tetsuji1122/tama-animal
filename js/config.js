// =============================================================================
// 設定・定数ファイル
// =============================================================================

// 環境変数からAPI設定を取得する関数
const getAPIKey = (animalId) => {
    // ブラウザ環境での環境変数読み込み
    const keyMap = {
        leo: window.ENV?.LEO_API_KEY || process.env?.LEO_API_KEY,
        rainbow: window.ENV?.RAINBOW_API_KEY || process.env?.RAINBOW_API_KEY,
        koala: window.ENV?.KOALA_API_KEY || process.env?.KOALA_API_KEY,
        rhino: window.ENV?.RHINO_API_KEY || process.env?.RHINO_API_KEY
    };
    
    const apiKey = keyMap[animalId];
    if (!apiKey) {
        console.error(`API Key not configured for ${animalId}`);
        return null;
    }
    
    return apiKey;
};

// Dify API設定
const DIFY_API_URL = window.ENV?.DIFY_API_URL || process.env?.DIFY_API_URL || 'https://api.dify.ai/v1/chat-messages';

// 動物ごとのAPI Key設定（環境変数から動的に取得）
const ANIMAL_API_KEYS = {
    leo: getAPIKey('leo'),
    rainbow: getAPIKey('rainbow'),
    koala: getAPIKey('koala'),
    rhino: getAPIKey('rhino')
};

// 動物データ
const animals = {
    leo: { 
        id: 'leo', 
        name: 'モルト（ライオン）', 
        emoji: '🦁', 
        color: 'text-yellow-600',
        fontClass: 'animal-font-leo',
        description: '百獣の王、威厳たっぷりのライオン。実は優しい心を持っていて、仲間思いの性格です。',
        fact: 'ライオンは「百獣の王」と呼ばれているけれど、狩りをするのはメスの方が多いんだ。',
        personality: 'あなたは百獣の王として威厳を持ちながらも、仲間思いで優しいライオンです。力強い声で話しますが、心配りを忘れません。' 
    },
    rainbow: { 
        id: 'rainbow', 
        name: 'キーボー（オランウータン）', 
        emoji: '🦧', 
        color: 'text-orange-600',
        fontClass: 'animal-font-rainbow',
        description: '知恵と優しさにあふれたオランウータン。高い木の上から、みんなの悩みや相談に乗ってくれる、心の先生。',
        fact: 'オランウータンは「森の人」という意味で、人間のように知能が高く、顔の表情も豊かだよ。',
        personality: 'あなたは知恵深く思慮深いオランウータンです。ゆっくりと考えながら話し、相手を思いやる温かい言葉をかけます。' 
    },
    koala: { 
        id: 'koala', 
        name: 'ココア（コアラ）', 
        emoji: '🐨', 
        color: 'text-green-600',
        fontClass: 'animal-font-koala',
        description: 'のんびり屋で癒し系のコアラ。いつもユーカリの葉を食べながら、マイペースに過ごしています。',
        fact: 'コアラは1日に18-22時間も眠るんだ。ユーカリの葉は栄養が少ないので、エネルギーを節約しているんだよ。',
        personality: 'あなたはのんびりマイペースなコアラです。時々眠そうにしながら、ほんわかした優しい口調で話します。' 
    },
    rhino: { 
        id: 'rhino', 
        name: 'デコポン（インドサイ）', 
        emoji: '🦏', 
        color: 'text-gray-600',
        fontClass: 'animal-font-rhino',
        description: '力強くて頼りになるインドサイ。大きな体とツノが特徴的で、実は水浴びが大好きです。',
        fact: 'インドサイの角は毛と同じケラチンという成分でできていて、爪と同じ物質なんだ。とても硬いけれど、実は生え変わるんだよ。',
        personality: 'あなたは力強く頼れるインドサイです。どっしりとした安定感のある話し方で、みんなを守りたい気持ちが強いです。' 
    }
};

// 飼育員データ
const keeper = {
    id: 'keeper',
    name: '田中飼育員',
    emoji: '🧑‍⚕️',
    color: 'text-blue-600'
};

// 飼育員の解説データ
const keeperExplanations = {
    leo: {
        general: 'モルトは当園のライオンの中でも特に穏やかな性格です。野生のライオンは群れで暮らし、オスは縄張りを守る役割を担っています。モルトも仲間思いで、他の動物たちとも仲良く過ごしています。',
        feeding: 'ライオンは1日約5-7kgの肉を食べます。当園では牛肉や馬肉を中心に、栄養バランスを考えた食事を提供しています。',
        behavior: 'ライオンは1日の大部分を休息に費やします。野生では狩りの成功率が低いため、エネルギーを温存する習性があるんです。',
        habitat: 'アフリカのサバンナが故郷です。当園では自然環境に近い環境を再現し、十分な運動ができるスペースを確保しています。'
    },
    rainbow: {
        general: 'キーボーは非常に知能が高く、好奇心旺盛なオランウータンです。野生では単独で行動することが多く、樹上生活に適応した体を持っています。',
        feeding: 'オランウータンは主に果物を食べる果食性です。野生では400種類以上の植物を食べ分けます。キーボーは特にバナナとりんごが大好きです。',
        behavior: '1日の8時間を食事に費やし、枝から枝へと移動しながら生活します。当園でもロープや木を使って移動できる環境を作っています。',
        habitat: 'ボルネオ島とスマトラ島の熱帯雨林が故郷です。森林伐採により野生個体数が減少している絶滅危惧種でもあります。'
    },
    koala: {
        general: 'ココアはとても愛らしいコアラです。コアラはオーストラリア固有の動物で、ユーカリの葉だけを食べて生きています。',
        feeding: 'ユーカリの葉は毒性があり栄養価も低いのですが、コアラは特殊な消化器官でこれを分解できます。1日に200-400gの葉を食べます。',
        behavior: '1日18-22時間眠ります。これはユーカリの葉が低エネルギーのため、消化にエネルギーを集中させる必要があるからです。',
        habitat: 'オーストラリア東部のユーカリの森が故郷です。野生では木の上で生活し、地上に降りることはほとんどありません。'
    },
    rhino: {
        general: 'デコポンは力強いインドサイです。サイは現在、世界で最も絶滅が心配されている動物の一つです。当園での飼育は貴重な保護活動の一環でもあります。',
        feeding: 'インドサイは草食動物で、1日に約40-60kgの草や葉を食べます。当園では干し草、野菜、特製のペレットを与えています。',
        behavior: '水浴びと泥浴びが大好きで、これは体温調節と皮膚の保護のためです。角は毛と同じケラチンでできており、削れても再生します。',
        habitat: 'インドやネパールの草原や森林に生息しています。現在野生個体数は約3,500頭しかいない貴重な動物です。'
    }
};

// 飼育員の解説を取得する関数
function getKeeperExplanation(animalId, topic = 'general') {
    return keeperExplanations[animalId]?.[topic] || keeperExplanations[animalId]?.general || 
           '申し訳ございませんが、その動物についての詳しい情報は現在準備中です。';
}