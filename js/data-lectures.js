// Douze textes courts à lire en entier, du A1 au B2. Une phrase par ligne : japonais annoté {kanji|lecture} | traduction.
// Questions : question | bonne réponse | deux mauvaises réponses | numéro de la phrase qui donne la réponse.
const TEXTS = [
['T01', 1, 'Une journée ordinaire', 'いちにち', 'horloge', `
{私|わたし} は {毎朝|まいあさ} {七時|しちじ} に {起|お}きます | je me lève chaque matin à sept heures
{朝|あさ}ごはん は パン と コーヒー です | au petit-déjeuner, c’est du pain et du café
{八時|はちじ} の {電車|でんしゃ} で {会社|かいしゃ} へ {行|い}きます | je vais au bureau par le train de huit heures
{夜|よる} は {家|いえ} で {本|ほん} を {読|よ}みます | le soir, je lis à la maison`, `
À quelle heure cette personne se lève-t-elle ? | à sept heures | à six heures | à huit heures | 1
Comment va-t-elle au bureau ? | en train | à pied | en bus | 3
Que fait-elle le soir ? | elle lit | elle cuisine | elle regarde la télévision | 4`],
['T02', 1, 'Le café de la gare', 'カフェ', 'bol', `
{駅|えき} の {前|まえ} に {小|ちい}さい カフェ が あります | devant la gare, il y a un petit café
コーヒー は {三百円|さんびゃくえん} です | le café coûte 300 yens
{今日|きょう} は {友|とも}だち と ケーキ を {食|た}べました | aujourd’hui, j’y ai mangé un gâteau avec un ami
とても おいしかった です | c’était très bon`, `
Où se trouve le café ? | devant la gare | dans la gare | derrière l’hôtel | 1
Combien coûte un café ? | 300 yens | 200 yens | 800 yens | 2
Avec qui cette personne était-elle ? | avec un ami | avec sa mère | toute seule | 3`],
['T03', 1, 'Ma famille', 'かぞく', 'main', `
{私|わたし} の {家族|かぞく} は {四人|よにん} です | nous sommes quatre dans ma famille
{父|ちち} は {先生|せんせい} で {母|はは} は {医者|いしゃ} です | mon père est professeur et ma mère est médecin
{妹|いもうと} は {高校生|こうこうせい} です | ma petite sœur est lycéenne
{猫|ねこ} も {一匹|いっぴき} います | nous avons aussi un chat`, `
Combien sont-ils dans la famille ? | quatre | trois | cinq | 1
Quel est le métier de la mère ? | médecin | professeure | vendeuse | 2
Quel animal ont-ils ? | un chat | un chien | un oiseau | 4`],
['T04', 1, 'Un samedi à Kyōto', 'どようび', 'torii', `
{土曜日|どようび} に {京都|きょうと} へ {行|い}きました | samedi, je suis allé à Kyōto
{天気|てんき} が よかった です | il faisait beau
お{寺|てら} を {見|み}て {写真|しゃしん} を たくさん {撮|と}りました | j’ai visité des temples et pris beaucoup de photos
{来月|らいげつ} は {奈良|なら} へ {行|い}きたい です | le mois prochain, j’aimerais aller à Nara`, `
Quand est-il allé à Kyōto ? | samedi | dimanche | vendredi | 1
Quel temps faisait-il ? | il faisait beau | il pleuvait | il neigeait | 2
Où veut-il aller le mois prochain ? | à Nara | à Ōsaka | encore à Kyōto | 4`],
['T05', 2, 'Un message de Yuki', 'やくそく', 'carte', `
{明日|あした} の {約束|やくそく} です が {少|すこ}し {遅|おく}れます | pour notre rendez-vous de demain, j’aurai un peu de retard
{仕事|しごと} が {六時|ろくじ} まで ある から です | c’est parce que je travaille jusqu’à six heures
{七時|しちじ} に {映画館|えいがかん} の {前|まえ} で {会|あ}いましょう | retrouvons-nous à sept heures devant le cinéma
もし {雨|あめ} だったら {中|なか} で {待|ま}って いて ください | s’il pleut, attendez-moi à l’intérieur`, `
Pourquoi Yuki sera-t-elle en retard ? | à cause de son travail | à cause du train | parce qu’elle est malade | 2
Où est le rendez-vous ? | devant le cinéma | devant la gare | à son bureau | 3
Que faire s’il pleut ? | attendre à l’intérieur | annuler le rendez-vous | venir en taxi | 4`],
['T06', 2, 'Perdu à Shinjuku', 'まいご', 'boussole', `
{昨日|きのう} {新宿駅|しんじゅくえき} で {道|みち} に {迷|まよ}いました | hier, je me suis perdu dans la gare de Shinjuku
{出口|でぐち} が {多|おお}くて {地図|ちず} を {見|み}ても わかりません でした | il y avait tant de sorties que même le plan ne m’aidait pas
{駅員|えきいん}さん に {聞|き}いたら {親切|しんせつ} に {教|おし}えて くれました | j’ai demandé à un agent, qui m’a gentiment renseigné
{次|つぎ} は {南口|みなみぐち} で {会|あ}う こと に します | la prochaine fois, je donnerai rendez-vous à la sortie sud`, `
Pourquoi s’est-il perdu ? | il y a trop de sorties | la gare était fermée | il n’avait pas de plan | 2
Qui l’a aidé ? | un agent de la gare | un policier | un ami | 3
Où sera le prochain rendez-vous ? | à la sortie sud | à la sortie nord | sur le quai | 4`],
['T07', 2, 'À l’auberge', 'りょかん', 'lanterne', `
この {旅館|りょかん} に は {大|おお}きい {温泉|おんせん} が あります | cette auberge a une grande source chaude
お{風呂|ふろ} に {入|はい}る {前|まえ} に {体|からだ} を {洗|あら}って ください | lavez-vous avant d’entrer dans le bain
{夕食|ゆうしょく} は {六時半|ろくじはん} から で {部屋|へや} で {食|た}べられます | le dîner est servi à partir de 18 h 30, et on peut le prendre dans la chambre
{朝|あさ} は {十時|じゅうじ} までに {部屋|へや} を {出|で}なければ なりません | le matin, il faut quitter la chambre avant dix heures`, `
Que faut-il faire avant le bain ? | se laver | réserver | payer | 2
Où peut-on dîner ? | dans la chambre | au bord du bain | dans un restaurant voisin | 3
Avant quelle heure faut-il partir ? | dix heures | onze heures | midi | 4`],
['T08', 2, 'Six mois de japonais', 'べんきょう', 'horloge', `
{日本語|にほんご} の {勉強|べんきょう} を {始|はじ}めて {半年|はんとし} に なります | cela fait six mois que j’ai commencé le japonais
ひらがな は すぐ {覚|おぼ}えました が {漢字|かんじ} は まだ {難|むずか}しい です | j’ai vite retenu les hiragana, mais les kanji restent difficiles
{毎日|まいにち} {電車|でんしゃ} の {中|なか} で {十五分|じゅうごふん} だけ {練習|れんしゅう} して います | chaque jour, je m’entraîne juste un quart d’heure, dans le train
{来年|らいねん} {日本|にほん} で {友|とも}だち と {話|はな}せる ように なりたい です | l’an prochain, j’aimerais pouvoir parler avec mes amis au Japon`, `
Depuis combien de temps apprend-il le japonais ? | six mois | un an | quinze jours | 1
Qu’est-ce qui reste difficile ? | les kanji | les hiragana | la prononciation | 2
Où s’entraîne-t-il ? | dans le train | à l’école | à la maison | 3`],
['T09', 3, 'Le parapluie retrouvé', 'わすれもの', 'sac', `
{先週|せんしゅう} {電車|でんしゃ} に {傘|かさ} を {忘|わす}れて しまいました | la semaine dernière, j’ai oublié mon parapluie dans le train
{諦|あきら}めて いました が {見|み}つかった と いう {電話|でんわ} が {駅|えき} から ありました | je n’y croyais plus, mais la gare a appelé : on l’avait retrouvé
{誰|だれ}か が わざわざ {駅|えき} まで {届|とど}けて くれた そう です | quelqu’un, paraît-il, a pris la peine de le rapporter à la gare
お{礼|れい} を {言|い}いたかった のに {名前|なまえ} は わからない と {言|い}われました | je voulais remercier cette personne, mais on m’a dit que son nom était inconnu`, `
Comment a-t-il su que le parapluie était retrouvé ? | la gare l’a appelé | un ami l’a prévenu | il est allé demander | 2
Qui a rapporté le parapluie ? | un inconnu | un agent du train | un collègue | 3
Pourquoi n’a-t-il pas pu remercier ? | on ne connaît pas son nom | la gare était fermée | la personne a refusé | 4`],
['T10', 3, 'Travailler chez soi', 'しごと', 'lit', `
{去年|きょねん} から {会社|かいしゃ} に {行|い}く の は {週|しゅう} に {二日|ふつか} だけ に なりました | depuis l’an dernier, je ne vais plus au bureau que deux jours par semaine
{家|いえ} は {静|しず}か で {集中|しゅうちゅう}しやすい です | chez moi, c’est calme et il est facile de se concentrer
その {代|か}わり {同僚|どうりょう} と {話|はな}す {機会|きかい} が {減|へ}って しまいました | en revanche, j’ai moins d’occasions de parler avec mes collègues
だから {会社|かいしゃ} に {行|い}く {日|ひ} は {必|かなら}ず {誰|だれ}か と {昼|ひる}ごはん を {食|た}べます | alors, les jours de bureau, je déjeune toujours avec quelqu’un`, `
Combien de jours par semaine va-t-il au bureau ? | deux | trois | un seul | 1
Quel est l’inconvénient ? | il parle moins à ses collègues | il y a trop de bruit chez lui | il travaille plus tard | 3
Que fait-il les jours de bureau ? | il déjeune avec quelqu’un | il rentre plus tôt | il mange seul | 4`],
['T11', 4, 'Les supérettes la nuit', 'コンビニ', 'sac', `
{人手不足|ひとでぶそく} の {影響|えいきょう} で {深夜|しんや} の {営業|えいぎょう} を やめる コンビニ が {増|ふ}えて います | faute de personnel, de plus en plus de supérettes renoncent à ouvrir la nuit
{客|きゃく} に とって は {不便|ふべん} です が {店員|てんいん} の {負担|ふたん} は {確実|かくじつ} に {軽|かる}く なりました | c’est moins pratique pour les clients, mais la charge des employés a bel et bien diminué
ある {店長|てんちょう} に よる と {売|う}り{上|あ}げ は {思|おも}った ほど {下|さ}がらなかった そう です | selon un gérant, les ventes n’ont pas baissé autant qu’il le pensait
{便利|べんり}さ を どこ まで {求|もと}める べき か {考|かんが}え{直|なお}す {時期|じき} に {来|き}て いる の かもしれません | il est peut-être temps de se redemander jusqu’où exiger ce confort`, `
Pourquoi ces magasins ferment-ils la nuit ? | ils manquent d’employés | ils manquent de clients | les voisins se plaignent | 1
Qu’est-il arrivé aux ventes ? | elles ont moins baissé que prévu | elles se sont effondrées | elles ont augmenté | 3
Que propose l’auteur ? | réfléchir à nos exigences | rouvrir partout la nuit | augmenter les prix | 4`],
['T12', 4, 'Partir à la campagne', 'いなか', 'montagne', `
{都会|とかい} の {生活|せいかつ} に {疲|つか}れ {三年前|さんねんまえ} に {小|ちい}さな {村|むら} へ {引|ひ}っ{越|こ}しました | las de la vie en ville, j’ai déménagé il y a trois ans dans un petit village
{収入|しゅうにゅう} は {減|へ}った ものの {畑|はたけ} の {野菜|やさい} の おかげ で {食費|しょくひ} は ほとんど かかりません | je gagne moins, mais grâce aux légumes du potager, je ne dépense presque rien pour manger
{最初|さいしょ} は {近所|きんじょ}{付|づ}き{合|あ}い に {戸惑|とまど}いました が {今|いま} では それ に {助|たす}けられて います | au début, les relations de voisinage m’ont dérouté, mais aujourd’hui elles me sont d’un grand secours
{不便|ふべん}さ も {含|ふく}めて ここ を {選|えら}んで よかった と {思|おも}って います | inconvénients compris, je suis content d’avoir choisi cet endroit`, `
Pourquoi a-t-il quitté la ville ? | il était fatigué de cette vie | il avait perdu son travail | sa famille vivait au village | 1
Pourquoi dépense-t-il peu pour manger ? | il cultive des légumes | ses voisins cuisinent pour lui | les magasins sont moins chers | 2
Que pense-t-il aujourd’hui de ses voisins ? | ils l’aident beaucoup | ils sont trop bruyants | il les évite | 3`],
].map(([id, lv, title, kana, motif, txt, qs]) => ({ id, lv, title, kana, motif, L: txt.trim().split('\n').map(l => { const [a, fr] = l.split(' | '); return { a, fr }; }), Q: qs.trim().split('\n').map(l => { const [q, ok, b1, b2, n] = l.split(' | '); return { q, ok, bad: [b1, b2], n: n - 1 }; }) }));
