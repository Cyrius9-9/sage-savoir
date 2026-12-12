// Suite de la ligne Voyage, conversations, grammaire et premiers kanji.
// Même format partout : kana | écriture courante | français | note

const withR = (id, [k, jp, fr, note], i) => ({ id: `${id}.${i}`, k, jp, fr, note, v: vox(jp), r: romajiPhrase(k), tk: k.split(' ') });

/* ---------- Ligne Voyage, deuxième tronçon ---------- */
UNITS.push(...[
  ['V11', 'Faire connaissance', 'であい', 'main', ['Parler de soi sans « je »', 'パリ に すんで います', 'Quand c’est évident, le japonais laisse tomber « je » et « vous ». Répéter {watashi wa} à chaque phrase sonnerait lourd.'], `
おげんき ですか | お元気ですか | comment allez-vous ? | À quelqu’un qu’on n’a pas vu depuis un moment, pas au vendeur du coin.
げんき です | 元気です | je vais bien
にほん は はじめて です | 日本は初めてです | c’est ma première fois au Japon
どこ に すんで いますか | どこに住んでいますか | où habitez-vous ?
パリ に すんで います | パリに住んでいます | j’habite à Paris
おしごと は なん ですか | お仕事は何ですか | que faites-vous dans la vie ?
しゅみ は なん ですか | 趣味は何ですか | quels sont vos loisirs ?
にほんりょうり が すき です | 日本料理が好きです | j’aime la cuisine japonaise
おあい できて うれしい です | お会いできて嬉しいです | ravi(e) de vous rencontrer
また あいましょう | また会いましょう | à une prochaine fois`],
  ['V12', 'Réagir', 'あいづち', 'calmar', ['Écouter à la japonaise', 'そう です ね', 'On ponctue ce que dit l’autre de petits mots, sans attendre la fin : {hai}, {sō desu ne}, {naruhodo}. Se taire paraîtrait froid.'], `
そう です ね | そうですね | oui, c’est vrai | Sert aussi à gagner du temps pour réfléchir.
そう ですか | そうですか | ah, d’accord
ほんとう ですか | 本当ですか | vraiment ?
すごい | すごい | impressionnant !
なるほど | なるほど | je vois, c’est logique | Entre proches. Un peu familier avec un supérieur.
もちろん | もちろん | bien sûr
たぶん | 多分 | peut-être, sans doute
わかりました | 分かりました | entendu, compris
ちょっと まって ください | ちょっと待ってください | un instant, s’il vous plaît
どうぞ | どうぞ | allez-y, je vous en prie
どう いたしまして | どういたしまして | de rien
ごめん なさい | ごめんなさい | je suis désolé(e) | Pour un proche ou une vraie bêtise. Dans la rue, {sumimasen} suffit.`],
  ['V13', 'Se faire comprendre', 'ことば', 'lanterne', ['Le mot qui manque', 'にほんご で なん と いいますか', 'Montrez la chose et posez la question : on vous donnera le mot, et vous le retiendrez mieux que dans n’importe quelle leçon.'], `
ゆっくり はなして ください | ゆっくり話してください | parlez lentement, s’il vous plaît
これ は にほんご で なん と いいますか | これは日本語で何と言いますか | comment dit-on ceci en japonais ?
どう いう いみ ですか | どういう意味ですか | qu’est-ce que ça veut dire ?
ここ に かいて ください | ここに書いてください | écrivez-le ici, s’il vous plaît
にほんご は すこし だけ はなせます | 日本語は少しだけ話せます | je parle juste un peu japonais
えいご の メニュー は ありますか | 英語のメニューはありますか | avez-vous un menu en anglais ?
よめません | 読めません | je ne sais pas le lire
しりません | 知りません | je ne sais pas | Un peu sec. Plus doux : {wakarimasen}.
わすれました | 忘れました | j’ai oublié`],
  ['V14', 'Proposer une sortie', 'さそい', 'sakura', ['Refuser sans dire non', 'あした は ちょっと', 'On dit {chotto}, « un petit peu », et on laisse la phrase en l’air. Tout le monde comprend que c’est non.'], `
いっしょ に いきませんか | 一緒に行きませんか | on y va ensemble ?
いきましょう | 行きましょう | allons-y
なに を しますか | 何をしますか | qu’est-ce qu’on fait ?
いつ が いい ですか | いつがいいですか | quand est-ce que ça vous va ?
あした は どう ですか | 明日はどうですか | demain, ça vous va ?
いい です ね | いいですね | bonne idée !
あした は ちょっと | 明日はちょっと… | demain, c’est difficile… | Un refus poli, à comprendre comme un non.
なんじ に あいますか | 何時に会いますか | on se retrouve à quelle heure ?
えき の まえ で あいましょう | 駅の前で会いましょう | retrouvons-nous devant la gare
たのしみ に して います | 楽しみにしています | je m’en réjouis d’avance`],
  ['V15', 'Choisir en boutique', 'おみせ', 'sac', ['Je prends celui-ci', 'これ に します', 'La formule pour annoncer son choix, en boutique comme au restaurant : la chose choisie + {ni shimasu}.'], `
しちゃく して も いい ですか | 試着してもいいですか | puis-je l’essayer ?
ほか の いろ は ありますか | 他の色はありますか | l’avez-vous dans une autre couleur ?
ちょっと たかい です | ちょっと高いです | c’est un peu cher | On ne marchande pas en magasin. C’est une façon de passer à autre chose.
ちょうど いい です | ちょうどいいです | c’est parfait, pile la bonne taille
これ に します | これにします | je prends celui-ci
ぜんぶ で いくら ですか | 全部でいくらですか | combien pour le tout ?
めんぜい に なりますか | 免税になりますか | est-ce détaxé ?
おみやげ を さがして います | お土産を探しています | je cherche un souvenir à rapporter
いりません | いりません | je n’en ai pas besoin`],
  ['V16', 'À table, la suite', 'おしょくじ', 'bol', ['Demander ce qu’il y a dedans', '… は はいって いますか', 'Nommez l’ingrédient, puis {wa haitte imasu ka} : « est-ce qu’il y en a dedans ? » Indispensable en cas d’allergie.'], `
よやく は して いません | 予約はしていません | je n’ai pas réservé
これ は なん ですか | これは何ですか | qu’est-ce que c’est ?
たまご は はいって いますか | 卵は入っていますか | est-ce qu’il y a de l’œuf dedans ?
からく しないで ください | 辛くしないでください | sans piment, s’il vous plaît
おなじ もの を ください | 同じものをください | la même chose, s’il vous plaît
もちかえり で おねがい します | 持ち帰りでお願いします | à emporter, s’il vous plaît
おなか が すきました | お腹が空きました | j’ai faim
のど が かわきました | 喉が渇きました | j’ai soif
おなか が いっぱい です | お腹がいっぱいです | je n’ai plus faim
もう けっこう です | もう結構です | non merci, ça me suffit | Poli et net, quand on vous ressert.`],
  ['V17', 'En route', 'いどう', 'train', ['Combien de temps ?', 'どのくらい かかりますか', 'Cette question marche pour la durée comme pour le prix. Réponse type : {jūgo-fun gurai}, environ quinze minutes.'], `
この じゅうしょ まで おねがい します | この住所までお願いします | à cette adresse, s’il vous plaît | En taxi, montrez l’adresse écrite. Les portes s’ouvrent toutes seules.
ここ で とめて ください | ここで止めてください | arrêtez-vous ici, s’il vous plaît
どのくらい かかりますか | どのくらいかかりますか | combien de temps faut-il ?
この バス は くうこう に いきますか | このバスは空港に行きますか | ce bus va-t-il à l’aéroport ?
どこ で のりかえますか | どこで乗り換えますか | où faut-il changer ?
つぎ の でんしゃ は なんじ ですか | 次の電車は何時ですか | à quelle heure est le prochain train ?
しゅうでん は なんじ ですか | 終電は何時ですか | à quelle heure est le dernier train ?
この せき は あいて いますか | この席は空いていますか | cette place est-elle libre ?
でんしゃ が おくれて います | 電車が遅れています | le train a du retard
でんしゃ に かばん を わすれました | 電車に鞄を忘れました | j’ai oublié mon sac dans le train`],
  ['V18', 'Un souci à l’hôtel', 'ホテル', 'lit', ['Ça ne marche pas', '… が うごきません', 'L’objet + {ga ugokimasen} : il ne fonctionne pas. Pour l’eau chaude, on dit {demasen}, elle « ne sort pas ».'], `
チェックアウト は なんじ ですか | チェックアウトは何時ですか | à quelle heure faut-il libérer la chambre ?
タオル を もう いちまい ください | タオルをもう一枚ください | encore une serviette, s’il vous plaît
エアコン が うごきません | エアコンが動きません | la climatisation ne marche pas
おゆ が でません | お湯が出ません | il n’y a pas d’eau chaude
へや が さむい です | 部屋が寒いです | il fait froid dans la chambre
かぎ を なくしました | 鍵をなくしました | j’ai perdu la clé
もう いっぱく できますか | もう一泊できますか | puis-je rester une nuit de plus ?
タクシー を よんで ください | タクシーを呼んでください | appelez-moi un taxi, s’il vous plaît
にもつ を おくりたい です | 荷物を送りたいです | je voudrais envoyer mes bagages | Le {takkyūbin} livre vos valises à l’hôtel suivant, souvent dès le lendemain.
おせわ に なりました | お世話になりました | merci pour tout | En quittant l’hôtel ou des gens qui vous ont aidé.`],
  ['V19', 'Dehors', 'おでかけ', 'fuji', ['Parler du temps', 'いい てんき です ね', 'Comme partout, la météo lance la conversation. Le {ne} final cherche l’accord : « n’est-ce pas ? »'], `
いい てんき です ね | いい天気ですね | il fait beau, n’est-ce pas ?
あつい です ね | 暑いですね | qu’est-ce qu’il fait chaud !
あめ が ふって います | 雨が降っています | il pleut
かさ を かして ください | 傘を貸してください | prêtez-moi un parapluie, s’il vous plaît | À l’hôtel, on en prête presque toujours.
きれい です ね | きれいですね | c’est beau !
しゃしん を とって もらえますか | 写真を撮ってもらえますか | pouvez-vous prendre la photo ?
にゅうじょうりょう は いくら ですか | 入場料はいくらですか | combien coûte l’entrée ?
まつり は いつ ですか | 祭りはいつですか | la fête, c’est quand ?
つかれました | 疲れました | je suis fatigué(e)
たのしかった です | 楽しかったです | c’était très agréable`],
  ['V20', 'Chez le médecin', 'おいしゃさん', 'croix', ['Depuis quand ?', 'きのう から です', 'On vous demandera {itsu kara desu ka}. Répondez par un moment + {kara desu} : {kinō kara desu}, depuis hier.'], `
ねつ が あります | 熱があります | j’ai de la fièvre
あたま が いたい です | 頭が痛いです | j’ai mal à la tête
せき が でます | 咳が出ます | je tousse
かぜ を ひきました | 風邪をひきました | j’ai attrapé froid
きぶん が わるい です | 気分が悪いです | je ne me sens pas bien
ここ が いたい です | ここが痛いです | j’ai mal ici
いつ から ですか | いつからですか | depuis quand ?
きのう から です | 昨日からです | depuis hier
いちにち に さんかい のんで ください | 一日に三回飲んでください | à prendre trois fois par jour
きゅうきゅうしゃ を よんで ください | 救急車を呼んでください | appelez une ambulance, s’il vous plaît
けいさつ を よんで ください | 警察を呼んでください | appelez la police, s’il vous plaît
おだいじ に | お大事に | soignez-vous bien`],
].map(([id, title, kana, motif, memo, t]) => ({ id, line: 'v', title, kana, motif, memo, items: lines(t).map((x, i) => withR(id, x, i)) })));

