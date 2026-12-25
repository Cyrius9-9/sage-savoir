// Kana : sons, astuces de mémoire, sosies, mots et gares des deux lignes.

// Rangées de base : id, romaji, hiragana, katakana
const ROWS = [
  ['a', 'a i u e o', 'あいうえお', 'アイウエオ'],
  ['k', 'ka ki ku ke ko', 'かきくけこ', 'カキクケコ'],
  ['s', 'sa shi su se so', 'さしすせそ', 'サシスセソ'],
  ['t', 'ta chi tsu te to', 'たちつてと', 'タチツテト'],
  ['n', 'na ni nu ne no', 'なにぬねの', 'ナニヌネノ'],
  ['h', 'ha hi fu he ho', 'はひふへほ', 'ハヒフヘホ'],
  ['m', 'ma mi mu me mo', 'まみむめも', 'マミムメモ'],
  ['y', 'ya yu yo', 'やゆよ', 'ヤユヨ'],
  ['r', 'ra ri ru re ro', 'らりるれろ', 'ラリルレロ'],
  ['w', 'wa o n', 'わをん', 'ワヲン'],
  ['g', 'ga gi gu ge go', 'がぎぐげご', 'ガギグゲゴ'],
  ['z', 'za ji zu ze zo', 'ざじずぜぞ', 'ザジズゼゾ'],
  ['d', 'da ji zu de do', 'だぢづでど', 'ダヂヅデド'],
  ['b', 'ba bi bu be bo', 'ばびぶべぼ', 'バビブベボ'],
  ['p', 'pa pi pu pe po', 'ぱぴぷぺぽ', 'パピプペポ'],
];
// Sons combinés : base en « i » + petit ya / yu / yo
const COMBOS = [
  ['ky', 'き', 'kya kyu kyo'], ['sh', 'し', 'sha shu sho'], ['ch', 'ち', 'cha chu cho'], ['ny', 'に', 'nya nyu nyo'],
  ['hy', 'ひ', 'hya hyu hyo'], ['my', 'み', 'mya myu myo'], ['ry', 'り', 'rya ryu ryo'], ['gy', 'ぎ', 'gya gyu gyo'],
  ['j', 'じ', 'ja ju jo'], ['by', 'び', 'bya byu byo'], ['py', 'ぴ', 'pya pyu pyo'],
];
// Sons venus d'ailleurs, seulement en katakana
const EXTRAS = [['ファ', 'fa'], ['フィ', 'fi'], ['フェ', 'fe'], ['フォ', 'fo'], ['ティ', 'ti'], ['ディ', 'di'], ['ウィ', 'wi'], ['シェ', 'she'], ['ジェ', 'je'], ['チェ', 'che']];

// Autres façons acceptées de taper un son au clavier
const ALT = { shi: ['si'], chi: ['ti'], tsu: ['tu'], fu: ['hu'], ji: ['zi', 'di'], zu: ['du'], o: ['wo'], n: ['nn'], sha: ['sya'], shu: ['syu'], sho: ['syo'], cha: ['tya', 'cya'], chu: ['tyu', 'cyu'], cho: ['tyo', 'cyo'], ja: ['zya', 'jya'], ju: ['zyu', 'jyu'], jo: ['zyo', 'jyo'] };

// Comment le dire quand le romaji trompe une oreille française
const SON = {
  u: 'entre « ou » et « u », lèvres détendues',
  fu: 'un f soufflé, sans mordre la lèvre',
  su: 'souvent presque « s »',
  n: 'un « n » qui résonne dans le nez',
  shi: '« sh » se dit « ch »',
  sha: '« sh » se dit « ch »',
  shu: '« sh » se dit « ch »',
  sho: '« sh » se dit « ch »',
  ra: 'un r léger, entre « l » et « r »',
  ri: 'un r léger, entre « l » et « r »',
  ru: 'un r léger, entre « l » et « r »',
  re: 'un r léger, entre « l » et « r »',
  ro: 'un r léger, entre « l » et « r »',
  ha: 'le h se souffle vraiment',
  hi: 'le h se souffle vraiment',
  he: 'le h se souffle vraiment',
  ho: 'le h se souffle vraiment',
};

