// Ligne Voyage : phrases utiles, mémos de grammaire, culture, fêtes et préparation du départ.
// Les mots que la règle générale lirait mal
const ROMA = { は: 'wa', へ: 'e', を: 'o', では: 'dewa', こんにちは: 'konnichiwa', こんばんは: 'konbanwa',
    // は se lit « wa » aussi à l'intérieur de ces mots ; et deux voyelles de deux mots collés ne s'allongent pas
    それでは: 'soredewa', または: 'matawa', じつは: 'jitsuwa', あるいは: 'aruiwa', まずは: 'mazu wa', はない: 'wa nai', はいけない: 'wa ikenai', ことはない: 'koto wa nai', はもちろん: 'wa mochiron', はたぶん: 'wa tabun', はやはり: 'wa yahari', はたしか: 'wa tashika', からには: 'kara ni wa', にしては: 'ni shite wa', としては: 'to shite wa', とはかぎら: 'to wa kagira',
    みずうみ: 'mizuumi', ものおと: 'monooto', ものおき: 'monooki', しょうか: 'shōka',
    そのうち: 'sonouchi', そのうえ: 'sonoue', じょおう: 'joō', ふうん: 'fuun', うろうろ: 'urouro' };

// id, titre, kana, motif, [titre du mémo, exemple, texte], phrases
// phrase : [en kana avec espaces, écriture réelle, français, note]
const UNITS = [
  ['V01', 'Saluer', 'あいさつ', 'main', ['La politesse se règle', 'ありがとう ございます', 'Ajouté à ありがとう ou à おはよう, ございます rend la formule plus polie. Avec un inconnu, gardez la forme longue ; avec un ami, la courte suffit.'], [
    ['こんにちは', 'こんにちは', 'bonjour (en journée)', 'Le は final se lit « wa ».'],
    ['おはよう ございます', 'おはようございます', 'bonjour (le matin)', 'Jusqu’à dix heures environ.'],
    ['こんばんは', 'こんばんは', 'bonsoir'],
    ['ありがとう ございます', 'ありがとうございます', 'merci beaucoup'],
    ['すみません', 'すみません', 'excusez-moi, pardon', 'Le mot le plus utile du voyage : pour appeler, s’excuser ou remercier.'],
    ['はい', 'はい', 'oui'],
    ['いいえ', 'いいえ', 'non', 'Un peu sec. Pour refuser, on dit plus volontiers {chotto}, en laissant traîner.'],
    ['おねがい します', 'お願いします', 's’il vous plaît'],
    ['さようなら', 'さようなら', 'au revoir', 'Plutôt définitif. Entre amis, on dit {mata ne}, à bientôt.'],
  ]],
  ['V02', 'Se présenter', 'じこしょうかい', 'carte', ['A は B です', 'わたし は フランスじん です', 'は (lu « wa ») annonce de quoi on parle, です termine la phrase poliment, un peu comme « c’est ». En japonais, le verbe se place à la fin.'], [
    ['はじめまして', 'はじめまして', 'enchanté(e)'],
    ['わたし は レオ です', '私はレオです', 'je suis Léo', 'Remplacez par votre prénom. Pas de さん après son propre nom !'],
    ['フランス から きました', 'フランスから来ました', 'je viens de France'],
    ['フランスじん です', 'フランス人です', 'je suis français(e)'],
    ['にほんご が すこし わかります', '日本語が少しわかります', 'je comprends un peu le japonais'],
    ['おなまえ は なん ですか', 'お名前は何ですか', 'comment vous appelez-vous ?', 'Plus doux encore : {o-namae wa}, en laissant la phrase en suspens.'],
    ['よろしく おねがい します', 'よろしくお願いします', 'ravi(e) de faire votre connaissance', 'Intraduisible : « je compte sur votre bienveillance ».'],
    ['にほん が だいすき です', '日本が大好きです', 'j’adore le Japon'],
  ]],
  ['V03', 'Compter', 'かず', 'des', ['Les nombres se construisent', 'に + じゅう + さん = 23', 'Deux-dix-trois, c’est 23. Attention à 10 000 : il a son propre mot, {man}. 20 000 se dit donc {ni-man}.'], [
    ['いち', '一', 'un'], ['に', '二', 'deux'], ['さん', '三', 'trois'],
    ['よん', '四', 'quatre', 'Se dit aussi {shi}, évité car c’est aussi le mot « mort ».'],
    ['ご', '五', 'cinq'], ['ろく', '六', 'six'], ['なな', '七', 'sept', 'Se dit aussi {shichi}, par exemple pour 7 heures.'], ['はち', '八', 'huit'], ['きゅう', '九', 'neuf', 'Se dit aussi {ku}, par exemple pour 9 heures.'], ['じゅう', '十', 'dix'],
    ['ひゃく', '百', 'cent'], ['せん', '千', 'mille'], ['いちまん', '一万', 'dix mille'],
  ]],
  ['V04', 'Acheter', 'かいもの', 'sac', ['Ici, là, là-bas', 'これ · それ · あれ', 'これ : près de moi. それ : près de vous. あれ : loin de nous deux. Montrez l’objet, dites これ を ください, et vos courses sont faites.'], [
    ['これ は いくら ですか', 'これはいくらですか', 'combien ça coûte ?'],
    ['これ を ください', 'これをください', 'je voudrais ceci'],
    ['みて いる だけ です', '見ているだけです', 'je regarde seulement'],
    ['カード は つかえますか', 'カードは使えますか', 'acceptez-vous la carte ?', 'Mot à mot : la carte est-elle utilisable ?'],
    ['ふくろ を ください', '袋をください', 'un sac, s’il vous plaît', 'Les sacs sont payants presque partout.'],
    ['あたためて ください', '温めてください', 'réchauffez-le, s’il vous plaît', 'Au konbini, pour votre bentō.'],
    ['もっと ちいさい の は ありますか', 'もっと小さいのはありますか', 'avez-vous plus petit ?'],
    ['げんきん', '現金', 'argent liquide'],
    ['レシート', 'レシート', 'ticket de caisse'],
  ]],
  ['V05', 'Manger', 'たべる', 'bol', ['Commander sans stress', '… を ください', 'Le nom du plat + を ください suffit. Pour en avoir deux, dites {futatsu} juste avant ください. Pas de pourboire au Japon : on viendrait vous rendre la monnaie.'], [
    ['ふたり です', '二人です', 'nous sommes deux', 'Seul : {hitori}. À trois : {san-nin}.'],
    ['メニュー を ください', 'メニューをください', 'le menu, s’il vous plaît'],
    ['おすすめ は なん ですか', 'おすすめは何ですか', 'que conseillez-vous ?'],
    ['おみず を ください', 'お水をください', 'de l’eau, s’il vous plaît', 'Gratuite, et souvent servie d’office.'],
    ['いただきます', 'いただきます', 'bon appétit', 'Se dit avant de manger, pour remercier du repas.'],
    ['おいしい です', '美味しいです', 'c’est délicieux'],
    ['にく は たべません', '肉は食べません', 'je ne mange pas de viande', 'Ni de poisson : {sakana mo tabemasen}. Prévenez, car le bouillon {dashi} en contient presque toujours.'],
    ['アレルギー が あります', 'アレルギーがあります', 'j’ai une allergie', 'Nommez l’aliment d’abord : {tamago no arerugī ga arimasu}, je suis allergique aux œufs.'],
    ['おかいけい おねがい します', 'お会計お願いします', 'l’addition, s’il vous plaît'],
    ['ごちそうさま でした', 'ごちそうさまでした', 'merci pour ce repas', 'En partant, à l’équipe du restaurant.'],
  ]],
  ['V06', 'Prendre le train', 'でんしゃ', 'train', ['に : la destination', 'きょうと に いきます', 'に marque l’endroit où l’on va, で le moyen ou le lieu de l’action : {densha de ikimasu}, j’y vais en train.'], [
    ['えき は どこ ですか', '駅はどこですか', 'où est la gare ?'],
    ['きょうと に いきます', '京都に行きます', 'je vais à Kyoto'],
    ['きっぷ を にまい ください', '切符を二枚ください', 'deux billets, s’il vous plaît'],
    ['この でんしゃ は しんじゅく に いきますか', 'この電車は新宿に行きますか', 'ce train va-t-⁠il à Shinjuku ?'],
    ['なんばんせん ですか', '何番線ですか', 'c’est quelle voie ?'],
    ['つぎ は どこ ですか', '次はどこですか', 'quel est le prochain arrêt ?'],
    ['のりかえ', '乗り換え', 'correspondance'],
    ['でぐち', '出口', 'sortie'],
    ['しんかんせん', '新幹線', 'train à grande vitesse'],
  ]],
  ['V07', 'Trouver son chemin', 'みち', 'boussole', ['か fait la question', '… どこ ですか', 'Ajoutez か à la fin et la phrase devient une question. L’ordre des mots ne bouge pas, et pas besoin de point d’interrogation.'], [
    ['トイレ は どこ ですか', 'トイレはどこですか', 'où sont les toilettes ?'],
    ['ここ は どこ ですか', 'ここはどこですか', 'où sommes-nous ?'],
    ['みぎ', '右', 'à droite'], ['ひだり', '左', 'à gauche'], ['まっすぐ', 'まっすぐ', 'tout droit'],
    ['ちかい ですか', '近いですか', 'est-ce près d’ici ?'],
    ['あるいて いけますか', '歩いて行けますか', 'peut-on y aller à pied ?'],
    ['みち に まよいました', '道に迷いました', 'je suis perdu(e)'],
    ['しゃしん を とって も いい ですか', '写真を撮ってもいいですか', 'puis-je prendre une photo ?'],
  ]],
  ['V08', 'Dormir', 'とまる', 'lit', ['Il y a, ou pas', 'あります · います', 'あります pour les choses, います pour les êtres vivants. {Wi-Fi wa arimasu ka} : y a-t-il du Wi-Fi ?'], [
    ['よやく して あります', '予約してあります', 'j’ai une réservation'],
    ['チェックイン おねがい します', 'チェックインお願いします', 'l’enregistrement, s’il vous plaît'],
    ['ワイファイ は ありますか', 'Wi-Fiはありますか', 'y a-t-il du Wi-Fi ?'],
    ['にもつ を あずけて も いい ですか', '荷物を預けてもいいですか', 'puis-je laisser mes bagages ?'],
    ['へや', '部屋', 'chambre'], ['かぎ', '鍵', 'clé'],
    ['おふろ は なんじ から ですか', 'お風呂は何時からですか', 'le bain ouvre à quelle heure ?'],
    ['あさごはん', '朝ご飯', 'petit-déjeuner', 'Sur les panneaux d’hôtel, vous lirez plutôt 朝食, {chōshoku}.'],
    ['おやすみ なさい', 'おやすみなさい', 'bonne nuit'],
  ]],
  ['V09', 'L’heure et les jours', 'じかん', 'horloge', ['L’heure, un nombre et じ', 'しち + じ = 7 h', 'Le nombre + じ. Trois exceptions : 4 h {yoji}, 7 h {shichiji}, 9 h {kuji}. Et はん après l’heure veut dire « et demie ».'], [
    ['いま なんじ ですか', '今何時ですか', 'quelle heure est-il ?'],
    ['きょう', '今日', 'aujourd’hui'], ['あした', '明日', 'demain'], ['きのう', '昨日', 'hier'],
    ['しちじ はん', '七時半', 'sept heures et demie'],
    ['ごぜん', '午前', 'le matin, avant midi'], ['ごご', '午後', 'l’après-midi'],
    ['げつようび', '月曜日', 'lundi', 'Littéralement, le jour de la lune, comme en français.'],
    ['どようび', '土曜日', 'samedi'], ['にちようび', '日曜日', 'dimanche', 'Le jour du soleil.'],
    ['なんじ まで ですか', '何時までですか', 'c’est ouvert jusqu’à quelle heure ?'],
  ]],
  ['V10', 'En cas de pépin', 'たすけて', 'croix', ['Où ça fait mal', '… が いたい です', 'La partie du corps + が いたい です. {atama} : la tête. {onaka} : le ventre. {ha} : les dents. Numéros : 119 pour l’ambulance et les pompiers, 110 pour la police.'], [
    ['たすけて ください', '助けてください', 'aidez-moi, s’il vous plaît'],
    ['びょういん に いきたい です', '病院に行きたいです', 'je voudrais aller à l’hôpital'],
    ['おなか が いたい です', 'お腹が痛いです', 'j’ai mal au ventre'],
    ['くすり が ほしい です', '薬が欲しいです', 'je voudrais un médicament'],
    ['さいふ を なくしました', '財布をなくしました', 'j’ai perdu mon portefeuille', 'Filez au {kōban}, le petit poste de police : les objets perdus y reviennent très souvent.'],
    ['パスポート を なくしました', 'パスポートをなくしました', 'j’ai perdu mon passeport'],
    ['わかりません', 'わかりません', 'je ne comprends pas'],
    ['もう いちど おねがい します', 'もう一度お願いします', 'encore une fois, s’il vous plaît'],
    ['えいご は はなせますか', '英語は話せますか', 'parlez-vous anglais ?'],
    ['だいじょうぶ です', '大丈夫です', 'ça va, tout va bien', 'Sert aussi à refuser poliment : « non merci, ça ira ».'],
  ]],
].map(([id, title, kana, motif, memo, ph]) => ({ id, line: 'v', title, kana, motif, memo, items: ph.map(([k, jp, fr, note], i) => ({ id: id + '.' + i, k, jp, fr, note, v: vox(jp), r: romajiPhrase(k), tk: k.split(' ') })) }));
const unitById = id => ALL_UNITS.find(u => u.id === id);