/* ---------- Conversations : a = l'autre, b = vous ---------- */
const DIALOGUES = [
  ['D01', 'Au konbini', 'コンビニ', 'sac', 'Vous posez votre bentō sur le comptoir. La caissière va enchaîner trois questions, toujours les mêmes.', `
a | いらっしゃいませ | いらっしゃいませ | bienvenue ! | On n’y répond pas, un signe de tête suffit.
b | これ を ください | これをください | je voudrais ceci
a | おべんとう は あたためますか | お弁当は温めますか | je vous réchauffe le bentō ?
b | はい おねがい します | はい、お願いします | oui, s’il vous plaît
a | ふくろ は いりますか | 袋はいりますか | voulez-vous un sac ?
b | いいえ だいじょうぶ です | いいえ、大丈夫です | non, ça ira
a | ろっぴゃく はちじゅうえん です | 六百八十円です | ça fait 680 yens
b | カード で おねがい します | カードでお願いします | par carte, s’il vous plaît
a | ありがとう ございました | ありがとうございました | merci beaucoup | Au passé, car l’échange est terminé.`],
  ['D02', 'Au restaurant', 'レストラン', 'bol', 'Vous arrivez à deux, sans réservation, et vous ne connaissez pas la carte.', `
a | いらっしゃいませ なんめいさま ですか | いらっしゃいませ。何名様ですか | bienvenue, vous êtes combien ?
b | ふたり です | 二人です | nous sommes deux
a | こちら へ どうぞ | こちらへどうぞ | par ici, je vous prie
b | おすすめ は なん ですか | おすすめは何ですか | que conseillez-vous ?
a | てんぷら が おいしい です よ | 天ぷらが美味しいですよ | les tempura sont délicieux
b | じゃあ てんぷら を ふたつ ください | じゃあ、天ぷらを二つください | alors, deux tempura, s’il vous plaît
a | おのみもの は いかが ですか | お飲み物はいかがですか | et comme boisson ?
b | おみず を ください | お水をください | de l’eau, s’il vous plaît
a | かしこまりました | かしこまりました | très bien, c’est noté | La version très polie de {wakarimashita}, réservée au service.`],
  ['D03', 'Au café', 'きっさてん', 'biere', 'Un comptoir, une file derrière vous. Le serveur parle vite, mais les questions se devinent.', `
a | ごちゅうもん は おきまり ですか | ご注文はお決まりですか | avez-vous choisi ?
b | コーヒー を ひとつ ください | コーヒーを一つください | un café, s’il vous plaît
a | ホット と アイス どちら が よろしい ですか | ホットとアイス、どちらがよろしいですか | chaud ou glacé ?
b | アイス で おねがい します | アイスでお願いします | glacé, s’il vous plaît
a | てんない で おめしあがり ですか | 店内でお召し上がりですか | c’est pour consommer sur place ?
b | いいえ もちかえり で おねがい します | いいえ、持ち帰りでお願いします | non, à emporter, s’il vous plaît
a | しょうしょう おまち ください | 少々お待ちください | un petit instant, s’il vous plaît
b | ありがとう ございます | ありがとうございます | merci beaucoup`],
  ['D04', 'Au guichet', 'みどりの まどぐち', 'train', 'Tokyo, le guichet des grandes lignes. Vous voulez un billet pour Kyoto.', `
b | すみません きょうと に いきたいん です が | すみません、京都に行きたいんですが | bonjour, je voudrais aller à Kyoto | La fin {n desu ga} laisse la demande ouverte : c’est plus doux.
a | なんじ ごろ ですか | 何時ごろですか | vers quelle heure ?
b | じゅうじ ごろ です | 十時ごろです | vers dix heures
a | していせき ですか じゆうせき ですか | 指定席ですか、自由席ですか | place réservée ou place libre ?
b | していせき を おねがい します | 指定席をお願いします | une place réservée, s’il vous plaît
a | かたみち ですか おうふく ですか | 片道ですか、往復ですか | aller simple ou aller-retour ?
b | かたみち で おねがい します | 片道でお願いします | un aller simple, s’il vous plaît
a | じゅうよんばんせん です | 十四番線です | c’est la voie 14
b | ありがとう ございます | ありがとうございます | merci beaucoup`],
  ['D05', 'En taxi', 'タクシー', 'boussole', 'La portière s’ouvre toute seule. Vous avez l’adresse de l’hôtel sur votre téléphone.', `
a | どちら まで ですか | どちらまでですか | où allez-vous ?
b | この じゅうしょ まで おねがい します | この住所までお願いします | à cette adresse, s’il vous plaît
a | はい わかりました | はい、分かりました | oui, entendu
b | どのくらい かかりますか | どのくらいかかりますか | combien de temps faut-il ?
a | じゅっぷん くらい です | 十分くらいです | environ dix minutes
b | ここ で とめて ください | ここで止めてください | arrêtez-vous ici, s’il vous plaît
a | にせん よんひゃくえん です | 二千四百円です | ça fait 2 400 yens
b | レシート を ください | レシートをください | un reçu, s’il vous plaît`],
  ['D06', 'À la réception', 'フロント', 'lit', 'Vous arrivez à l’hôtel, valise à la main et passeport dans la poche.', `
b | チェックイン おねがい します | チェックインお願いします | l’enregistrement, s’il vous plaît
a | おなまえ を おねがい します | お名前をお願いします | votre nom, s’il vous plaît
b | レオ です よやく して あります | レオです。予約してあります | Léo, j’ai une réservation
a | パスポート を おねがい します | パスポートをお願いします | votre passeport, s’il vous plaît
b | はい どうぞ | はい、どうぞ | tenez, le voilà
a | おへや は ごかい です | お部屋は五階です | votre chambre est au quatrième étage | Mot à mot « cinquième niveau » : au Japon, le rez-de-chaussée compte pour un.
b | あさごはん は なんじ から ですか | 朝ご飯は何時からですか | à partir de quelle heure est le petit-déjeuner ?
a | しちじ から です | 七時からです | à partir de sept heures
b | ありがとう ございます | ありがとうございます | merci beaucoup`],
  ['D07', 'Première rencontre', 'はじめまして', 'carte', 'Une amie d’amis, Yuki, s’approche et engage la conversation.', `
a | はじめまして ゆき です | はじめまして。ゆきです | enchantée, je m’appelle Yuki
b | はじめまして レオ です | はじめまして。レオです | enchanté, je m’appelle Léo
a | どちら から きましたか | どちらから来ましたか | d’où venez-vous ?
b | フランス から きました | フランスから来ました | je viens de France
a | にほん は はじめて ですか | 日本は初めてですか | c’est votre première fois au Japon ?
b | はい はじめて です | はい、初めてです | oui, c’est la première fois
a | にほんご が じょうず です ね | 日本語が上手ですね | vous parlez bien japonais !
b | いいえ まだまだ です | いいえ、まだまだです | non, j’ai encore beaucoup à apprendre | La réponse modeste attendue après un compliment.
a | よろしく おねがい します | よろしくお願いします | ravie de faire votre connaissance
b | こちらこそ よろしく おねがい します | こちらこそ、よろしくお願いします | tout le plaisir est pour moi`],
  ['D08', 'Demander son chemin', 'みちを きく', 'boussole', 'Vous avez tourné trois fois au même carrefour. Une passante a l’air de connaître le quartier.', `
b | すみません えき は どこ ですか | すみません、駅はどこですか | excusez-moi, où est la gare ?
a | この みち を まっすぐ いって ください | この道をまっすぐ行ってください | suivez cette rue tout droit
b | まっすぐ です ね | まっすぐですね | tout droit, c’est bien ça ? | Répéter en ajoutant {desu ne} : le meilleur moyen de vérifier.
a | つぎ の かど を みぎ に まがって ください | 次の角を右に曲がってください | tournez à droite au prochain coin de rue
b | あるいて いけますか | 歩いて行けますか | peut-on y aller à pied ?
a | はい ごふん くらい です | はい、五分くらいです | oui, c’est à cinq minutes environ
b | ありがとう ございます | ありがとうございます | merci beaucoup
a | おき を つけて | お気をつけて | faites bien attention à vous | Se dit à quelqu’un qui s’en va.`],
  ['D09', 'Essayer un vêtement', 'ようふく', 'sac', 'Une veste vous plaît. Reste à savoir si la taille convient.', `
b | すみません しちゃく して も いい ですか | すみません、試着してもいいですか | excusez-moi, puis-je l’essayer ?
a | はい こちら へ どうぞ | はい、こちらへどうぞ | oui, par ici, je vous prie
b | ちょっと ちいさい です | ちょっと小さいです | c’est un peu petit
a | おおきい サイズ も あります よ | 大きいサイズもありますよ | nous l’avons aussi en grande taille
b | じゃあ それ を おねがい します | じゃあ、それをお願いします | alors celle-là, s’il vous plaît
a | いかが ですか | いかがですか | alors, est-ce que ça va ?
b | ちょうど いい です これ に します | ちょうどいいです。これにします | c’est parfait, je la prends
a | ありがとう ございます | ありがとうございます | merci beaucoup`],
  ['D10', 'À la pharmacie', 'やっきょく', 'croix', 'Mal à la tête depuis la veille. Le pharmacien vous pose quelques questions.', `
a | どう しましたか | どうしましたか | qu’est-ce qui vous arrive ?
b | あたま が いたい です | 頭が痛いです | j’ai mal à la tête
a | ねつ は ありますか | 熱はありますか | avez-vous de la fièvre ?
b | すこし あります | 少しあります | oui, un peu
a | いつ から ですか | いつからですか | depuis quand ?
b | きのう から です | 昨日からです | depuis hier
a | この くすり を いちにち に さんかい のんで ください | この薬を一日に三回飲んでください | prenez ce médicament trois fois par jour
b | わかりました ありがとう ございます | 分かりました。ありがとうございます | entendu, merci beaucoup
a | おだいじ に | お大事に | soignez-vous bien`],
  ['D11', 'Inviter quelqu’un', 'さそう', 'lanterne', 'Yuki vous écrit : un feu d’artifice est prévu ce week-end.', `
a | しゅうまつ は なに を しますか | 週末は何をしますか | que faites-vous ce week-end ?
b | まだ わかりません | まだ分かりません | je ne sais pas encore
a | いっしょ に はなび を みませんか | 一緒に花火を見ませんか | on va voir le feu d’artifice ensemble ?
b | いい です ね いきましょう | いいですね。行きましょう | bonne idée, allons-y
a | どこ で あいましょうか | どこで会いましょうか | où est-ce qu’on se retrouve ?
b | えき の まえ で あいましょう | 駅の前で会いましょう | retrouvons-nous devant la gare
a | ろくじ は どう ですか | 六時はどうですか | six heures, ça vous va ?
b | はい だいじょうぶ です | はい、大丈夫です | oui, c’est parfait
a | じゃあ また | じゃあ、また | alors, à bientôt`],
  ['D12', 'Objet perdu', 'こうばん', 'lanterne', 'Votre portefeuille a disparu. Au petit poste de police du quartier, un agent sort un formulaire.', `
b | すみません さいふ を なくしました | すみません、財布をなくしました | excusez-moi, j’ai perdu mon portefeuille
a | どこ で なくしましたか | どこでなくしましたか | où l’avez-vous perdu ?
b | たぶん でんしゃ の なか です | 多分、電車の中です | sans doute dans le train
a | どんな さいふ ですか | どんな財布ですか | comment est-il ?
b | くろくて ちいさい です | 黒くて小さいです | il est noir et petit
a | なか に なに が はいって いますか | 中に何が入っていますか | qu’y a-t-il dedans ?
b | おかね と カード です | お金とカードです | de l’argent et une carte
a | これ ですか | これですか | c’est celui-ci ?
b | はい それ です ありがとう ございます | はい、それです。ありがとうございます | oui, c’est lui, merci beaucoup !`],
].map(([id, title, kana, motif, scene, t]) => ({ id, line: 'd', title, kana, motif, scene, items: lines(t).map(([who, ...x], i) => ({ ...withR(id, x, i), who })) }));