// Les astuces : une image, un son français. Le passage en gras porte le son.
const MEMO = {
  あ: 'Dans la boucle se cache un « A » penché. **A** comme **A**h !',
  い: 'Deux petits traits debout, comme deux « i » qui ont perdu leur point : **i-i**.',
  う: 'Une oreille vue de profil : c’est l’**OU**ïe.',
  え: 'Un oiseau à plume qui court vers la droite : un **É**meu pressé.',
  お: 'La boucle fait un « O » et une goutte d’**EAU** éclabousse à droite.',
  か: 'Un **KA**ratéka casse une planche : l’éclat vole à droite.',
  き: 'Une vieille clé à deux dents. **QUI** a la clé ?',
  く: 'Un bec grand ouvert : **COU**cou !',
  け: 'Le **QUAI** : à gauche le bord, à droite le panneau de la gare.',
  こ: 'Deux carpes **KO**ï nagent l’une au-dessus de l’autre.',
  さ: 'La clé き a perdu une dent : c’est **SA** clé, maintenant.',
  し: 'Un hameçon dans l’eau. **CHI**iiit… on pêche !',
  す: 'La nouille fait une boucle quand on aspire la **SOU**pe.',
  せ: 'Une porte qui s’entrouvre : **SÉ**same, ouvre-toi !',
  そ: 'Un zigzag puis une courbe : un **SAUT** bien réceptionné.',
  た: 'À gauche un « t », à droite un petit « a » : **TA**.',
  ち: 'Un « 5 » tout rond : les cinq amis trinquent, **TCHI**n !',
  つ: 'Une grande vague qui déferle : un **TSU**nami.',
  て: 'Un « T » fatigué qui courbe le dos : il lui faut un **THÉ**.',
  と: 'Un pouce levé au bord de la route : de l’au**TO**-stop.',
  な: 'Une croix et un nœud en bas : une **NA**tte bien nouée.',
  に: 'Un trait debout, deux traits couchés : **NI** l’un **NI** l’autre ne se touchent.',
  ぬ: 'Des baguettes croisées et une **NOU**ille qui finit en boucle.',
  ね: 'Un chat (**NE**ko !) contre son poteau, la queue enroulée.',
  の: 'Un panneau rond et barré : **NO**n !',
  は: 'Un poteau, une croix, une boucle : le « H » et le « a » de **HA** ! collés.',
  ひ: 'Un large sourire : **HI** hi hi !',
  ふ: 'Le mont **FU**ji et ses nuages.',
  へ: 'Une petite colline. Du sommet on crie : **HÉ** ho !',
  ほ: 'Comme は, avec une barre de plus : un cran plus **HAUT**.',
  ま: 'Un **MÂ**t, deux voiles et le cordage enroulé en bas.',
  み: 'On dirait « 21 » : à 21 ans, on n’est plus **MI**neur.',
  む: 'Une vache avec son anneau au museau : « **MOU**uuh ! »',
  め: 'La nouille ぬ sans sa boucle : on l’a **MÉ**chamment coupée.',
  も: 'Un hameçon avec deux vers : ça **MO**rd plus vite !',
  や: 'Un **YA**k et ses cornes.',
  ゆ: 'Un poisson bondit hors de l’eau : **YOU**pi !',
  よ: 'Un **YO**-yo pend au bout du doigt.',
  ら: 'Un **RA**ppeur : casquette en haut, gros ventre rond.',
  り: 'Deux **RI**ves, et la rivière coule au milieu.',
  る: 'Un zigzag qui finit en boucle : la **ROUE** du vélo.',
  れ: 'Contre le poteau, une jambe part vers l’extérieur : une **RÉ**vérence.',
  ろ: 'Comme る sans la boucle : la roue est à plat sur le **RO**c.',
  わ: 'Un poteau et un beau ventre rond : **WA**ouh !',
  を: 'Un baigneur trempe l’orteil dans l’**EAU** : « Oh ! » Il se lit « o » et sert seulement de particule.',
  ん: 'C’est un « **n** » écrit à la main, tout simplement.',
  ア: 'La lame d’une h**A**che, et son manche en dessous.',
  イ: 'Un chevalet vu de côté : l’art**I**ste s’installe.',
  ウ: 'Le même que う, en plus carré : l’**OU**ïe porte un chapeau.',
  エ: 'Une poutre d’acier : on monte l’**É**chafaudage.',
  オ: 'Une chanteuse d’**O**péra, bras grands ouverts.',
  カ: 'Comme か, sans l’éclat : le **KA**ratéka a fait le ménage.',
  キ: 'La clé de き sans son anneau. **QUI** l’a cassée ?',
  ク: 'Une casquette à visière contre les **COU**ps de soleil.',
  ケ: 'Un « K » qui a basculé : **K** comme **KÉ**pi.',
  コ: 'Un **CO**ffre vide, ouvert sur la gauche.',
  サ: 'Deux **SA**rdines enfilées sur une brochette.',
  シ: 'Petits traits couchés, grand trait qui remonte : un sourire **CHI**c.',
  ス: 'Un patineur, jambe tendue derrière lui : quelle **SOU**plesse !',
  セ: 'Le même que せ : la porte du **SÉ**same, presque fermée.',
  ソ: 'Un petit trait debout, et le grand descend : la **SAU**ce coule.',
  タ: 'La casquette ク avec un trait dedans : une **TA**che !',
  チ: 'Un oiseau, ailes ouvertes : **TCHI**p tchip !',
  ツ: 'Petits traits debout, grand trait qui descend : l’eau du **TSU**nami retombe.',
  テ: 'Un poteau **TÉ**léphonique et ses câbles.',
  ト: 'Un **TO**tem avec un gros nez.',
  ナ: 'Un bras devant, un corps qui glisse : le **NA**geur de crawl.',
  ニ: 'Deux traits, comme le chiffre 2… qui se dit justement **NI** en japonais.',
  ヌ: 'Une baguette traverse フ et attrape les **NOU**illes.',
  ネ: 'Un sapin sous la **NEI**ge : la pointe, les branches, le tronc.',
  ノ: 'La barre du panneau の, sans le rond : toujours **NO**n.',
  ハ: 'Une bûche fendue en deux : belle **HA**che !',
  ヒ: 'Quelqu’un assis par terre qui rigole : **HI** hi hi !',
  フ: 'Un **FOU**lard qui flotte au vent.',
  ヘ: 'Le même que へ : même colline, même **HÉ** ho !',
  ホ: 'Une croix qui rayonne : l’**HÔ**pital.',
  マ: 'Un cornet de glace à la **MA**ngue.',
  ミ: 'Trois **MI**ettes balayées d’un coup de main.',
  ム: 'Un museau en triangle : « **MOU**uuh ! »',
  メ: 'Un « X » sur la carte : le trésor de la **MÉ**diterranée.',
  モ: 'Le même hameçon que も : deux vers, et ça **MO**rd.',
  ヤ: 'Le **YA**k de や, taillé au couteau.',
  ユ: 'Un sous-marin et son périscope : **YOU**hou, terre en vue !',
  ヨ: 'Trois étagères de **YO**gourts.',
  ラ: 'La vapeur flotte au-dessus du bol de **RA**men.',
  リ: 'Comme り : les deux **RI**ves de la rivière.',
  ル: 'Une **ROU**te qui bifurque.',
  レ: 'Une coche sur la copie : **RÉ**ussi !',
  ロ: 'La tête carrée d’un **RO**bot.',
  ワ: 'ウ sans son épi sur la tête : **WA**ouh, il sort de chez le coiffeur !',
  ヲ: 'フ avec une barre en plus. Très rare, il se lit « **o** ».',
  ン: 'Petit trait couché, grand trait qui remonte : « **Nnn**on, je ne suis pas ソ ! »',
};