// Pour la voix : on écrit en kana les mots que les kanji laissent ambigus (明日 : ashita ou asu)
function vox(jp) {
  const D = [
    ['何時まで', 'なんじまで'], ['何時', 'なんじ'], ['何番線', 'なんばんせん'], ['何名', 'なんめい'], ['何です', 'なんです'], ['何と', 'なんと'], ['二人', 'ふたり'], ['明日', 'あした'], ['昨日', 'きのう'], ['今日', 'きょう'],
    ['四時', 'よじ'], ['七時', 'しちじ'], ['九時', 'くじ'], ['日本語', 'にほんご'], ['日本', 'にほん'], ['お腹', 'おなか'], ['空きました', 'すきました'], ['一万', 'いちまん'], ['六百八十円', 'ろっぴゃくはちじゅう円'], ['十分くらい', 'じゅっぷんくらい'],
    ['一泊', 'いっぱく'], ['他の', 'ほかの'], ['辛く', 'からく'], ['次の角', '次のかど'], ['今ご飯', '今、ご飯'],
  ];
  return { 四: 'よん', 七: 'なな', 九: 'きゅう' }[jp] || D.reduce((s, [a, b]) => s.replaceAll(a, b), jp);
}
function romajiPhrase(p) {
  // le か des questions s'écrit à part : « desu ka »
  return p.replace(/っ /g, 'っ').split(' ').map(w => ROMA[w] || (/(.す|した|せん|しょう)か$/.test(w) ? romajiWord(w.slice(0, -1)) + ' ka' : romajiWord(w))).join(' ');
}