/* ---------- Grammaire : le mot marqué * est celui à trouver ---------- */
// kana | écriture courante | français | mauvaises réponses
const GRAMMAR = [
  ['G01', 'C’est, ce n’est pas', 'です', 'main', [
    ['« C’est » tient en un mot', 'おちゃ です', 'On place {desu} à la fin. Le verbe ne change jamais selon la personne : je suis, tu es, c’est, tout se dit {desu}.'],
    ['Dire le contraire', 'おちゃ では ありません', '{dewa arimasen} remplace {desu}. À l’oral, vous entendrez surtout {ja arimasen}.'],
    ['Au passé', 'やすみ でした', '{desu} devient {deshita} : c’était.']], `
これ は おちゃ *です | これはお茶です | c’est du thé | ます を の
きょう は にちようび *です | 今日は日曜日です | aujourd’hui, c’est dimanche | ます の を
わたし は がくせい *では ありません | 私は学生ではありません | je ne suis pas étudiant(e) | を に へ
きのう は やすみ *でした | 昨日は休みでした | hier, c’était jour de repos | です ます を
それ は わたし の かばん *じゃ ありません | それは私の鞄じゃありません | ce n’est pas mon sac | を に と`],
  ['G02', 'De quoi parle-t-on ?', 'は · も', 'carte', [
    ['は plante le décor', 'きょう は さむい です', '{wa} annonce le sujet de la conversation : « aujourd’hui, eh bien, il fait froid ». Il s’écrit は mais se lit toujours « wa » dans ce rôle.'],
    ['も ajoute « aussi »', 'わたし も いきます', '{mo} prend la place de {wa} : moi aussi, j’y vais.']], `
わたし *は レオ です | 私はレオです | je suis Léo | を に で
きょう *は さむい です | 今日は寒いです | aujourd’hui, il fait froid | を で へ
レオ さん *も がくせい です | レオさんも学生です | Léo aussi est étudiant | は を に
わたし *も いきます | 私も行きます | moi aussi, j’y vais | は を で
にほんご *は おもしろい です | 日本語は面白いです | le japonais, c’est intéressant | を に へ`],
  ['G03', 'Le verbe à la fin', 'を', 'nouilles', [
    ['を désigne ce qu’on mange, voit, achète', 'パン を たべます', '{o} suit la chose qui subit l’action. Il marque aussi le chemin que l’on parcourt : {kono michi o}, par cette rue.'],
    ['Le verbe ferme la marche', 'わたし は パン を たべます', 'Moi, du pain, mange. Les morceaux peuvent bouger au milieu, jamais le verbe : tant qu’il n’est pas dit, la phrase n’est pas finie.']], `
パン *を たべます | パンを食べます | je mange du pain | に で の
おちゃ *を のみます | お茶を飲みます | je bois du thé | に へ の
えいが *を みます | 映画を見ます | je regarde un film | に で の
きっぷ *を かいました | 切符を買いました | j’ai acheté un billet | に へ と
まいにち にほんご *を べんきょう します | 毎日日本語を勉強します | j’étudie le japonais tous les jours | に へ の`],
  ['G04', 'Où, quand, comment', 'に · で', 'boussole', [
    ['に vise un point', 'きょうと に いきます', 'La destination ou l’heure exacte : {shichiji ni}, à sept heures. Pour une destination, {e} marche aussi, et s’écrit へ.'],
    ['で plante l’action ou le moyen', 'レストラン で たべます', 'Le lieu où l’on fait quelque chose, ou ce qu’on utilise : {basu de}, en bus.']], `
きょうと *に いきます | 京都に行きます | je vais à Kyoto | を で が
レストラン *で たべます | レストランで食べます | je mange au restaurant | に へ を
バス *で いきます | バスで行きます | j’y vais en bus | に を が
しちじ *に おきます | 七時に起きます | je me lève à sept heures | で を へ
えき *で ともだち を まちます | 駅で友達を待ちます | j’attends un ami à la gare | を へ が
にほん *へ いきたい です | 日本へ行きたいです | je voudrais aller au Japon | を で が`],
  ['G05', 'À qui, de quoi', 'の', 'sac', [
    ['の relie deux noms, à l’envers', 'わたし の ほん', 'Le possesseur vient d’abord : moi + {no} + livre, mon livre. L’ordre est l’inverse du français.'],
    ['Il sert aussi à situer', 'えき の まえ', 'Gare + {no} + devant : devant la gare.']], `
これ は わたし *の ほん です | これは私の本です | c’est mon livre | は を に
えき *の まえ です | 駅の前です | c’est devant la gare | を で に
にほんご *の せんせい です | 日本語の先生です | c’est un professeur de japonais | を に で
これ は だれ *の かさ ですか | これは誰の傘ですか | à qui est ce parapluie ? | を に は
ともだち *の なまえ は ゆき です | 友達の名前はゆきです | mon amie s’appelle Yuki | を で へ`],
  ['G06', 'Il y a', 'あります · います', 'chien', [
    ['Deux verbes pour « il y a »', 'ねこ が います', '{imasu} pour ce qui est vivant et bouge, {arimasu} pour les choses et les plantes.'],
    ['Le lieu prend に', 'つくえ の うえ に ほん が あります', 'Lieu + {ni}, chose + {ga}, puis le verbe : sur le bureau, un livre, il y a.']], `
トイレ *が あります | トイレがあります | il y a des toilettes | を へ で
ねこ が *います | 猫がいます | il y a un chat | あります です します
つくえ の うえ *に ほん が あります | 机の上に本があります | il y a un livre sur le bureau | で を へ
こうえん に こども が *います | 公園に子供がいます | il y a des enfants dans le parc | あります です します
じかん が *ありません | 時間がありません | je n’ai pas le temps | いません です ます`],
  ['G07', 'Hier, demain, jamais', 'ます · ました', 'horloge', [
    ['Quatre terminaisons suffisent', 'たべます · たべません', '{masu} affirme, {masen} nie. Pas de conjugaison par personne, et le futur se dit comme le présent.'],
    ['Au passé', 'たべました · たべませんでした', '{mashita} : j’ai mangé. {masen deshita} : je n’ai pas mangé.']], `
あした とうきょう に *いきます | 明日東京に行きます | demain, je vais à Tokyo | いきました いきませんでした いきましたか
きのう すし を *たべました | 昨日寿司を食べました | hier, j’ai mangé des sushis | たべます たべません たべましょう
わたし は おさけ を *のみません | 私はお酒を飲みません | je ne bois pas d’alcool | のみます のみました のみましょう
きのう は *いきませんでした | 昨日は行きませんでした | hier, je n’y suis pas allé(e) | いきません いきます いきました
よく *わかりません | よく分かりません | je ne comprends pas bien | わかります わかりました わかりましたか`],
  ['G08', 'Les mots en い', 'おいしい', 'pomme', [
    ['Ils collent au nom', 'あたらしい くつ', 'Comme en anglais, l’adjectif se place devant : {atarashii kutsu}, des chaussures neuves.'],
    ['Ils se conjuguent !', 'さむい → さむかった', 'Au passé, le い final devient {katta}. À la forme négative, il devient {kunai}. Une seule exception, {ii} : au passé, on dit {yokatta}. {desu} reste là pour la politesse.']], `
この りんご は *おいしい です | このりんごは美味しいです | cette pomme est bonne | おいしく おいしかった おいしくない
きのう は *さむかった です | 昨日は寒かったです | hier, il faisait froid | さむい さむく さむくない
この へや は *ひろくない です | この部屋は広くないです | cette chambre n’est pas grande | ひろい ひろかった ひろく
*あたらしい くつ を かいました | 新しい靴を買いました | j’ai acheté des chaussures neuves | あたらしく あたらしくて
とても *たのしかった です | とても楽しかったです | c’était très amusant | たのしい たのしく たのしくない`],
  ['G09', 'Les mots en な', 'きれいな', 'sakura', [
    ['Ils réclament な devant un nom', 'しずか な まち', 'Ces adjectifs se comportent comme des noms. Devant un autre nom, on glisse {na}.'],
    ['Seuls, ils prennent です', 'この まち は しずか です', 'En fin de phrase, {na} disparaît. Piège classique : {kirei} finit par « i », mais fait partie de cette famille.']], `
きれい *な はな です | きれいな花です | c’est une belle fleur | の を に
しずか *な まち です | 静かな町です | c’est une ville calme | の を に
げんき *な こども です | 元気な子供です | c’est un enfant plein d’énergie | の を に
この まち は *ゆうめい です | この町は有名です | cette ville est célèbre | ゆうめいな ゆうめいに ゆうめいの
でんしゃ は *べんり です | 電車は便利です | le train, c’est pratique | べんりな べんりに べんりの`],
  ['G10', 'Poser des questions', 'なに · どこ', 'etoile', [
    ['Le mot-question reste à sa place', 'これ は なん ですか', 'On remplace simplement ce qu’on cherche : « ceci est du thé », « ceci est quoi ? ». Rien d’autre ne bouge.'],
    ['Les six à connaître', 'なに · どこ · いつ', '{nani} quoi, {doko} où, {itsu} quand, {dare} qui, {ikura} combien, {dō} comment. Devant {desu}, {nani} se prononce {nan}.']], `
これ は *なん ですか | これは何ですか | qu’est-ce que c’est ? | どこ いつ だれ
トイレ は *どこ ですか | トイレはどこですか | où sont les toilettes ? | なん いつ だれ
たんじょうび は *いつ ですか | 誕生日はいつですか | c’est quand, votre anniversaire ? | どこ だれ いくら
あの ひと は *だれ ですか | あの人は誰ですか | qui est cette personne ? | なん どこ いつ
これ は *いくら ですか | これはいくらですか | combien ça coûte ? | いつ だれ どこ
にほん は *どう ですか | 日本はどうですか | comment trouvez-vous le Japon ? | だれ いつ いくら`],
  ['G11', 'Vouloir', 'たい · ほしい', 'etoile', [
    ['Vouloir faire : たい', 'たべます → たべたい', 'Enlevez {masu}, ajoutez {tai desu} : je voudrais manger.'],
    ['Vouloir une chose : ほしい', 'みず が ほしい です', 'La chose + {ga hoshii desu}. Ces deux formes parlent de vos envies à vous : pour offrir un café à quelqu’un, dites plutôt {kōhī wa ikaga desu ka}.']], `
すし が *たべたい です | 寿司が食べたいです | je voudrais manger des sushis | たべます のみたい いきたい
みず が *ほしい です | 水が欲しいです | je voudrais de l’eau | たべたい いきたい します
にほん に *いきたい です | 日本に行きたいです | je voudrais aller au Japon | ほしい のみたい たべたい
にほんご を *はなしたい です | 日本語を話したいです | je voudrais parler japonais | はなします はなしました ほしい
もう *かえりたい です | もう帰りたいです | je voudrais rentrer maintenant | かえります かえりました かえりません`],
  ['G12', 'La forme en て', 'て ください', 'main', [
    ['Une forme, trois usages', 'まって ください', '+ {kudasai} : faites, s’il vous plaît. + {imasu} : être en train de. + {mo ii desu ka} : puis-je ?'],
    ['Comment la former', 'たべます → たべて', 'Souvent, {masu} devient {te}. Certains verbes changent un peu : {machimasu} donne {matte}, {kakimasu} donne {kaite}. Retenez-les en phrases entières.']], `
ちょっと *まって ください | ちょっと待ってください | un instant, s’il vous plaît | まちます まつ まちました
ここ に なまえ を *かいて ください | ここに名前を書いてください | écrivez votre nom ici, s’il vous plaît | かきます かく かきました
いま ごはん を *たべて います | 今ご飯を食べています | je suis en train de manger | たべます たべる たべました
しゃしん を *とって も いい ですか | 写真を撮ってもいいですか | puis-je prendre une photo ? | とります とる とりました
ここ に *すわって も いい ですか | ここに座ってもいいですか | puis-je m’asseoir ici ? | すわります すわる すわりました`],
  ['G13', 'Proposer', 'ませんか', 'lanterne', [
    ['Inviter par la négative', 'いっしょ に たべませんか', 'Mot à mot « ne mangerions-nous pas ensemble ? ». C’est la façon polie d’inviter.'],
    ['Entraîner : ましょう', 'いきましょう', '{mashō} veut dire « faisons-le ». Avec {ka} au bout, on offre son aide : {torimashō ka}, je prends la photo ?']], `
いっしょ に *たべませんか | 一緒に食べませんか | on mange ensemble ? | たべました たべませんでした たべません
ビール を *のみませんか | ビールを飲みませんか | ça vous dit, une bière ? | のみました のみませんでした のみません
はやく *いきましょう | 早く行きましょう | allons-y vite | いきました いきません いきませんでした
ここ で *やすみましょう | ここで休みましょう | reposons-nous ici | やすみました やすみません やすみませんでした
しゃしん を *とりましょうか | 写真を撮りましょうか | voulez-vous que je prenne la photo ? | とりました とりません とりませんでした`],
  ['G14', 'De, jusqu’à, avec', 'から · まで · と', 'train', [
    ['Départ et arrivée', 'とうきょう から きょうと まで', '{kara} marque le point de départ, {made} le point d’arrivée. Valable pour les lieux comme pour les heures.'],
    ['と : et, avec', 'ともだち と いきます', 'Entre deux noms, {to} veut dire « et ». Après une personne, « avec ». Pour enchaîner deux phrases, on emploie autre chose : c’est la règle suivante.']], `
くじ *から ごじ まで です | 九時から五時までです | c’est de neuf heures à cinq heures | を が も
とうきょう から きょうと *まで いきます | 東京から京都まで行きます | je vais de Tokyo à Kyoto | を から が
ぎんこう は さんじ *まで です | 銀行は三時までです | la banque est ouverte jusqu’à trois heures | を が と
ともだち *と いきます | 友達と行きます | j’y vais avec un ami | を へ で
パン *と たまご を ください | パンと卵をください | du pain et des œufs, s’il vous plaît | を に で`],
  ['G15', 'Parce que, mais', 'から · でも', 'grue', [
    ['La raison d’abord', 'さむい です から うち に います', '{kara} se place après la raison, et la raison vient en premier : il fait froid, donc je reste à la maison.'],
    ['Mais, alors', 'でも · だから', 'En début de phrase, {demo} veut dire « mais », {dakara} « alors, du coup ». Au milieu, un simple {ga} fait aussi « mais ».'],
    ['Et puis', 'おきて たべます', 'Pour enchaîner deux actions, la première se met en {te} : je me lève et je mange.']], `
さむい です *から うち に います | 寒いですから、うちにいます | il fait froid, alors je reste à la maison | まで より を
たかい です *が かいます | 高いですが、買います | c’est cher, mais je l’achète | を まで より
いきたい です *でも じかん が ありません | 行きたいです。でも、時間がありません | je voudrais y aller, mais je n’ai pas le temps | だから まで より
つかれました *だから ねます | 疲れました。だから、寝ます | je suis fatigué(e), alors je vais dormir | でも まで より
あさ *おきて パン を たべます | 朝起きて、パンを食べます | le matin, je me lève et je mange du pain | おきます おきる おきました`],
  ['G16', 'Comparer', 'より · いちばん', 'fuji', [
    ['Plus que : より', 'バス より はやい', 'Pas besoin de changer l’adjectif. On dit « que le bus, rapide » : {basu yori hayai}.'],
    ['Le plus : いちばん', 'いちばん たかい', 'Mot à mot « numéro un » : {ichiban takai}, le plus haut.'],
    ['Préférer', 'おちゃ の ほう が すき です', 'La chose préférée + {no hō ga suki desu} : j’aime mieux le thé.']], `
しんかんせん は バス *より はやい です | 新幹線はバスより速いです | le Shinkansen est plus rapide que le bus | まで を から
ふじさん は にほん で *いちばん たかい です | 富士山は日本で一番高いです | le mont Fuji est le plus haut du Japon | より まで から
おちゃ と コーヒー と *どちら が すき ですか | お茶とコーヒーとどちらが好きですか | vous préférez le thé ou le café ? | だれ いつ どこ
わたし は おちゃ の *ほう が すき です | 私はお茶のほうが好きです | je préfère le thé | より から まで
*もっと やすい の は ありますか | もっと安いのはありますか | avez-vous quelque chose de moins cher ? | より まで ほう`],
].map(([id, title, kana, motif, rules, t]) => ({ id, line: 'g', title, kana, motif, rules, items: lines(t).map(([k, jp, fr, bad], i) => { const tk = k.split(' '), hole = tk.findIndex(x => x[0] === '*'); return { ...withR(id, [k.replace('*', ''), jp, fr], i), hole, bad: bad.split(' ') }; }) }));