// Les sosies : groupes qu'on confond, et le détail qui les sépare
const TWINS = [
  ['シツ', 'シ (shi) : petits traits couchés, le grand part du bas et remonte. ツ (tsu) : petits traits debout, le grand descend.'],
  ['ソン', 'ソ (so) : petit trait debout, le grand descend. ン (n) : petit trait couché, le grand remonte.'],
  ['はほ', 'ほ (ho) a une barre de plus, et rien ne dépasse au-dessus. は (ha) n’en a qu’une.'],
  ['ぬめ', 'ぬ (nu) finit par une boucle, comme une nouille. め (me) n’en a pas.'],
  ['るろ', 'る (ru) finit par une boucle : la roue. ろ (ro) reste ouvert.'],
  ['わねれ', 'わ (wa) a le ventre rond, ね (ne) finit en boucle, れ (re) part vers l’extérieur.'],
  ['さき', 'き (ki) a deux barres, さ (sa) une seule.'],
  ['さち', 'さ (sa) s’arrondit vers la gauche, ち (chi) vers la droite, comme un 5.'],
  ['あお', 'お (o) a une goutte à droite. あ (a) a une boucle traversée, sans goutte.'],
  ['いり', 'い (i) : le trait de gauche est le plus long. り (ri) : c’est celui de droite.'],
  ['まも', 'ま (ma) finit par une boucle, も (mo) par un hameçon.'],
  ['クケ', 'ク (ku) est une casquette fermée. ケ (ke) a un trait qui dépasse à droite.'],
  ['クタ', 'タ (ta), c’est ク (ku) avec un trait dedans.'],
  ['スヌ', 'ヌ (nu) : le petit trait traverse. ス (su) : il se pose seulement.'],
  ['ウワ', 'ウ (u) a un épi sur la tête, ワ (wa) n’en a pas.'],
  ['ワフ', 'ワ (wa) a un côté gauche, フ (fu) n’a que le haut et la droite.'],
  ['コユ', 'ユ (yu) : la ligne du bas dépasse à droite. コ (ko) : tout s’arrête au coin.'],
  ['コロ', 'ロ (ro) est fermé, コ (ko) est ouvert à gauche.'],
  ['チテ', 'チ (chi) : le trait central traverse la barre. テ (te) : il part d’en dessous.'],
  ['ナメ', 'ナ (na) : une barre bien horizontale. メ (me) : tout est en biais.'],
  ['アマ', 'ア (a) : le trait du bas s’étire vers la gauche. マ (ma) : un petit trait court vers la droite.'],
  ['ルレ', 'レ (re) n’a qu’un trait, ル (ru) en a deux.'],
  ['ラフ', 'ラ (ra) a une barre de plus au-dessus.'],
];