/* ---------- Savoir-vivre : jeu « Ça se fait ? » ---------- */
// [situation, se fait ?, explication]
const MANNERS = [
  ['Aspirer ses ramen bruyamment', 1, 'C’est admis, et même naturel : l’air refroidit les nouilles et libère les arômes.'],
  ['Laisser un pourboire au restaurant', 0, 'On courra après vous pour vous rendre l’argent. Un {gochisōsama deshita} fait bien plus plaisir.'],
  ['Téléphoner dans le train', 0, 'On met son téléphone en silencieux (« manner mode ») et on sort sur le quai pour appeler.'],
  ['Planter ses baguettes debout dans le riz', 0, 'C’est un geste de funérailles. Posez-les sur le repose-baguettes.'],
  ['Se laver entièrement avant d’entrer dans l’onsen', 1, 'Indispensable : le bain est partagé, on y entre propre et sans maillot.'],
  ['Retirer ses chaussures en entrant dans une maison', 1, 'Dans l’entrée, {genkan}, pointes tournées vers la sortie. Prévoyez des chaussettes présentables.'],
  ['Manger en marchant dans une rue bondée', 0, 'Mal vu dans beaucoup de quartiers. On mange à côté du stand, et on lui rend ses déchets.'],
  ['Tendre sa carte de visite à deux mains', 1, 'Et on la reçoit à deux mains aussi, en prenant le temps de la lire. En boutique, l’argent se pose dans le petit plateau prévu.'],
  ['Passer la nourriture de baguettes à baguettes', 0, 'Encore un geste de funérailles. Posez le morceau dans l’assiette de votre voisin.'],
  ['Garder ses déchets sur soi toute la journée', 1, 'Les poubelles sont rares. On garde un petit sac et on jette à l’hôtel ou au konbini.'],
  ['Marcher au centre de l’allée d’un sanctuaire', 0, 'Le milieu est réservé aux divinités. Longez un côté, et saluez le torii en entrant.'],
  ['Porter un masque quand on est enrhumé', 1, 'Un geste banal de politesse, bien avant 2020.'],
  ['Se moucher bruyamment à table', 0, 'Mieux vaut renifler discrètement ou s’éclipser aux toilettes.'],
  ['Faire la queue derrière les marques au sol sur le quai', 1, 'Le train s’arrête pile devant. On laisse descendre, puis on monte.'],
];