/* ---------- Kanji : sens | lecture venue de Chine (on) | lecture japonaise (kun) | mot | en kana | français ---------- */
const KANJI = [
  ['J01', 'Les nombres', 'かず', 'des', 'Les prix, surtout au restaurant, sont parfois écrits ainsi. Les trois premiers se lisent tout seuls : un, deux, trois traits.', `
一 | un | イチ | ひと(つ) | 一人 | ひとり | une personne
二 | deux | ニ | ふた(つ) | 二人 | ふたり | deux personnes
三 | trois | サン | みっ(つ) | 三月 | さんがつ | mars
四 | quatre | シ | よん | 四時 | よじ | quatre heures
五 | cinq | ゴ | いつ(つ) | 五分 | ごふん | cinq minutes
六 | six | ロク | むっ(つ) | 六月 | ろくがつ | juin
七 | sept | シチ | なな | 七時 | しちじ | sept heures
八 | huit | ハチ | やっ(つ) | 八月 | はちがつ | août
九 | neuf | キュウ | ここの(つ) | 九時 | くじ | neuf heures
十 | dix | ジュウ | とお | 十円 | じゅうえん | dix yens
百 | cent | ヒャク | | 百円 | ひゃくえん | cent yens
千 | mille | セン | ち | 千円 | せんえん | mille yens
万 | dix mille | マン | | 一万円 | いちまんえん | dix mille yens
円 | yen, rond | エン | まる(い) | 五百円 | ごひゃくえん | cinq cents yens`],
  ['J02', 'Le calendrier', 'こよみ', 'horloge', 'Les sept jours portent le nom d’un astre ou d’un élément. Apprenez ces kanji, et tous les horaires d’ouverture deviennent lisibles.', `
日 | jour, soleil | ニチ | ひ | 日曜日 | にちようび | dimanche
月 | mois, lune | ゲツ | つき | 月曜日 | げつようび | lundi
火 | feu | カ | ひ | 火曜日 | かようび | mardi
水 | eau | スイ | みず | 水曜日 | すいようび | mercredi
木 | arbre, bois | モク | き | 木曜日 | もくようび | jeudi
金 | or, argent | キン | かね | 金曜日 | きんようび | vendredi
土 | terre | ド | つち | 土曜日 | どようび | samedi
年 | année | ネン | とし | 今年 | ことし | cette année
時 | heure, moment | ジ | とき | 時間 | じかん | le temps, l’heure
分 | minute, partie | フン | わ(かる) | 半分 | はんぶん | la moitié
今 | maintenant | コン | いま | 今日 | きょう | aujourd’hui
週 | semaine | シュウ | | 来週 | らいしゅう | la semaine prochaine`],
  ['J03', 'À la gare', 'えき', 'train', 'Les grandes gares ont une sortie par point cardinal. Le reste se reconnaît partout sur les panneaux.', `
駅 | gare | エキ | | 東京駅 | とうきょうえき | la gare de Tokyo
電 | électricité | デン | | 電車 | でんしゃ | le train
車 | véhicule | シャ | くるま | 自転車 | じてんしゃ | le vélo
出 | sortir | シュツ | で(る) | 出口 | でぐち | la sortie
入 | entrer | ニュウ | はい(る) | 入口 | いりぐち | l’entrée
口 | bouche, ouverture | コウ | くち | 北口 | きたぐち | la sortie nord
東 | est | トウ | ひがし | 東京 | とうきょう | Tokyo
西 | ouest | セイ | にし | 西口 | にしぐち | la sortie ouest
南 | sud | ナン | みなみ | 南口 | みなみぐち | la sortie sud
北 | nord | ホク | きた | 北海道 | ほっかいどう | Hokkaidō
右 | droite | ウ | みぎ | 右側 | みぎがわ | le côté droit
左 | gauche | サ | ひだり | 左側 | ひだりがわ | le côté gauche`],
  ['J04', 'Portes et panneaux', 'ひょうしき', 'torii', 'Pousser ou tirer, ouvert ou fermé, hommes ou femmes : ceux-là évitent bien des moments de solitude.', `
上 | dessus, haut | ジョウ | うえ | 屋上 | おくじょう | le toit-terrasse
下 | dessous, bas | カ | した | 地下 | ちか | le sous-sol
中 | dedans, milieu | チュウ | なか | 営業中 | えいぎょうちゅう | ouvert (un commerce)
大 | grand | ダイ | おお(きい) | 大人 | おとな | adulte (tarif)
小 | petit | ショウ | ちい(さい) | 小学生 | しょうがくせい | écolier (tarif)
男 | homme | ダン | おとこ | 男性 | だんせい | hommes
女 | femme | ジョ | おんな | 女性 | じょせい | femmes
開 | ouvrir | カイ | あ(く) | 開店 | かいてん | ouverture du magasin
閉 | fermer | ヘイ | し(まる) | 閉店 | へいてん | fermeture du magasin
止 | s’arrêter | シ | と(まる) | 禁止 | きんし | interdit
押 | pousser | オウ | お(す) | 押す | おす | pousser (une porte)
引 | tirer | イン | ひ(く) | 引く | ひく | tirer (une porte)`],
  ['J05', 'À la carte', 'メニュー', 'bol', 'Savoir repérer la viande, le poisson et l’œuf dans un menu change la vie. Et un mot à adorer : 無料, gratuit.', `
食 | manger | ショク | た(べる) | 食堂 | しょくどう | la cantine, le petit restaurant
飲 | boire | イン | の(む) | 飲み物 | のみもの | la boisson
肉 | viande | ニク | | 焼肉 | やきにく | la viande grillée
牛 | bœuf | ギュウ | うし | 牛丼 | ぎゅうどん | le bol de riz au bœuf
鳥 | oiseau | チョウ | とり | 焼き鳥 | やきとり | les brochettes de poulet
魚 | poisson | ギョ | さかな | 焼き魚 | やきざかな | le poisson grillé
卵 | œuf | ラン | たまご | 卵焼き | たまごやき | l’omelette roulée
米 | riz | ベイ | こめ | お米 | おこめ | le riz (cru)
茶 | thé | チャ | | お茶 | おちゃ | le thé
酒 | alcool | シュ | さけ | 日本酒 | にほんしゅ | le saké
店 | magasin | テン | みせ | 店員 | てんいん | le vendeur
屋 | boutique, toit | オク | や | 居酒屋 | いざかや | le bar à petits plats
料 | tarif, matière | リョウ | | 無料 | むりょう | gratuit`],
  ['J06', 'Les gens', 'ひと', 'main', 'Des kanji simples et très fréquents. 人 est une personne qui marche, 目 un œil à la verticale.', `
人 | personne | ジン | ひと | 日本人 | にほんじん | un Japonais, une Japonaise
子 | enfant | シ | こ | 子供 | こども | l’enfant
父 | père | フ | ちち | お父さん | おとうさん | le père
母 | mère | ボ | はは | お母さん | おかあさん | la mère
友 | ami | ユウ | とも | 友達 | ともだち | l’ami
先 | avant, devant | セン | さき | 先生 | せんせい | le professeur
生 | vie, naître | セイ | い(きる) | 学生 | がくせい | l’étudiant
学 | étudier | ガク | まな(ぶ) | 学校 | がっこう | l’école
名 | nom | メイ | な | 名前 | なまえ | le nom
家 | maison | カ | いえ | 家族 | かぞく | la famille
手 | main | シュ | て | 手紙 | てがみ | la lettre
目 | œil | モク | め | 目薬 | めぐすり | les gouttes pour les yeux`],
  ['J07', 'Paysages', 'けしき', 'fuji', '山 a trois sommets, 川 trois courants. Vous les verrez dans des centaines de noms de villes et de familles.', `
山 | montagne | サン | やま | 富士山 | ふじさん | le mont Fuji
川 | rivière | セン | かわ | 小川 | おがわ | le ruisseau
海 | mer | カイ | うみ | 海外 | かいがい | l’étranger, outre-mer
島 | île | トウ | しま | 広島 | ひろしま | Hiroshima
花 | fleur | カ | はな | 花火 | はなび | le feu d’artifice
雨 | pluie | ウ | あめ | 大雨 | おおあめ | la forte pluie
雪 | neige | セツ | ゆき | 雪だるま | ゆきだるま | le bonhomme de neige
空 | ciel, vide | クウ | そら | 空港 | くうこう | l’aéroport
天 | ciel, cieux | テン | | 天気 | てんき | le temps qu’il fait
国 | pays | コク | くに | 外国 | がいこく | le pays étranger
町 | ville, quartier | チョウ | まち | 港町 | みなとまち | la ville portuaire
道 | chemin, route | ドウ | みち | 鉄道 | てつどう | le chemin de fer
寺 | temple | ジ | てら | お寺 | おてら | le temple bouddhique
神 | dieu, esprit | シン | かみ | 神社 | じんじゃ | le sanctuaire shintō`],
  ['J08', 'Agir et décrire', 'うごき', 'bateau', 'Les petits kana collés derrière, comme べる dans 食べる, montrent qu’on lit le kanji à la japonaise.', `
行 | aller | コウ | い(く) | 銀行 | ぎんこう | la banque
来 | venir | ライ | く(る) | 来年 | らいねん | l’année prochaine
見 | voir | ケン | み(る) | 花見 | はなみ | la contemplation des cerisiers
聞 | entendre | ブン | き(く) | 新聞 | しんぶん | le journal
話 | parler | ワ | はな(す) | 電話 | でんわ | le téléphone
読 | lire | ドク | よ(む) | 読書 | どくしょ | la lecture
書 | écrire | ショ | か(く) | 図書館 | としょかん | la bibliothèque
買 | acheter | バイ | か(う) | 買い物 | かいもの | les courses
新 | nouveau | シン | あたら(しい) | 新宿 | しんじゅく | Shinjuku
古 | ancien | コ | ふる(い) | 中古 | ちゅうこ | d’occasion
高 | haut, cher | コウ | たか(い) | 高校 | こうこう | le lycée
安 | bon marché, paisible | アン | やす(い) | 安全 | あんぜん | la sécurité`],
].map(([id, title, kana, motif, scene, t]) => ({ id, line: 'j', title, kana, motif, scene, items: lines(t).map(([c, fr, on, kun, w, wk, wfr], i) => ({ id: `${id}.${i}`, c, fr, on, kun, jp: w, k: wk, wfr, v: wk, r: romajiWord(wk), kj: 1 })) }));

// Toutes les lignes réunies : sert à la recherche par identifiant et aux révisions
const LINES = { v: UNITS, m: THEMES, d: DIALOGUES, g: GRAMMAR, j: KANJI };
const PHRASES = UNITS.flatMap(u => u.items);
const ALL_UNITS = Object.values(LINES).flat();
const ALL_ITEMS = ALL_UNITS.flatMap(u => u.items);
const ITEM = new Map(ALL_ITEMS.map(x => [x.id, x]));