// Mots à construire et à lire : [kana, sens]
const WORDS_H = [
  ['あい', 'amour'], ['いえ', 'maison'], ['うえ', 'dessus, haut'], ['あお', 'bleu'], ['いい', 'bien, bon'],
  ['かお', 'visage'], ['えき', 'gare'], ['いけ', 'étang'], ['あか', 'rouge'], ['こえ', 'voix'], ['あき', 'automne'], ['かき', 'kaki (le fruit)'],
  ['すし', 'sushi'], ['あさ', 'matin'], ['いす', 'chaise'], ['せかい', 'monde'], ['おさけ', 'saké, alcool'], ['しお', 'sel'], ['かさ', 'parapluie'], ['すいか', 'pastèque'],
  ['たこ', 'poulpe'], ['ちかてつ', 'métro'], ['くつ', 'chaussures'], ['そと', 'dehors'], ['とけい', 'montre, horloge'], ['つき', 'lune'], ['した', 'dessous, bas'],
  ['ねこ', 'chat'], ['いぬ', 'chien'], ['なつ', 'été'], ['にく', 'viande'], ['さかな', 'poisson'], ['おかね', 'argent'], ['きのこ', 'champignon'], ['なに', 'quoi ?'],
  ['はな', 'fleur'], ['ひと', 'personne'], ['ふね', 'bateau'], ['ほし', 'étoile'], ['はし', 'baguettes'], ['へそ', 'nombril'],
  ['うみ', 'mer'], ['みみ', 'oreille'], ['あめ', 'pluie'], ['もも', 'pêche (le fruit)'], ['まち', 'ville, quartier'], ['かみ', 'papier'], ['むし', 'insecte'], ['のみもの', 'boisson'],
  ['やま', 'montagne'], ['ゆき', 'neige'], ['ふゆ', 'hiver'], ['ゆめ', 'rêve'], ['やすみ', 'repos, vacances'], ['よこ', 'à côté'],
  ['さくら', 'fleur de cerisier'], ['とり', 'oiseau'], ['くるま', 'voiture'], ['そら', 'ciel'], ['よる', 'nuit'], ['はる', 'printemps'], ['くすり', 'médicament'], ['いくら', 'combien ?'], ['しろ', 'château, ou blanc'], ['これ', 'ceci'],
  ['わたし', 'moi, je'], ['にほん', 'Japon'], ['ほん', 'livre'], ['みかん', 'mandarine'], ['おんせん', 'source chaude'], ['てんき', 'temps qu’il fait'], ['せんせい', 'professeur'],
  ['みず', 'eau'], ['かぎ', 'clé'], ['かぜ', 'vent, ou rhume'], ['うなぎ', 'anguille'], ['おにぎり', 'boulette de riz'], ['まんが', 'manga'], ['ひつじ', 'mouton'],
  ['たまご', 'œuf'], ['ごはん', 'riz cuit, repas'], ['でんわ', 'téléphone'], ['ともだち', 'ami'], ['てんぷら', 'tempura'], ['えんぴつ', 'crayon'], ['かばん', 'sac'], ['そば', 'nouilles de sarrasin'], ['うどん', 'nouilles de blé épaisses'], ['ぶた', 'cochon'],
  ['おちゃ', 'thé'], ['きょう', 'aujourd’hui'], ['しゃしん', 'photo'], ['いしゃ', 'médecin'], ['おきゃくさん', 'client, invité'], ['じしょ', 'dictionnaire'],
  ['りょこう', 'voyage'], ['りょかん', 'auberge traditionnelle'], ['にんじゃ', 'ninja'], ['ぎゅうにゅう', 'lait'], ['びょういん', 'hôpital'], ['ひゃく', 'cent'],
  ['きっぷ', 'ticket, billet'], ['ざっし', 'magazine'], ['がっこう', 'école'], ['きって', 'timbre'], ['とうきょう', 'Tokyo'], ['おかあさん', 'maman'], ['ちょっと', 'un peu'], ['まっすぐ', 'tout droit'],
];
// [kana, sens, indice de lecture]
const WORDS_K = [
  ['エア', 'air', 'surtout dans des mots composés'], ['ココア', 'chocolat chaud', 'cocoa'], ['キウイ', 'kiwi'], ['ケーキ', 'gâteau', 'cake'], ['ケア', 'soin', 'care'],
  ['スキー', 'ski'], ['アイス', 'glace', 'ice'], ['ソース', 'sauce'], ['サーカス', 'cirque', 'circus'],
  ['タクシー', 'taxi'], ['テスト', 'test, examen'], ['トースト', 'pain grillé', 'toast'], ['セーター', 'pull', 'sweater'], ['スカート', 'jupe', 'skirt'], ['ステーキ', 'steak'],
  ['テニス', 'tennis'], ['カヌー', 'canoë'], ['ノート', 'cahier', 'note'], ['ネクタイ', 'cravate', 'necktie'], ['スニーカー', 'baskets', 'sneakers'],
  ['コーヒー', 'café', 'coffee'], ['ナイフ', 'couteau', 'knife'], ['ハート', 'cœur', 'heart'], ['ヒーター', 'chauffage', 'heater'],
  ['トマト', 'tomate'], ['ハム', 'jambon', 'ham'], ['メモ', 'note, mémo'], ['マイク', 'micro', 'mic'], ['ミニ', 'mini'], ['スマホ', 'smartphone', 'sma(rt) pho(ne)'],
  ['タイヤ', 'pneu', 'tyre'], ['ユーモア', 'humour', 'humour'], ['ヨーヨー', 'yo-yo'], ['ヨット', 'voilier', 'yacht'],
  ['ホテル', 'hôtel'], ['トイレ', 'toilettes', 'toilet'], ['カメラ', 'appareil photo', 'camera'], ['ミルク', 'lait', 'milk'], ['カレー', 'curry'], ['クリスマス', 'Noël', 'Christmas'], ['アメリカ', 'États-Unis', 'America'], ['タオル', 'serviette', 'towel'], ['ルール', 'règle', 'rule'], ['ロシア', 'Russie'],
  ['ラーメン', 'ramen'], ['レストラン', 'restaurant'], ['ワイン', 'vin', 'wine'], ['フランス', 'France'], ['レモン', 'citron', 'lemon'], ['メロン', 'melon'], ['マラソン', 'marathon'],
  ['ガム', 'chewing-gum', 'gum'], ['ゲーム', 'jeu, jeu vidéo', 'game'], ['チーズ', 'fromage', 'cheese'], ['エスカルゴ', 'escargot'], ['ゴルフ', 'golf'], ['サイズ', 'taille', 'size'], ['ズボン', 'pantalon', 'jupon (du français !)'],
  ['パン', 'pain', 'du portugais « pão »'], ['ビール', 'bière', 'beer'], ['バス', 'bus'], ['ドア', 'porte', 'door'], ['バナナ', 'banane'], ['ピザ', 'pizza'], ['テレビ', 'télévision', 'televi(sion)'], ['コンビニ', 'supérette 24 h/24', 'conveni(ence store)'], ['デパート', 'grand magasin', 'depart(ment store)'], ['スーパー', 'supermarché', 'super'], ['サラダ', 'salade'], ['エレベーター', 'ascenseur', 'elevator'], ['アルバイト', 'petit boulot', 'de l’allemand « Arbeit »'], ['アンケート', 'questionnaire', 'enquête (du français !)'], ['パスポート', 'passeport', 'passport'],
  ['シャツ', 'chemise', 'shirt'], ['シャワー', 'douche', 'shower'], ['チョコレート', 'chocolat', 'chocolate'], ['キャベツ', 'chou', 'cabbage'],
  ['ジュース', 'jus, boisson sucrée', 'juice'], ['メニュー', 'menu'], ['ニュース', 'informations', 'news'], ['コンピューター', 'ordinateur', 'computer'],
  ['チケット', 'ticket, billet'], ['ベッド', 'lit', 'bed'], ['サッカー', 'football', 'soccer'], ['サンドイッチ', 'sandwich'], ['カフェ', 'café (le lieu)'], ['フォーク', 'fourchette', 'fork'], ['ソファ', 'canapé', 'sofa'], ['パーティー', 'fête', 'party'], ['クロワッサン', 'croissant'], ['チェック', 'vérification', 'check'], ['ロッカー', 'consigne, casier', 'locker'],
];

