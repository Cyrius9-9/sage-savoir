// Vocabulaire par thèmes. Une ligne : kana | écriture courante | français | note
const lines = t => t.trim().split('\n').map(l => l.split('|').map(x => x.trim()));

// Mots dont les kanji ont plusieurs lectures : la voix les lit en kana pour ne pas se tromper
const AMBIGU = /^(鶏肉|辛い|間|角|一階|紅葉|一日|十分|一人|二人|一本|一杯|一泊|一回|お祖父さん|お祖母さん)$/;

// [id, titre, kana, motif, [titre du conseil, exemple, texte], mots]
const THEMES = [
  ['M01', 'La famille', 'かぞく', 'pomme', ['Deux façons de dire « père »', 'ちち · おとうさん', 'On emploie un mot simple pour sa propre famille, {chichi}, et un mot plus respectueux pour celle des autres, {otōsan}. Même chose pour la mère : {haha} et {okāsan}.'], `
かぞく | 家族 | la famille
ちち | 父 | mon père
はは | 母 | ma mère
おとうさん | お父さん | le père (de quelqu’un d’autre) | Sert aussi à appeler son propre père.
あに | 兄 | mon grand frère
あね | 姉 | ma grande sœur
おとうと | 弟 | le petit frère
いもうと | 妹 | la petite sœur
こども | 子供 | l’enfant
あかちゃん | 赤ちゃん | le bébé
おっと | 夫 | mon mari
つま | 妻 | ma femme
おじいさん | お祖父さん | le grand-père
おばあさん | お祖母さん | la grand-mère | Tenez bien le « a » : {obasan}, plus court, c’est la tante.
おとこ の ひと | 男の人 | un homme
おんな の ひと | 女の人 | une femme
おとな | 大人 | un adulte
なまえ | 名前 | le nom`],
  ['M02', 'Le corps', 'からだ', 'singe', ['Dire où ça fait mal', 'あたま が いたい です', 'Remplacez simplement la partie du corps : {nodo ga itai desu}, j’ai mal à la gorge.'], `
からだ | 体 | le corps
あたま | 頭 | la tête
かお | 顔 | le visage
め | 目 | l’œil
はな | 鼻 | le nez | Se prononce comme le mot « fleur », seule l’écriture change.
くち | 口 | la bouche
は | 歯 | la dent
くび | 首 | le cou
のど | 喉 | la gorge
かた | 肩 | l’épaule
て | 手 | la main
ゆび | 指 | le doigt
おなか | お腹 | le ventre
せなか | 背中 | le dos
あし | 足 | le pied, la jambe
ひざ | 膝 | le genou
かみ の け | 髪の毛 | les cheveux`],
  ['M03', 'À table', 'しょくじ', 'nouilles', ['Les viandes se devinent', 'ぎゅうにく · ぶたにく', 'Le mot {niku} veut dire viande. Placez l’animal devant : bœuf, porc ou poulet.'], `
やさい | 野菜 | les légumes
くだもの | 果物 | les fruits
とうふ | 豆腐 | le tofu
みそしる | 味噌汁 | la soupe miso
さしみ | 刺身 | le poisson cru en tranches
やきとり | 焼き鳥 | les brochettes de poulet
ぎゅうにく | 牛肉 | le bœuf
ぶたにく | 豚肉 | le porc
とりにく | 鶏肉 | le poulet
えび | 海老 | la crevette
のり | 海苔 | l’algue séchée
わさび | わさび | le wasabi
しょうゆ | 醤油 | la sauce soja
さとう | 砂糖 | le sucre
おべんとう | お弁当 | la boîte-repas
ぎょうざ | 餃子 | les raviolis grillés
たこやき | たこ焼き | les boulettes de poulpe
おこのみやき | お好み焼き | la crêpe épaisse garnie`],
  ['M04', 'Boire et grignoter', 'おやつ', 'biere', ['Chaud ou froid ?', 'つめたい · あつい', 'Dites {tsumetai mizu} pour de l’eau froide, {oyu} pour de l’eau chaude. Ce sont deux mots distincts.'], `
こうちゃ | 紅茶 | le thé noir
まっちゃ | 抹茶 | le thé vert en poudre
むぎちゃ | 麦茶 | l’infusion d’orge | Servie froide en été, sans théine.
おゆ | お湯 | l’eau chaude
こおり | 氷 | la glace, les glaçons
おかし | お菓子 | les friandises
わがし | 和菓子 | la pâtisserie japonaise
もち | 餅 | la pâte de riz gluant
だんご | 団子 | les boulettes de riz en brochette
せんべい | 煎餅 | la galette de riz salée
アイスクリーム | アイスクリーム | la crème glacée
かきごおり | かき氷 | la glace pilée au sirop
あまい | 甘い | sucré
にがい | 苦い | amer
つめたい | 冷たい | froid (au toucher)
あつい | 熱い | brûlant (au toucher)
かんぱい | 乾杯 | santé ! (en trinquant)`],
  ['M05', 'Au restaurant', 'しょくどう', 'bol', ['À volonté ou en menu', 'たべほうだい', 'Sur les vitrines, {tabehōdai} annonce un buffet à volonté, {teishoku} un menu complet avec riz et soupe.'], `
ちゅうもん | 注文 | la commande
せき | 席 | la place assise
よやく | 予約 | la réservation
おさら | お皿 | l’assiette
コップ | コップ | le verre
スプーン | スプーン | la cuillère
ていしょく | 定食 | le menu complet
おおもり | 大盛り | la grande portion
はんぶん | 半分 | la moitié
おかわり | お代わり | une deuxième portion, du rab
たべほうだい | 食べ放題 | à volonté
いざかや | 居酒屋 | le bar à petits plats
からい | 辛い | piquant
すっぱい | 酸っぱい | acide
しょっぱい | しょっぱい | salé
おいしい | 美味しい | délicieux
おすすめ | おすすめ | la recommandation
おかんじょう | お勘定 | l’addition | Un autre mot pour {okaikei}.`],
  ['M06', 'En ville', 'まち', 'lanterne', ['Le suffixe や', 'ほん + や', 'Ajouté à un produit, {ya} désigne le commerce : {hon} le livre, {hon-ya} la librairie ; {pan} le pain, {pan-ya} la boulangerie.'], `
みせ | 店 | le magasin
ぎんこう | 銀行 | la banque
ゆうびんきょく | 郵便局 | la poste
こうばん | 交番 | le poste de police
やっきょく | 薬局 | la pharmacie
ほんや | 本屋 | la librairie
パンや | パン屋 | la boulangerie
こうえん | 公園 | le parc
びじゅつかん | 美術館 | le musée d’art
はくぶつかん | 博物館 | le musée (histoire, sciences)
えいがかん | 映画館 | le cinéma
としょかん | 図書館 | la bibliothèque
じんじゃ | 神社 | le sanctuaire shintō
おてら | お寺 | le temple bouddhique
はし | 橋 | le pont
みち | 道 | la rue, le chemin
こうさてん | 交差点 | le carrefour
しんごう | 信号 | le feu tricolore
たてもの | 建物 | le bâtiment`],
  ['M07', 'Les transports', 'のりもの', 'train', ['Premier et dernier', 'しゅうでん', 'Le métro s’arrête vers minuit : {shūden}, le dernier train, est un mot à connaître. Le premier du matin s’appelle {shihatsu}.'], `
でんしゃ | 電車 | le train
じてんしゃ | 自転車 | le vélo
ひこうき | 飛行機 | l’avion
くうこう | 空港 | l’aéroport
ホーム | ホーム | le quai
かいさつ | 改札 | les portillons
かたみち | 片道 | l’aller simple
おうふく | 往復 | l’aller-retour
のりば | 乗り場 | l’endroit où l’on embarque
バスてい | バス停 | l’arrêt de bus
しゅうでん | 終電 | le dernier train
しはつ | 始発 | le premier train
きゅうこう | 急行 | le train express
とっきゅう | 特急 | le train express à supplément | Le plus rapide après le Shinkansen. Souvent, un billet en plus est demandé.
かくえきていしゃ | 各駅停車 | le train omnibus
じこくひょう | 時刻表 | les horaires
みなと | 港 | le port
うんてんしゅ | 運転手 | le conducteur`],
  ['M08', 'Se situer', 'ばしょ', 'boussole', ['の relie le lieu', 'えき の まえ', 'L’objet d’abord, puis {no}, puis la position : {eki no mae}, devant la gare. L’ordre est inverse du français.'], `
うえ | 上 | dessus, en haut
まえ | 前 | devant
うしろ | 後ろ | derrière
なか | 中 | à l’intérieur
となり | 隣 | juste à côté
あいだ | 間 | entre
ちかく | 近く | dans les environs
とおい | 遠い | loin
きた | 北 | le nord
みなみ | 南 | le sud
ひがし | 東 | l’est
にし | 西 | l’ouest
かど | 角 | le coin de la rue
いっかい | 一階 | le rez-de-chaussée | Au Japon, le premier niveau est déjà le « 1 ».
にかい | 二階 | le premier étage | Mot à mot, le deuxième niveau.
ちか | 地下 | le sous-sol
いりぐち | 入口 | l’entrée
かいだん | 階段 | l’escalier`],
  ['M09', 'Le temps qu’il fait', 'てんき', 'neige', ['Deux chauds, deux froids', 'あつい · さむい', 'Pour la météo : {atsui} et {samui}. Pour une boisson ou un objet froid, on dit {tsumetai}.'], `
はれ | 晴れ | le beau temps
くもり | 曇り | le temps couvert
たいふう | 台風 | le typhon
かみなり | 雷 | le tonnerre, la foudre
じしん | 地震 | le séisme
つなみ | 津波 | le raz-de-marée
あつい | 暑い | chaud (le temps)
さむい | 寒い | froid (le temps)
すずしい | 涼しい | frais (le temps)
あたたかい | 暖かい | doux (le temps)
たいよう | 太陽 | le soleil
くも | 雲 | le nuage
かわ | 川 | la rivière
もり | 森 | la forêt
しま | 島 | l’île
みずうみ | 湖 | le lac
き | 木 | l’arbre
もみじ | 紅葉 | l’érable rouge d’automne`],
  ['M10', 'Maintenant, demain', 'いつ', 'horloge', ['らい après, せん avant', 'らいしゅう · せんしゅう', '{rai} annonce ce qui vient, {sen} ce qui est passé : {raishū} la semaine prochaine, {senshū} la semaine dernière.'], `
いま | 今 | maintenant
ひる | 昼 | midi, la journée
ゆうがた | 夕方 | la fin d’après-midi
こんばん | 今晩 | ce soir
こんしゅう | 今週 | cette semaine
らいしゅう | 来週 | la semaine prochaine
せんしゅう | 先週 | la semaine dernière
こんげつ | 今月 | ce mois-ci
らいげつ | 来月 | le mois prochain
ことし | 今年 | cette année
らいねん | 来年 | l’année prochaine
きょねん | 去年 | l’année dernière
まいにち | 毎日 | tous les jours
ときどき | 時々 | parfois
いつも | いつも | toujours
あとで | 後で | plus tard
まだ | まだ | pas encore, encore
はやい | 早い | tôt
おそい | 遅い | tard, lent`],
  ['M11', 'Jours et saisons', 'こよみ', 'fuji', ['Les jours sont des éléments', 'か · すい · もく · きん', 'Mardi est le jour du feu, mercredi celui de l’eau, jeudi celui du bois, vendredi celui de l’or. Ajoutez {yōbi}.'], `
かようび | 火曜日 | mardi
すいようび | 水曜日 | mercredi
もくようび | 木曜日 | jeudi
きんようび | 金曜日 | vendredi
しゅうまつ | 週末 | le week-end
いちがつ | 一月 | janvier | Les mois se comptent : numéro + {gatsu}.
しがつ | 四月 | avril | Ici, quatre se dit {shi}, jamais {yon}.
しちがつ | 七月 | juillet
くがつ | 九月 | septembre | Ici, neuf se dit {ku}.
じゅうにがつ | 十二月 | décembre
ついたち | 一日 | le premier du mois | Une lecture à part, à apprendre telle quelle.
きせつ | 季節 | la saison
たんじょうび | 誕生日 | l’anniversaire
まつり | 祭り | la fête traditionnelle
おしょうがつ | お正月 | le Nouvel An
いちじかん | 一時間 | une heure (de durée)
じゅっぷん | 十分 | dix minutes`],
  ['M12', 'Compter les choses', 'いくつ', 'des', ['Le joker : ひとつ, ふたつ', 'ふたつ ください', 'Pour les objets et les plats, cette série suffit jusqu’à dix. Pour les personnes, on change de mot : {hitori}, {futari}, puis {san-nin}.'], `
ひとつ | 一つ | un (objet)
ふたつ | 二つ | deux (objets)
みっつ | 三つ | trois (objets)
よっつ | 四つ | quatre (objets)
いつつ | 五つ | cinq (objets)
ひとり | 一人 | une personne
ふたり | 二人 | deux personnes
さんにん | 三人 | trois personnes
いちまい | 一枚 | un (billet, feuille, objet plat)
いっぽん | 一本 | un (bouteille, objet long)
いっぱい | 一杯 | un verre, un bol
いっぱく | 一泊 | une nuit d’hôtel
いっかい | 一回 | une fois | Se prononce comme « rez-de-chaussée » : le contexte tranche.
ぜんぶ | 全部 | tout
えん | 円 | le yen
たくさん | たくさん | beaucoup
すこし | 少し | un peu`],
  ['M13', 'À la maison', 'いえ', 'lit', ['On se déchausse', 'おじゃま します', 'En entrant chez quelqu’un, on dit {ojama shimasu}, « je vous dérange ». En rentrant chez soi, {tadaima}.'], `
いえ | 家 | la maison
まど | 窓 | la fenêtre
ふとん | 布団 | le futon
まくら | 枕 | l’oreiller
もうふ | 毛布 | la couverture
おふろ | お風呂 | le bain
せっけん | 石鹸 | le savon
はブラシ | 歯ブラシ | la brosse à dents
でんき | 電気 | la lumière, l’électricité
エアコン | エアコン | la climatisation
れいぞうこ | 冷蔵庫 | le réfrigérateur
せんたくき | 洗濯機 | la machine à laver
たたみ | 畳 | le tatami
つくえ | 机 | le bureau, la table de travail
だいどころ | 台所 | la cuisine
にわ | 庭 | le jardin
げんかん | 玄関 | l’entrée où l’on se déchausse
ごみ | ごみ | les déchets`],
  ['M14', 'S’habiller', 'ふく', 'sac', ['Une chose à porter', 'きもの', 'Le mot {kimono} veut dire littéralement « chose à porter ». En été, on sort en {yukata}, plus léger.'], `
ふく | 服 | les vêtements
くつした | 靴下 | les chaussettes
ぼうし | 帽子 | le chapeau
めがね | 眼鏡 | les lunettes
さいふ | 財布 | le portefeuille
ゆびわ | 指輪 | la bague
きもの | 着物 | le kimono
ゆかた | 浴衣 | le kimono léger d’été
したぎ | 下着 | les sous-vêtements
うわぎ | 上着 | la veste
てぶくろ | 手袋 | les gants
コート | コート | le manteau
ドレス | ドレス | la robe habillée
ポケット | ポケット | la poche
ボタン | ボタン | le bouton
みずぎ | 水着 | le maillot de bain`],
  ['M15', 'Couleurs et tailles', 'いろ', 'etoile', ['Les adjectifs en い', 'あかい くるま', 'Ils se placent devant le nom, comme en anglais : {akai kuruma}, une voiture rouge.'], `
いろ | 色 | la couleur
あかい | 赤い | rouge
あおい | 青い | bleu
しろい | 白い | blanc
くろい | 黒い | noir
きいろい | 黄色い | jaune
みどり | 緑 | le vert
ちゃいろ | 茶色 | le marron | Mot à mot, la couleur du thé.
おおきい | 大きい | grand, gros
ちいさい | 小さい | petit
ながい | 長い | long
みじかい | 短い | court
たかい | 高い | cher, haut
やすい | 安い | bon marché
あたらしい | 新しい | neuf, nouveau
ふるい | 古い | ancien, vieux
おもい | 重い | lourd
かるい | 軽い | léger`],
  ['M16', 'Décrire, ressentir', 'きもち', 'sakura', ['Un mot, une émotion', 'たのしい · うれしい', '{tanoshii} décrit un moment amusant, {ureshii} la joie que l’on ressent.'], `
いい | いい | bon, bien
わるい | 悪い | mauvais
たのしい | 楽しい | amusant, agréable
うれしい | 嬉しい | content, heureux
かなしい | 悲しい | triste
おもしろい | 面白い | intéressant, drôle
いそがしい | 忙しい | occupé
ねむい | 眠い | avoir sommeil
むずかしい | 難しい | difficile
かんたん | 簡単 | facile
かわいい | 可愛い | mignon
こわい | 怖い | effrayant, avoir peur | À ne pas confondre avec {kawaii} !
きれい | きれい | beau, propre
げんき | 元気 | en forme
しんせつ | 親切 | gentil, serviable
ゆうめい | 有名 | célèbre
しずか | 静か | calme, silencieux
にぎやか | 賑やか | animé
べんり | 便利 | pratique
たいせつ | 大切 | important, précieux`],
  ['M17', 'Verbes du quotidien', 'どうし', 'chien', ['La forme en ます', 'いきます', 'Polie avec tout le monde, elle ne change pas selon la personne : je, tu, il ou nous, c’est toujours {ikimasu}.'], `
いきます | 行きます | aller
きます | 来ます | venir
かえります | 帰ります | rentrer
たべます | 食べます | manger
のみます | 飲みます | boire
みます | 見ます | regarder, voir
ききます | 聞きます | écouter, demander
はなします | 話します | parler
よみます | 読みます | lire
かきます | 書きます | écrire
かいます | 買います | acheter
はらいます | 払います | payer
まちます | 待ちます | attendre
ねます | 寝ます | dormir, se coucher
おきます | 起きます | se lever
あるきます | 歩きます | marcher
のります | 乗ります | monter (dans un véhicule)
おります | 降ります | descendre (d’un véhicule)`],
  ['M18', 'Verbes du voyage', 'うごき', 'bateau', ['します fait des verbes', 'りょこう + します', 'Ajouté à un nom, {shimasu} (faire) en fait un verbe : {ryokō shimasu}, voyager ; {yoyaku shimasu}, réserver.'], `
します | します | faire
わかります | 分かります | comprendre
つかいます | 使います | utiliser
あけます | 開けます | ouvrir
しめます | 閉めます | fermer
はいります | 入ります | entrer
でます | 出ます | sortir
さがします | 探します | chercher
おしえます | 教えます | enseigner, indiquer
てつだいます | 手伝います | aider
かります | 借ります | emprunter, louer
かえします | 返します | rendre (un objet)
とまります | 泊まります | passer la nuit, loger
とります | 撮ります | photographier
あらいます | 洗います | laver
あそびます | 遊びます | s’amuser, jouer
べんきょう します | 勉強します | étudier
はたらきます | 働きます | travailler
はじまります | 始まります | commencer
おわります | 終わります | finir`],
  ['M19', 'Les loisirs', 'あそび', 'tokyo', ['Aimer quelque chose', 'おんがく が すき です', 'La chose aimée + {ga suki desu}. Pour « j’adore », dites {daisuki desu}.'], `
えいが | 映画 | le film
おんがく | 音楽 | la musique
うた | 歌 | la chanson
え | 絵 | le dessin, le tableau
アニメ | アニメ | le dessin animé
スポーツ | スポーツ | le sport
やきゅう | 野球 | le baseball | Le sport le plus suivi du pays.
すもう | 相撲 | le sumo
さんぽ | 散歩 | la promenade
かいもの | 買い物 | les courses, le shopping
りょうり | 料理 | la cuisine, le plat cuisiné
カラオケ | カラオケ | le karaoké
はなび | 花火 | le feu d’artifice
おみやげ | お土産 | le souvenir, le petit cadeau | On en rapporte presque toujours à ses proches et à ses collègues.
しゅみ | 趣味 | le passe-temps
きっさてん | 喫茶店 | le salon de café à l’ancienne`],
  ['M20', 'Santé et urgences', 'けんこう', 'croix', ['Les numéros à connaître', '119 · 110', '119 pour l’ambulance et les pompiers, 110 pour la police. Les appels sont gratuits.'], `
かぜ | 風邪 | le rhume | Se prononce comme « vent ».
ねつ | 熱 | la fièvre
せき | 咳 | la toux
けが | 怪我 | la blessure
いたい | 痛い | ça fait mal
でんわばんごう | 電話番号 | le numéro de téléphone
じゅうしょ | 住所 | l’adresse
けいたい | 携帯 | le téléphone portable
じゅうでん | 充電 | la recharge (d’un appareil)
けいさつ | 警察 | la police
きゅうきゅうしゃ | 救急車 | l’ambulance
かじ | 火事 | l’incendie
あぶない | 危ない | dangereux, attention !
ひじょうぐち | 非常口 | l’issue de secours
わすれもの | 忘れ物 | l’objet oublié
ほけん | 保険 | l’assurance
たいしかん | 大使館 | l’ambassade
ちゅうしゃ | 注射 | la piqûre`],
  ['M21', 'Travail et études', 'しごと', 'carte', ['Des mots qui s’emboîtent', 'かいしゃ → かいしゃいん', '{kaisha} est l’entreprise, {kaishain} la personne qui y travaille. Même logique : {ginkō} la banque, {ginkōin} l’employé de banque.'], `
しごと | 仕事 | le travail
かいしゃ | 会社 | l’entreprise
かいしゃいん | 会社員 | l’employé de bureau
がくせい | 学生 | l’étudiant
だいがく | 大学 | l’université
きょうしつ | 教室 | la salle de classe
しゅくだい | 宿題 | les devoirs
しけん | 試験 | l’examen
ことば | 言葉 | le mot, le langage
いみ | 意味 | le sens, la signification
しつもん | 質問 | la question
こたえ | 答え | la réponse
えいご | 英語 | l’anglais
にほんご | 日本語 | le japonais
フランスご | フランス語 | le français
てがみ | 手紙 | la lettre
かいぎ | 会議 | la réunion
けしゴム | 消しゴム | la gomme`],
  ['M22', 'Bêtes et plantes', 'どうぶつ', 'cerf', ['Des noms qui racontent', 'たぬき · きつね', 'Le {tanuki} et le {kitsune} sont les deux farceurs des contes japonais. Pon est un {tanuki}, évidemment.'], `
どうぶつ | 動物 | l’animal
うま | 馬 | le cheval
うし | 牛 | la vache, le bœuf (animal)
さる | 猿 | le singe
くま | 熊 | l’ours
きつね | 狐 | le renard
たぬき | 狸 | le tanuki
しか | 鹿 | le cerf
うさぎ | 兎 | le lapin
かめ | 亀 | la tortue
つる | 鶴 | la grue (oiseau)
ぞう | 象 | l’éléphant
とら | 虎 | le tigre
ちょう | 蝶 | le papillon
かえる | 蛙 | la grenouille
たけ | 竹 | le bambou
まつ | 松 | le pin
うめ | 梅 | le prunier, la prune japonaise
きく | 菊 | le chrysanthème`],
].map(([id, title, kana, motif, memo, t]) => ({ id, kind: 'mots', line: 'm', title, kana, motif, memo, items: lines(t).map(([k, jp, fr, note], i) => ({ id: `${id}.${i}`, k, jp, fr, note, v: AMBIGU.test(jp) ? k : jp, r: k === 'は' ? 'ha' : romajiPhrase(k), // seul, は est la dent, pas la particule
  tk: k.split(' ') })) }));
