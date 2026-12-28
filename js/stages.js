// 三つの巻のデータ。地形 segs は [左端, 右端, 高さ]（4つ目 'ice' は すべる床）
const STAGES = [
  {
    no: '壱の巻', name: '見付の門前町', lead: '狒々に 音を食べられた町をゆく', tune: 's1', bossTune: 'b1', boss: 'hihi', bossName: '音喰い 狒々', hush: .85, amb: '', weather: 'leaf',
    fog: ['#a8607c', 26, 95], bg: '#30285a', hemi: ['#ffdcd4', '#76609a', 2.3], sun: ['#ffd9a8', 2.6], deep: '#3a2a58', hills: ['#9c5a80', '#74467a', '#50386c'], tiles: ['stone', 'grass', 'wall'],
    sky: { cols: ['#38306e', '#54407e', '#7c4f8a', '#ab5f86', '#d9757a', '#f3956c', '#ffb868', '#ffd888', '#ffe8b0'], disc: [205, 98, 21, '#fff6d0'], cloud: ['#c0708e', '#ffd09a'] },
    segs: [[-14, 34, 0], [34, 48, 1.2], [48, 56, 2.4], [59, 72, 1.5], [72, 84, 4.9], [84, 98, 3], [105, 122, 3], [122, 134, 1.8], [134, 138, 3], [138, 186, 4.2]],
    plats: [[20, 24, 1.7], [40, 43, 3.1], [63, 66, 3.4], [109, 112, 4.9], [126, 129, 3.7]],
    bridge: { x0: 97.6, x1: 105.4, y: 3 }, props: [['rock', 119]], leaves: [], gusts: [], water: null,
    dango: [[22, 1.7], [41.5, 3.1], [64.5, 3.4], [82, 4.9], [110.5, 4.9], [127.5, 3.7], [141, 4.2]], checks: [35.5, 74, 107, 140], arena: [145, 167],
    foes: [['chochin', 13], ['chochin', 25], ['kame', 30], ['kame', 39.5], ['chochin', 45], ['fugu', 52], ['fugu', 65], ['kame', 68], ['takenoko', 77], ['takenoko', 80.5], ['takenoko', 88], ['fugu', 91], ['takenoko', 95], ['onibi', 111.5], ['onibi', 115], ['kame', 125], ['chochin', 128], ['fugu', 131]],
    hints: [[2, 'ことばが 聞こえたら、似合うことばで 返そう'], [8, '「フワフワ」浮いているものは… 風で「ビュー」！'], [27, '「カチカチ」固いものは… 重たく「ドカン」！'], [47, '「プクー」ふくらんだら… 鼻先で「ツン」！'], [66, '高い崖だ。「ドカン」の文字は、しばらく 乗れる'], [74, '「ウトウト」には「ツン」、「ニョキニョキ」のびたら「ズバッ」！'], [93, '橋の縄が「ピーン」と 張っている… 「ズバッ」！'], [107, '「メラメラ」は「ビュー」で消える。炭になったら…？'], [116.5, '岩が「グラグラ」している… 「ドカン」！']],
    end: '町に 音が もどった。でも 天竜川の上流から、まだ 地鳴りがする…'
  },
  {
    no: '弐の巻', name: '雨の天竜川', lead: '地鳴りのぬしを さがして、川をさかのぼる', tune: 's2', bossTune: 'b2', boss: 'namazu', bossName: '地鳴り 鯰', hush: .22, amb: 'rain', weather: 'rain',
    fog: ['#2f5268', 24, 85], bg: '#16243c', hemi: ['#c4dcf0', '#4a6488', 2.1], sun: ['#b4d0ff', 1.7], deep: '#1b2e48', hills: ['#3c6078', '#2c4a66', '#203850'], tiles: ['mud', 'moss', 'mudwall'],
    sky: { cols: ['#141c3c', '#1a2a4c', '#22405e', '#2c566e', '#3c6e7c', '#54888a', '#74a294', '#94b8a0', '#b0c8ac'], disc: [96, 74, 0, '#ffffff'], cloud: ['#2c4460', '#5c8488'] },
    segs: [[-14, 22, 0], [22, 36, 1], [50, 66, 1], [66, 78, 2.2], [98, 112, 1.4], [112, 124, 4.8], [124, 134, 3], [142, 150, 3], [150, 196, 3]],
    plats: [[27, 30, 2.8], [57, 60, 2.8], [104, 107, 3.2], [128, 131, 4.8]], bridge: null, props: [['raft', 80.7]], raft: [80.7, 95.3, 1.7], leaves: [[38.6, 1], [42.9, 1], [47.2, 1], [136.2, 3], [139.9, 3]], gusts: [], water: -.6,
    dango: [[28.5, 2.8], [58.5, 2.8], [76, 2.2], [105.5, 3.2], [122.5, 4.8], [129.5, 4.8], [152, 3]], checks: [33, 74, 114, 151], arena: [156, 178],
    foes: [['shizuku', 12], ['shizuku', 18], ['kaeru', 26], ['kaeru', 32], ['kasa', 54], ['kasa', 61], ['shizuku', 63.5], ['doro', 71], ['doro', 101.5], ['kami', 107], ['kaeru', 110], ['kami', 118], ['kasa', 121], ['doro', 127], ['kaeru', 131.5], ['kami', 146], ['shizuku', 148]],
    hints: [[1, '雨で 新しいことばが 聞こえてくる'], [8, '「プルプル」ゆれる しずくは… 「ツン」で はじける！'], [22, '舌が「ベローン」とのびた瞬間に… 「ズバッ」！'], [34, '蓮の葉は 乗ると しずむ。とまらず 跳ぼう'], [50, '「クルクル」まわる傘は… 「ビュー」で ひっくり返そう！'], [67, '「ネバネバ」の泥は 風で かわかして、固まったら…？'], [75, 'いかだの帆が「ユラユラ」。乗って「ビュー」で 進もう！'], [103, '「ビリビリ」は さわると しびれる。地面へ「ドカン」！']],
    end: '川は しずかになった。水の みなもと、信濃の雪山が 音もなく 光っている…'
  },
  {
    no: '参の巻', name: '信濃の雪山', lead: 'しっぺい太郎の ふるさとが、雪に ねむっている', tune: 's3', bossTune: 'b3', boss: 'daidara', bossName: '雪山のぬし だいだらぼっち', hush: .7, amb: 'wind', weather: 'snow',
    fog: ['#5870b0', 26, 95], bg: '#141c46', hemi: ['#d0e0ff', '#6a7cc0', 2.1], sun: ['#dde8ff', 1.9], deep: '#2a3a78', hills: ['#8098d0', '#5a72b4', '#40548e'], tiles: ['snowstone', 'snow', 'icewall'],
    sky: { cols: ['#0e1440', '#141e54', '#1c2c6a', '#283e80', '#385498', '#5070b0', '#7090c6', '#98b2da', '#c0d2ec'], disc: [214, 72, 16, '#fffbe0'], cloud: ['#24346e', '#6a86c0'], stars: 1 },
    segs: [[-14, 18, 0], [18, 30, 1.4], [30, 44, 1.4, 'ice'], [47, 60, 1.4], [60, 70, 4.8], [70, 82, 8.2], [82, 94, 6.6], [94, 108, 5, 'ice'], [111, 126, 5], [126, 140, 6.4], [143.4, 150, 6.4], [150, 196, 6.4]],
    plats: [[23, 26, 3.2], [52, 55, 3.2], [87, 90, 8.4], [131, 134, 8.2]], bridge: null, props: [['ice', 122.5]], leaves: [], gusts: [[95, 108, -2.8]], water: null,
    dango: [[24.5, 3.2], [53.5, 3.2], [68, 4.8], [88.5, 8.4], [113, 5], [132.5, 8.2], [152, 6.4]], checks: [28.5, 62, 84, 112.5, 151], arena: [156, 178],
    foes: [['daruma', 13], ['mino', 21], ['usagi', 26], ['daruma', 38], ['usagi', 42], ['mino', 50], ['yoroi', 56], ['mino', 66], ['usagi', 75], ['yoroi', 79], ['onibi', 88], ['daruma', 91], ['daruma', 103], ['yoroi', 116], ['mino', 119.5], ['usagi', 129], ['onibi', 134], ['yoroi', 137.5], ['mino', 147]],
    hints: [[6, '「コロコロ」ころがる雪だるまは… 正面から「ドカン」！'], [17, '「ブラブラ」ぶらさがる糸を… 「ズバッ」！'], [23, '「モコモコ」は 吹き飛ばそう。「ブルブル」ふるえたら…？'], [31, '氷の道は「ツルツル」すべる'], [52, '「ツルツル」の氷には「ツン」。「ピキピキ」ひびが入ったら「ドカン」！'], [92, '向かい風だ。「シュッ」と よけるダッシュで 進もう'], [118, '氷の壁も、まず「ツン」で ひびを 入れよう']],
    end: 'だいだらぼっちは 目をさまし、雪がとけて、山にも川にも町にも 音がもどった。'
  }
];
let Level = STAGES[0];