// Les gares. Chaque groupe de kana est une vraie ville ; on descend le Japon du nord au sud.
// id, rangées, ville, kanji, lat, lon, motif du tampon, le détail à savoir
const H_STATIONS = [
  ['H01', 'a', 'Wakkanai', '稚内', 45.42, 141.68, 'neige', 'La ville la plus au nord du Japon. Par temps clair, on voit la Russie depuis le cap Sōya.'],
  ['H02', 'k', 'Asahikawa', '旭川', 43.77, 142.36, 'pingouin', 'Son zoo est célèbre pour la promenade des manchots dans la neige, l’hiver.'],
  ['H03', 's', 'Sapporo', '札幌', 43.06, 141.35, 'biere', 'Capitale de Hokkaidō : bière, ramen au miso et festival de sculptures de neige en février.'],
  ['H04', 't', 'Otaru', '小樽', 43.19, 140.99, 'lanterne', 'Un ancien port de commerce : canal éclairé au gaz, verreries et sushis très frais.'],
  ['H05', 'n', 'Hakodate', '函館', 41.77, 140.73, 'calmar', 'La vue de nuit depuis le mont Hakodate et le marché du matin, où l’on pêche son calmar.'],
  ['H06', 'h', 'Aomori', '青森', 40.82, 140.75, 'pomme', 'Le pays de la pomme japonaise, et des chars lumineux géants du Nebuta en août.'],
  ['H07', 'm', 'Hirosaki', '弘前', 40.6, 140.46, 'sakura', 'Un château entouré de milliers de cerisiers : les pétales recouvrent les douves fin avril.'],
  ['H08', 'y', 'Morioka', '盛岡', 39.7, 141.15, 'nouilles', 'La ville des wanko soba : on vous ressert des mini-bols jusqu’à ce que vous posiez le couvercle.'],
  ['H09', 'r', 'Akita', '秋田', 39.72, 140.1, 'chien', 'La région des chiens Akita : Hachikō, le plus fidèle de tous, est né près d’ici, à Ōdate.'],
  ['H10', 'w', 'Sendai', '仙台', 38.26, 140.88, 'etoile', 'La plus grande fête de Tanabata, en août, et la langue de bœuf grillée.'],
  ['H11', 'g z', 'Aizu', '会津', 37.49, 139.93, 'chateau', 'Ville de samouraïs. Le petit bœuf rouge Akabeko, qui hoche la tête, vient d’ici.'],
  ['H12', 'd b p', 'Nikkō', '日光', 36.75, 139.6, 'singe', 'Les trois singes « ne rien voir, ne rien dire, ne rien entendre » sont sculptés au sanctuaire Tōshō-gū.'],
  ['H13', 'ky sh ch ny', 'Kawagoe', '川越', 35.92, 139.48, 'tour', 'La « petite Edo » : des entrepôts d’argile noire et une tour-cloche, à une demi-heure de train d’Ikebukuro.'],
  ['H14', 'hy my ry gy j by py', 'Kamakura', '鎌倉', 35.32, 139.55, 'bouddha', 'Un grand Bouddha de bronze, assis en plein air depuis la catastrophe de 1498 : un séisme, suivi dit-on d’un tsunami, a détruit la salle qui l’abritait.'],
  ['H15', '*H', 'Tōkyō', '東京', 35.68, 139.77, 'tokyo', 'Terminus des hiragana. La gare de Tokyo est la plus fréquentée du pays en nombre de trains : plus de 3 000 par jour.'],
];
const K_STATIONS = [
  ['K01', 'a', 'Yokohama', '横浜', 35.45, 139.63, 'bateau', 'Port ouvert au commerce étranger en 1859. Beaucoup de nouveautés y ont débarqué, avec leurs noms venus d’ailleurs, aujourd’hui écrits en katakana.'],
  ['K02', 'k', 'Hakone', '箱根', 35.23, 139.1, 'fuji', 'Lac, sources chaudes et torii les pieds dans l’eau, avec le mont Fuji en fond.'],
  ['K03', 's', 'Nagoya', '名古屋', 35.18, 136.91, 'chateau', 'Un château coiffé de deux poissons dorés à tête de tigre, et le porc pané au miso rouge.'],
  ['K04', 't', 'Takayama', '高山', 36.15, 137.25, 'montagne', 'Les ruelles en bois des Alpes japonaises, et les toits de chaume de Shirakawa-gō tout près.'],
  ['K05', 'n', 'Kanazawa', '金沢', 36.56, 136.65, 'lanterne', 'Le jardin Kenroku-en, et presque toute la feuille d’or fabriquée au Japon.'],
  ['K06', 'h', 'Kyōto', '京都', 34.99, 135.76, 'torii', 'Des milliers de torii vermillon grimpent la montagne au sanctuaire Fushimi Inari.'],
  ['K07', 'm', 'Nara', '奈良', 34.68, 135.83, 'cerf', 'Plus de mille cerfs en liberté. Beaucoup s’inclinent pour réclamer un biscuit.'],
  ['K08', 'y', 'Ōsaka', '大阪', 34.69, 135.5, 'takoyaki', 'La capitale de la bonne bouffe : takoyaki, okonomiyaki. La devise : kuidaore, manger à s’en ruiner.'],
  ['K09', 'r', 'Kōbe', '神戸', 34.69, 135.19, 'tour', 'Le bœuf de Kōbe, bien sûr, mais aussi Nankinmachi, l’un des trois grands quartiers chinois du pays.'],
  ['K10', 'w', 'Himeji', '姫路', 34.84, 134.69, 'chateau', 'Le « château du Héron blanc », jamais détruit depuis plus de quatre siècles.'],
  ['K11', 'g z', 'Naoshima', '直島', 34.46, 133.99, 'citrouille', 'L’île de l’art contemporain : une citrouille à pois de Yayoi Kusama vous attend face à la mer.'],
  ['K12', 'd b p', 'Hiroshima', '広島', 34.39, 132.46, 'grue', 'Ville de la paix et de ses grues en papier. À moins d’une heure, le torii flottant de Miyajima.'],
  ['K13', 'ky sh ch ny', 'Fukuoka', '福岡', 33.59, 130.4, 'nouilles', 'La patrie des ramen de Hakata, au bouillon de porc tonkotsu, à déguster le soir dans un yatai au bord de la rivière.'],
  ['K14', 'hy my ry gy j by py', 'Kagoshima', '鹿児島', 31.59, 130.55, 'volcan', 'Face à la ville, le volcan Sakurajima, toujours actif, crache souvent son panache de cendres.'],
  ['K15', '*K', 'Naha', '那覇', 26.21, 127.68, 'palmier', 'Terminus sous les palmiers d’Okinawa, l’ancien royaume de Ryūkyū, avec sa langue et sa cuisine.'],
];