/* ---------- Fêtes : [mois, nom, kana, texte] ---------- */
const FESTIVALS = [
  [1, 'Shōgatsu', 'しょうがつ', 'Le Nouvel An, la plus grande fête de l’année. Première visite au sanctuaire, cartes de vœux, et beaucoup de magasins fermés du 1er au 3.'],
  [2, 'Setsubun', 'せつぶん', 'Le 3 février en général, on jette des haricots grillés pour chasser les démons : {Oni wa soto}, « dehors les démons ! »'],
  [3, 'Hina matsuri', 'ひなまつり', 'Le 3 mars, fête des filles : on expose des poupées en costume de cour.'],
  [4, 'Hanami', 'はなみ', 'Pique-nique sous les cerisiers. La floraison commence vers la fin mars dans le sud et atteint Hokkaidō fin avril ou début mai.'],
  [5, 'Golden Week', 'ゴールデンウィーク', 'Plusieurs jours fériés d’affilée. Trains et hôtels pleins : réservez tôt, ou évitez.'],
  [6, 'Tsuyu', 'つゆ', 'La saison des pluies, et celle des hortensias. Un parapluie transparent du konbini fera l’affaire.'],
  [7, 'Tanabata et Gion', 'たなばた', 'Le 7 juillet, on accroche ses vœux aux bambous. À Kyoto, le Gion matsuri dure tout le mois.'],
  [8, 'Obon et feux d’artifice', 'おぼん', 'Mi-août, les familles accueillent leurs ancêtres. Danses, lanternes et immenses feux d’artifice.'],
  [9, 'Tsukimi', 'つきみ', 'On admire la pleine lune d’automne en mangeant des dango. Le Japon y voit un lapin.'],
  [10, 'Jidai matsuri', 'じだいまつり', 'Le 22 octobre à Kyoto, la « fête des époques » : un défilé en costumes traverse plus de mille ans d’histoire.'],
  [11, 'Momiji', 'もみじ', 'Les érables virent au rouge. Le plus beau moment pour Kyoto, avec le printemps.'],
  [12, 'Illuminations et Ōmisoka', 'おおみそか', 'Le 31, on mange des soba pour une longue vie, puis les cloches des temples sonnent 108 coups.'],
];

/* ---------- Valise ---------- */
const PACKING = [
  ['Papiers', ['Passeport valide toute la durée du séjour', 'Visit Japan Web rempli (facultatif, mais plus rapide)', 'Assurance voyage', 'Adresse du premier hôtel, en japonais']],
  ['Argent et transports', ['Carte bancaire sans frais à l’étranger', 'Un peu de yens en liquide', 'Carte Suica ou ICOCA, en plastique ou sur iPhone', 'Billets de Shinkansen ou pass étudiés']],
  ['Dans le sac', ['Adaptateur type A (deux fiches plates, 100 V)', 'eSIM ou Wi-Fi de poche', 'Chaussures faciles à retirer', 'Chaussettes sans trou', 'Petite serviette (peu de sèche-mains)', 'Sac pour les déchets']],
  ['Dans la tête', ['Lire les hiragana', 'Lire les katakana', 'Savoir dire « sumimasen »']],
];