// 面ごとの景色づくり。D には置くための道具が入っている
const DECOR = [
  D => { // 夕暮れの門前町
    const cedar = [1, 2, 3].map(i => D.S(Env.cedar(i))), maple = [1, 2].map(i => D.S(Env.maple(i))), shop = [0, 1, 2].map(i => D.S(Env.shop(i), { glow: ['#ffc868', '#ff9e4a'], bright: 1.1 })), bam = [4, 5].map(i => D.S(Env.bamboo(i))), grass = [1, 2, 3].map(i => D.S(Env.grass(i))), susuki = [1, 2].map(i => D.S(Env.susuki(i))), toro = D.S(Env.toro(), { glow: ['#ffd070'], bright: 2.6 }), lan = [0, 1].map(i => D.S(Env.chochin(i), { unlit: i ? 1.9 : 2.3 })), { r, pick } = D;
    for (const [a, b, y] of Level.segs) {
      const town = a < 48, bamb = a >= 72 && a < 98, boss = a >= 138;
      D.row(a + 1, b - 1, 3.1, 2.4, x => pick(bamb ? bam : cedar).copy(x, y - .2, -11 - r() * 5, 1.05 + r() * .5, r() > .5));
      if (town) D.row(a + 4, b - 3, 8.2, 0, x => pick(shop).copy(x, y - .1, -5.2 - r(), 1.08));
      else D.row(a + 1.5, b - 1, bamb ? 2.6 : 5, 2, x => (bamb ? pick(bam) : r() > .35 ? pick(maple) : pick(cedar)).copy(x, y - .15, -4.8 - r() * 4, .8 + r() * .35, r() > .5));
      D.lampRow(toro, a, b, y); D.grassRow(grass, a, b, y); D.front(susuki, a, b, y);
      if (town || boss) { D.row(a + .6, b, 1.7, 0, x => D.sway(lan[Math.round(x / 1.7) & 1].copy(x, y + 5.4 + Math.sin(x * .7) * .25, -3.2, .8))); D.row(a + 3, b, 9, 0, x => D.sway(lan[1].copy(x, y + 4.5, 4.9, .85))); }
    }
    for (const t of [[50.5, -3.4, 1], [120, -4, 1.1], [141.5, -3, 1.2], [156, -7.5, 1.9]]) D.torii(...t);
  },
  D => { // 雨の天竜川
    const wil = [1, 2, 3].map(i => D.S(Env.willow(i))), hut = [1, 2].map(i => D.S(Env.hut(i), { glow: ['#ffc868', '#ff9e4a'], bright: 1.6 })), bam = [4, 5].map(i => D.S(Env.bamboo(i))), grass = [1, 2, 3].map(i => D.S(Env.grass(i))), reed = [3, 4].map(i => D.S(Env.susuki(i))), toro = D.S(Env.toro(), { glow: ['#ffd070'], bright: 3 }), lan = D.S(Env.chochin(1), { unlit: 2.3 }), lotus = D.S(Env.lotus()), hasu = D.S(Env.hasu()), { r, pick } = D;
    D.water(Level.water, '#ffffff');
    for (const [a, b, y] of Level.segs) {
      D.row(a + 2, b - 1, 5.6, 2.5, x => (r() > .4 ? pick(wil) : pick(bam)).copy(x, y - .2, -5 - r() * 2.4, .85 + r() * .3, r() > .5));
      if (b - a > 13) D.row(a + 6, b - 5, 15, 3, x => pick(hut).copy(x, y - .1, -4.2, 1));
      D.lampRow(toro, a, b, y); D.grassRow(grass, a, b, y); D.front(reed, a, b, y);
      if (a >= 150) D.row(a + 1, b, 2.4, 0, x => D.sway(lan.copy(x, y + 5.3, -3.2, .85)));
    }
    D.row(-10, 196, 2.3, 3, x => { lotus.copy(x, Level.water, -8.5 - r() * 8, .8 + r() * .6); if (r() > .5) hasu.copy(x + .5, Level.water, -8.6 - r() * 7, .8); });
    D.torii(152.5, -3.2, 1.2);
  },
  D => { // 信濃の雪山
    const cedar = [1, 2, 3, 4].map(i => D.S(Snowy.cedar(i))), toro = D.S(Snowy.toro(), { glow: ['#ffd070'], bright: 3.2 }), pag = D.S(Env.pagoda(), { glow: ['#ffc868'], bright: 1.9 }), hut = D.S(snowcap(Env.hut(3), 5, 4), { glow: ['#ffc868', '#ff9e4a'], bright: 1.7 }), grass = [1, 2].map(i => D.S(snowcap(Env.grass(i), 3, 2))), reed = [1, 2].map(i => D.S(snowcap(Env.susuki(i), 2, 2))), lan = D.S(Env.chochin(1), { unlit: 2.3 }), { r, pick } = D;
    for (const [a, b, y] of Level.segs) {
      const open = x => a >= 150 && x > 156 && x < 179; // 巨体が見えるように空けておく
      D.row(a + 1, b - 1, 2.8, 2.2, x => open(x) || pick(cedar).copy(x, y - .2, -10 - r() * 6, 1 + r() * .5, r() > .5));
      D.row(a + 2, b - 1, 6, 3.5, x => open(x) || pick(cedar).copy(x, y - .2, -5 - r() * 2.5, .6 + r() * .3, r() > .5));
      D.lampRow(toro, a, b, y); D.grassRow(grass, a, b, y, .45); D.front(reed, a, b, y);
      if (a >= 150) D.row(a + 1, b, 2.4, 0, x => D.sway(lan.copy(x, y + 5.6, -3.4, .85)));
    }
    hut.copy(8, -.1, -4.6, 1.1); hut.copy(114.5, 4.9, -4.8, 1); pag.copy(146.5, 6.2, -8, 1); pag.copy(78, 8, -9, .85); for (const t of [[20, -3.2, 1], [84.5, -3.4, 1], [152.5, -3.2, 1.25]]) D.torii(...t);
  }
];