// Règles montrées en ouverture de certaines gares : [titre, exemple, texte]
const RULES = {
  K01: [['Le trait qui allonge', 'ー', 'En katakana, une voyelle longue s’écrit avec un simple trait : ケーキ se lit « kēki ». Vous allez le voir partout.']],
  H06: [['は et へ ont deux vies', 'は → wa', 'Quand ils servent de particule, は se lit « wa » et へ se lit « é ». Dans un mot, ils gardent leur son normal.']],
  H11: [['Les deux petits traits', 'か → が', 'Les « dakuten » ゛ font vibrer le son : k devient g, s devient z. Vous connaissez déjà la forme !']],
  H12: [['Le petit rond', 'は → ば → ぱ', 'Deux traits ゛ : h devient b. Un petit rond ゜ : h devient p. Et t devient d. ぢ et づ se disent « ji » et « zu », mais ils sont rares.']],
  K11: [['Même principe qu’en hiragana', 'カ → ガ', 'Les deux petits traits ゛ font vibrer le son : k devient g, s devient z.']],
  K12: [['Traits ou rond ?', 'ハ → バ → パ', '゛ donne b et d, ゜ donne p. Les mots étrangers en raffolent : パン, ビール, バス…']],
  H13: [['Deux kana, un seul son', 'き + ゃ = きゃ', 'Un kana en « i » suivi d’un petit ゃ, ゅ ou ょ : les deux fusionnent. きゃ se dit « kya », en une seule fois.']],
  H14: [['La suite, même recette', 'り + ょ = りょ', 'ひ, み, り, ぎ, じ, び, ぴ se combinent de la même façon. Rien à apprendre de neuf, juste à s’habituer.']],
  K13: [['Les combinaisons', 'シ + ャ = シャ', 'Comme en hiragana : le petit ャ, ュ ou ョ fusionne avec le kana qui précède.']],
  K14: [['La suite, même recette', 'ジ + ュ = ジュ', 'ヒ, ミ, リ, ギ, ジ, ビ, ピ se combinent de la même façon.']],
  H15: [['Le petit っ', 'きって = kitte', 'Un petit っ ne se prononce pas : il marque une courte pause et double la consonne suivante.'], ['Les voyelles longues', 'とうきょう', 'う après un son en « o » l’allonge : とう se dit « tō ». い après un « é » fait pareil : せんせい se dit {sensei}. Tenir la voyelle change le sens, alors prenez votre temps.']],
  K15: [['Des sons venus d’ailleurs', 'フ + ォ = フォ', 'Pour écrire des mots étrangers, on combine avec de petites voyelles : ファ fa, ティ ti, ウィ wi, チェ che.'], ['Le petit ッ', 'チケット', 'Comme en hiragana : une courte pause, et la consonne suivante est doublée.']],
};

/* ---------- Construction ---------- */
const toKata = s => s.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));
const toHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const KANA = {}; // caractère -> { k, r, s (h|k), row, st }
const STATIONS = [];
for (const [script, list] of [['h', H_STATIONS], ['k', K_STATIONS]]) {
  for (const [id, rows, city, kanji, lat, lon, motif, fact] of list) {
    const st = { id, line: script, city, kanji, lat, lon, motif, fact, kana: [], rules: RULES[id] || [] };
    const add = (k, r, row) => { KANA[k] = { k, r, s: script, row, st: id }; st.kana.push(k); };
    for (const r of rows.split(' ')) {
      const row = ROWS.find(x => x[0] === r), combo = COMBOS.find(x => x[0] === r);
      if (row) row[1].split(' ').forEach((ro, i) => add([...row[script === 'h' ? 2 : 3]][i], ro, r));
      else if (combo) combo[2].split(' ').forEach((ro, i) => { const k = combo[1] + 'ゃゅょ'[i]; add(script === 'h' ? k : toKata(k), ro, r); });
      else if (r === '*K') EXTRAS.forEach(([k, ro]) => add(k, ro, 'x'));
    }
    STATIONS.push(st);
  }
}
const stationById = id => STATIONS.find(s => s.id === id);

// Découpe un mot en unités sonores : « きょう » -> きょ, う
function splitKana(w) {
  const out = [];
  for (const c of w) { if (/[ゃゅょャュョァィゥェォ]/.test(c) && out.length) out[out.length - 1] += c; else out.push(c); }
  return out;
}
// Romaji d'un mot (Hepburn, voyelles longues surmontées d'un trait)
const VOW = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };
// Verbes dont le う final se prononce à part : おもう se dit « omou », pas « omō »
const VERB_OU = new Set(['おもう', 'まよう', 'さそう', 'あらそう', 'そろう', 'ととのう', 'せおう', 'におう', 'おおう']);
function romajiWord(w) {
  if (VERB_OU.has(w)) return romajiWord(w.slice(0, -1)) + 'u';
  let r = '', dbl = false;
  const us = splitKana(w);
  for (const [i, u] of us.entries()) {
    // ん devant une voyelle ou un y : « man'ichi », « hon'ya »
    if ((u === 'ん' || u === 'ン') && /^[あいうえおやゆよアイウエオヤユヨ]/.test(us[i + 1] || '')) { r += "n'"; continue; }
    if (u === 'っ' || u === 'ッ') { dbl = true; continue; }
    if (u === 'ー') { const l = r.slice(-1); r = r.slice(0, -1) + (VOW[l] || l); continue; }
    let s = KANA[u] ? KANA[u].r : u;
    if (dbl) { s = (s.startsWith('ch') ? 't' : s[0]) + s; dbl = false; }
    const l = r.slice(-1);
    if ((u === 'う' && (l === 'o' || l === 'u')) || (u === 'お' && l === 'o') || (u === 'あ' && l === 'a')) { r = r.slice(0, -1) + VOW[l]; continue; }
    r += s;
  }
  return r;
}
/* Phonétique à lire comme du français, tirée du romaji : « konnichiwa » -> « konn-ni-tchi-wa ».
   L'accent circonflexe allonge la voyelle. « sh » reste « sh » pour ne pas confondre し avec ち. */
const P_VOW = { a: 'a', i: 'i', u: 'ou', e: 'é', o: 'o', ā: 'â', ī: 'î', ū: 'oû', ē: 'ê', ō: 'ô' };
const P_CON = { ch: 'tch', j: 'dj' };
// Finales où le i et le u ne s'entendent presque pas
const P_END = [['mashita', ['mash', 'ta']], ['mashite', ['mash', 'té']], ['deshita', ['désh', 'ta']], ['masu', ['mass']], ['desu', ['déss']], ['suki', ['ski']]];
function phon(romaji) {
  return romaji.split(' ').map(word => {
    let w = word.toLowerCase(), tail = []; if (!/[aiueoāīūēō]/.test(w) || /^[A-Z]$/.test(word)) return word;
    for (const [e, t] of P_END) if (w.endsWith(e) && !w.endsWith('t' + e)) { w = w.slice(0, -e.length); tail = t; break; }
    w = w.replace(/^(te|ke|de)(?=ire$|ito$|iri)|([td]e)(?=i(ru|ta|nai|nakatta|te|reba|tara)$)/, '$&|'); if (tail[0] === 'mass' || tail[0] === 'mash') w = w.replace(/([td]e)i$/, '$1|i'); // te + iru : deux sons, pas un son long
    w = w.replace(/ei/g, 'ē').replace(/ii/g, 'ī'); const out = [];
    for (const m of w.matchAll(/(n)(?![yaiueoāīūēō])|([kstpdg])(?=\2|ch)|([kgnhmrbp]y|sh|ch|ts|[kgsztdnhbpmyrwfj])?([aiueoāīūēō])/g)) {
      const coda = m[1] ? (/^[bpm]/.test(w.slice(m.index + 1)) ? 'mm' : 'nn') : m[2];
      if (coda) { if (out.length) out[out.length - 1] += coda; else out.push(coda); continue; }
      const c = m[3] || '', v = m[4]; out.push((c === 'g' && /[iīeē]/.test(v) ? 'gu' : P_CON[c] || c) + P_VOW[v]);
    }
    return [...out, ...tail].join('-');
  }).join(' ');
}
// Les mots, avec l'indice de la dernière gare nécessaire pour les lire
const needed = (w, line) => Math.max(...splitKana(w).map(u => {
  if (u === 'ー') return 0;
  if (/[っッ]/.test(u)) return 14;
  const k = KANA[u]; return k ? STATIONS.filter(s => s.line === line).findIndex(s => s.id === k.st) : 99;
}));
// Pour la voix : l'écriture courante lève les doutes (はし peut être « baguettes » ou « pont »)
const VOICE = { はし: '箸', あめ: '雨', かき: '柿', かみ: '紙', はな: '花', しろ: '城', うみ: '海', つき: '月', よる: '夜', はる: '春', なつ: '夏', あき: '秋', ふゆ: '冬', いけ: '池', こえ: '声', した: '下', うえ: '上', しお: '塩', ふね: '船', そら: '空', かぜ: '風', もも: '桃', むし: '虫', あさ: '朝', かさ: '傘', いす: '椅子', ゆき: '雪', とり: '鳥', くるま: '車', みみ: '耳', かぎ: '鍵', みず: '水', ぶた: '豚', きって: '切手', いしゃ: '医者', じしょ: '辞書', よこ: '横', あお: '青', あか: '赤', かお: '顔', えき: '駅', にく: '肉', ほし: '星', くつ: '靴', いぬ: '犬', ねこ: '猫', やま: '山', ゆめ: '夢', ほん: '本', せかい: '世界', でんわ: '電話', てんき: '天気', せんせい: '先生', しゃしん: '写真', りょこう: '旅行', りょかん: '旅館', ひつじ: '羊', たまご: '卵', そば: '蕎麦', くすり: '薬', さかな: '魚', とけい: '時計', ちかてつ: '地下鉄', びょういん: '病院', がっこう: '学校', ざっし: '雑誌', とうきょう: '東京', おんせん: '温泉' };
const WORDS = [
  ...WORDS_H.map(([k, fr]) => ({ k, fr, s: 'h', v: VOICE[k] || k, r: romajiWord(k), n: needed(k, 'h') })),
  ...WORDS_K.map(([k, fr, hint]) => ({ k, fr, s: 'k', hint, v: k, r: romajiWord(k), n: needed(k, 'k') })),
];
// Ce qu'on accepte au clavier, accents et longueurs ignorés
const plain = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/ou|oo/g, 'o').replace(/uu/g, 'u').replace(/aa/g, 'a').replace(/ee/g, 'e').replace(/ii/g, 'i');
const romajiOk = (input, r) => { const a = input.trim().toLowerCase(); return a === r || (ALT[r] || []).includes(a); };
const twinsOf = k => TWINS.filter(t => t[0].includes(k)).flatMap(t => [...t[0]]).filter(c => c !== k);
