/**
 * Orca 16-Bit Pixel Studio — Classic All-Star Heroes, Custom Pets, Sidekicks & Arcade Props
 *
 * Contains:
 * 1. 18 Handcrafted 16x32 Classic Game Hero Sprite Sheets (128x96, 4-dir + typing + reading)
 * 2. 3 Custom Interactive Office Pets (Golden Retriever 金毛犬, Ginger-White Tabby 黄白狸花猫, Ragdoll 布偶猫)
 * 3. Universe-Matched Classic Subagent Sidekicks (Navi Fairy, Super Star, Pokéball, Warp Star, Soul Orb, Bit Drone)
 * 4. Retro 16-Bit Arcade Cabinet Prop
 */
(function () {
  const COMMON = {
    K: '#141018',
    W: '#f8fafc',
    w: '#cbd5e1',
    S: '#fed7aa',
    s: '#f59e0b',
    E: '#0f172a'
  };

  const HERO_ROSTER = [
    {
      key: 'mario',
      name: '马里奥 (Mario)',
      title: '红帽水管工',
      trait: 'M字红帽 · 浓密胡须 · 背带工装裤',
      sidekick: 'star',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#f8fafc',
      backMain: '#dc2626',
      backSub: '#2563eb',
      palette: {
        R: '#ef4444', r: '#b91c1c', B: '#2563eb', b: '#1d4ed8',
        Y: '#facc15', M: '#451a03', S: '#fdba74', s: '#ea9256', N: '#78350f'
      },
      rows: [
        '................',
        '................',
        '....KKKKKKKK....',
        '...KRRRRRRRRK...',
        '..KRRRWWWWRRRK..',
        '..KRRWRRRWRRRK..',
        '..KrrrrrrrrrrKK.',
        '..KKKKKKKKKKKKK.',
        '..KMMSSSSSSMMK..',
        '..KMSSKSSKSSMK..',
        '..KMSSSSSSSSMK..',
        '...KSSMMMMSSK...',
        '...KMMMMMMMMK...',
        '....KssssssK....',
        '...KKRRRRRRKK...',
        '..KRRKBBBBKRRK..',
        '..KRRBBBBBBrrK..',
        '..KWWBYBBYBWWK..',
        '..KWWBBBBBBWWK..',
        '...KKBBBBBBKK...',
        '....KBBBBBBK....',
        '....KbbKKbbK....',
        '....KbbKKbbK....',
        '...KNNNKKNNNK...',
        '...KKKKKKKKKK...'
      ]
    },
    {
      key: 'link',
      name: '林克 (Link)',
      title: '海拉鲁勇者',
      trait: '绿尖帽 · 精灵长耳 · 大师之剑',
      sidekick: 'navi',
      hotbarY: 2,
      seatDrop: 4,
      handColor: '#fed7aa',
      backMain: '#16a34a',
      backSub: '#eab308',
      palette: {
        G: '#22c55e', g: '#15803d', Y: '#fde047', y: '#ca8a04',
        S: '#fed7aa', s: '#f4a261', L: '#92400e', C: '#38bdf8', B: '#1d4ed8'
      },
      rows: [
        '......KKKKK.....',
        '.....KGGGGGK....',
        '....KGGGGGGGK...',
        '...KGGGGgggggK..',
        '..KYYYYYYYYggK..',
        '.KSYYYYYYYYYsKK.',
        'KSSYYKSSSKYYSSCK',
        '.KsYYKSSSKYYsKCK',
        '..KSSSSSSSSSSKB.',
        '...KSSSSSSSSK.K.',
        '....KssssssK....',
        '...KKGGGGGGKK...',
        '..KGGGLGGLGGGK..',
        '..KGGGLLLLGGGK..',
        '..KWWGGGGGGWWK..',
        '..KSSLLLLLLSSK..',
        '...KKGGGGGGKK...',
        '....KWWWWWWK....',
        '....KggKKggK....',
        '....KLLKKLLK....',
        '...KLLLKKLLLK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 3
    },
    {
      key: 'pikachu',
      name: '皮卡丘 (Pikachu)',
      title: '十万伏特电鼠',
      trait: '黑尖长耳 · 红电气颊 · 闪电尾',
      sidekick: 'pokeball',
      hotbarY: 4,
      seatDrop: 2,
      handColor: '#fde047',
      backMain: '#facc15',
      backSub: '#92400e',
      palette: {
        Y: '#fde047', y: '#eab308', o: '#ca8a04', R: '#ef4444', N: '#78350f'
      },
      rows: [
        '.KK..........KK.',
        '.KKK........KKK.',
        '.KYYK......KYYK.',
        '..KYYK....KYYK..',
        '..KYYKKKKKKYYK..',
        '...KYYYYYYYYK...',
        '..KYYYYYYYYYYK..',
        '..KYYKYYYYKYYK..',
        '..KYWKYYYYKWYK..',
        '..KRYYYYYYYYRK..',
        '..KRRYYYYYYRRK.K',
        '...KyyyyyyyyK.KY',
        '...KYYYYYYYYKKYY',
        '..KYYYYYYYYYYKY.',
        '..KYYyYYYYyYYKK.',
        '..KYYYYYYYYYYK..',
        '...KyyyyyyyyK...',
        '...KoooKKoooK...',
        '....KKKKKKKK....'
      ],
      topPad: 6
    },
    {
      key: 'megaman',
      name: '洛克人 (Mega Man)',
      title: '蓝色轰炸机',
      trait: '双色战盔 · 洛克飞弹手炮',
      sidekick: 'bit',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#2563eb',
      backMain: '#2563eb',
      backSub: '#38bdf8',
      palette: {
        B: '#2563eb', b: '#1e40af', C: '#38bdf8', c: '#0284c7',
        S: '#ffedd5', s: '#fdba74', R: '#ef4444'
      },
      rows: [
        '....KKKKKKKK....',
        '...KCCCBBCCCK...',
        '..KBBBBCCBBBBK..',
        '..KBBBBCCBBBBK..',
        '.KCBCCCCCCCCBCK.',
        '.KCBSSSSSSSSBCK.',
        '.KCBWKSSSSKWBCK.',
        '.KCBEKSSSSKEBCK.',
        '..KSSSSSSSSSSK..',
        '...KssssssssK...',
        '...KKCCCCCCKK...',
        '..KCCCCCCCCCCK..',
        '..KBBCCCCCCBBRK.',
        '..KBBCCCCCCBBBK.',
        '...KKbbbbbbKK...',
        '....KCCCCCCK....',
        '....KBBKKBBK....',
        '...KBBBKKBBBK...',
        '...KbbbKKbbbK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 5
    },
    {
      key: 'cloud',
      name: '克劳德 (Cloud)',
      title: '神罗1st战士',
      trait: '金色冲天刺发 · 破坏大剑 · 单肩铁甲',
      sidekick: 'materia',
      hotbarY: 1,
      seatDrop: 4,
      handColor: '#78350f',
      backMain: '#312e81',
      backSub: '#facc15',
      palette: {
        Y: '#fde047', y: '#eab308', P: '#312e81', p: '#1e1b4b',
        A: '#94a3b8', a: '#475569', L: '#78350f', C: '#38bdf8', S: '#ffedd5', s: '#fdba74'
      },
      rows: [
        '...KK..KK.......',
        '..KYYKKYYK..KK..',
        '.KYYYYYYYYKKYYK.',
        '..KYYYYYYYYYYK..',
        '.KYYYYyyyyYYYYK.',
        '..KYYYSssSYYYKAK',
        '..KYYSKSSKSYYKAK',
        '...KSSCSSSCSSKAK',
        '...KSSSSSSSSSKA.',
        '....KssssssK..K.',
        '..KKKPPPPPPKK...',
        '.KAAKPPPLPPKPK..',
        '.KaaKPPPLPPKPK..',
        '..KSSPPPLPPSSK..',
        '..KLLLLLLLLLLK..',
        '...KKppppppKK...',
        '....KPPPPPPK....',
        '....KppKKppK....',
        '....KLLKKLLK....',
        '...KLLLKKLLLK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 4
    },
    {
      key: 'samus',
      name: '萨姆斯 (Samus)',
      title: '银河赏金猎人',
      trait: 'T字绿面罩红盔 · 巨型橙色肩甲',
      sidekick: 'metroid',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#16a34a',
      backMain: '#ea580c',
      backSub: '#dc2626',
      palette: {
        R: '#dc2626', r: '#991b1b', O: '#f97316', Y: '#facc15',
        G: '#4ade80', g: '#16a34a'
      },
      rows: [
        '....KKKKKKKK....',
        '...KRRRRRRRRK...',
        '..KRRRRYYRRRRK..',
        '..KRRGGGGGGrrK..',
        '..KRRGGGGGGrrK..',
        '..KrrrrGGrrrrK..',
        '...KrrrGGrrrK...',
        '....KKKKKKKK....',
        '.KKKKRRRRRRKKKK.',
        'KOOOOKRRRRKOOOOK',
        'KOOOOKYYYYKOOOOK',
        '.KOOOKYYYYKOOOK.',
        '..KRRKYYYYKggK..',
        '..KRRKYYYYKGGK..',
        '...KKYYYYYYKK...',
        '....KOOOOOOK....',
        '....KRRKKRRK....',
        '...KOOOKKOOOK...',
        '...KRRRKKRRRK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 5
    },
    {
      key: 'sonic',
      name: '索尼克 (Sonic)',
      title: '超音速刺猬',
      trait: '蓝色音速背刺 · 白手套 · 红跑鞋',
      sidekick: 'ring',
      hotbarY: 3,
      seatDrop: 3,
      handColor: '#f8fafc',
      backMain: '#2563eb',
      backSub: '#1d4ed8',
      palette: {
        B: '#2563eb', b: '#1d4ed8', S: '#fed7aa', G: '#22c55e', R: '#ef4444'
      },
      rows: [
        '..KK........KK..',
        '.KBBKKKKKKKKBBK.',
        '.KBBBBBBBBBBBBK.',
        'KBBBBBBBBBBBBBBK',
        '.KBBBWWBBWWBBBK.',
        'KBBBBWGBBGWBBBBK',
        '.KBBBSSSSSSBBBK.',
        '..KBBSSSSSSBBK..',
        '...KKKKKKKKKK...',
        '...KBBSSSSBBK...',
        '..KWWBSSSSBWWK..',
        '..KWWBBBBBBWWK..',
        '...KKbbbbbbKK...',
        '....KbbKKbbK....',
        '....KWWKKWWK....',
        '...KRRWKKWRRK...',
        '...KRRRKKRRRK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 7
    },
    {
      key: 'luigi',
      name: '路易吉 (Luigi)',
      title: '绿帽高个搭档',
      trait: 'L字绿帽 · 八字胡 · 深蓝工装裤',
      sidekick: 'mushroom',
      hotbarY: 2,
      seatDrop: 4,
      handColor: '#f8fafc',
      backMain: '#16a34a',
      backSub: '#1e3a8a',
      palette: {
        G: '#22c55e', g: '#15803d', B: '#1e40af', b: '#172554',
        Y: '#fde047', M: '#3f200d', S: '#fdba74', s: '#ea9256', N: '#713f12'
      },
      rows: [
        '....KKKKKKKK....',
        '...KGGGGGGGGK...',
        '..KGGGWWWWGGGK..',
        '..KGGGWGGGGGGK..',
        '..KggggggggggKK.',
        '..KKKKKKKKKKKKK.',
        '..KMMSSSSSSMMK..',
        '..KMSSKSSKSSMK..',
        '..KMSSSSSSSSMK..',
        '...KSSSSSSSSK...',
        '...KSMMMMMMSK...',
        '....KssssssK....',
        '...KKGGGGGGKK...',
        '..KGGKBBBBKGGK..',
        '..KGGBBBBBBggK..',
        '..KWWBYBBYBWWK..',
        '..KWWBBBBBBWWK..',
        '...KKBBBBBBKK...',
        '....KBBBBBBK....',
        '....KbbKKbbK....',
        '....KbbKKbbK....',
        '...KNNNKKNNNK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 2
    },
    {
      key: 'zelda',
      name: '塞尔达 (Zelda)',
      title: '海拉鲁智慧公主',
      trait: '黄金头冠 · 金色长发 · 皇家礼服',
      sidekick: 'navi',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#ffedd5',
      backMain: '#facc15',
      backSub: '#a855f7',
      palette: {
        Y: '#fde047', y: '#ca8a04', P: '#c084fc', p: '#7e22ce',
        C: '#38bdf8', S: '#ffedd5', s: '#fdba74'
      },
      rows: [
        '....KKKKKKKK....',
        '...KYYYYYYYYK...',
        '..KYYYCYYCYYYK..',
        '.KSYYYYYYYYYYSK.',
        'KSSYYKSSSSKYYSSK',
        '.KsYYKSSSSKYYsK.',
        '..KYYSSSSSSYYK..',
        '..KYYssssssYYK..',
        '..KYYKKKKKKYYK..',
        '..KYYYYWWYYYYK..',
        '..KPPWWWWWWPPK..',
        '..KSSWPPPPWSSK..',
        '...KKWPPPPWKK...',
        '...KWWYYYYWWK...',
        '...KWWPPPPWWK...',
        '..KWWWPPPPWWWK..',
        '..KppppppppppK..',
        '...KKKKKKKKKK...'
      ],
      topPad: 7
    },
    {
      key: 'ryu',
      name: '隆 (Ryu)',
      title: '街头波动拳师',
      trait: '红色钵卷头带 · 无袖白道服 · 红拳套',
      sidekick: 'bit',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#dc2626',
      backMain: '#f8fafc',
      backSub: '#dc2626',
      palette: {
        H: '#292524', R: '#ef4444', r: '#b91c1c', S: '#fdba74', s: '#ea9256'
      },
      rows: [
        '...KKKKKKKKK....',
        '..KHHHHHHHHHK...',
        '.KHHHHHHHHHHHK..',
        '.KRRRRRRRRRRRK..',
        'KKrrrrrrrrrrrKK.',
        'KRKSSKSSSSKSSK..',
        '.K.KSSSSSSSSK...',
        '...KSSSSSSSSK...',
        '....KssssssK....',
        '...KKWWWWWWKK...',
        '..KSSWWssWWSSK..',
        '..KSSWWWWWWSSK..',
        '..KRRWWWWWWrrK..',
        '..KRRKKKKKKRRK..',
        '...KKWWWWWWKK...',
        '....KWWWWWWK....',
        '....KWWKKWWK....',
        '....KssKKssK....',
        '....KKKKKKKK....'
      ],
      topPad: 6
    },
    {
      key: 'bomberman',
      name: '炸弹人 (Bomberman)',
      title: '迷宫爆破专家',
      trait: '粉球天线白头盔 · 蓝战衣 · 粉手脚',
      sidekick: 'star',
      hotbarY: 3,
      seatDrop: 3,
      handColor: '#f472b6',
      backMain: '#f8fafc',
      backSub: '#2563eb',
      palette: {
        P: '#f472b6', p: '#db2777', B: '#2563eb', b: '#1d4ed8',
        Y: '#facc15', S: '#fed7aa'
      },
      rows: [
        '......KKKK......',
        '.....KPPPPK.....',
        '.....KppppK.....',
        '....KKKKKKKK....',
        '...KWWWWWWWWK...',
        '..KWWWWWWWWWWK..',
        '..KWWSSSSSSWWK..',
        '..KWSSKSSKSSWK..',
        '..KWSSKSSKSSWK..',
        '..KWWSSSSSSWWK..',
        '...KWWWWWWWWK...',
        '....KKKKKKKK....',
        '...KKBBBBBBKK...',
        '..KPPBBBBBBPPK..',
        '..KppKKYYKKppK..',
        '....KBBBBBBK....',
        '....KbbKKbbK....',
        '...KPPPKKPPPK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 6
    },
    {
      key: 'kirby',
      name: '卡比 (Kirby)',
      title: '粉红星之勇者',
      trait: '圆滚粉红身躯 · 宝石蓝大眼 · 红皮鞋',
      sidekick: 'star',
      hotbarY: 6,
      seatDrop: 1,
      handColor: '#f9a8d4',
      backMain: '#f472b6',
      backSub: '#dc2626',
      palette: {
        P: '#f9a8d4', p: '#f472b6', d: '#ec4899', B: '#1d4ed8', R: '#dc2626', r: '#991b1b'
      },
      rows: [
        '....KKKKKKKK....',
        '..KKPPPPPPPPKK..',
        '.KPPPPPPPPPPPPK.',
        '.KPPPWPPPPWPPPK.',
        'KPPPPKPPPPKPPPPK',
        'KPPPPBPPPPBPPPPK',
        'KPPddPPPPPPddPPK',
        'KPPPPPPddPPPPPPK',
        'KPPPPPPPPPPPPPPK',
        '.KppppppppppppK.',
        '..KKppppppppKK..',
        '..KRRRRKKRRRRK..',
        '..KrrrrKKrrrrK..',
        '...KKKKKKKKKK...'
      ],
      topPad: 11
    },
    {
      key: 'ash',
      name: '小智 (Ash)',
      title: '真新镇训练家',
      trait: '红白联盟帽 · 蓝色无袖夹克 · 精灵球',
      sidekick: 'pokeball',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#16a34a',
      backMain: '#2563eb',
      backSub: '#ef4444',
      palette: {
        R: '#ef4444', G: '#22c55e', B: '#2563eb', b: '#1d4ed8',
        Y: '#facc15', S: '#fdba74', s: '#ea9256'
      },
      rows: [
        '....KKKKKKKK....',
        '...KRRRRRRRRK...',
        '..KRRWWGWWWRRK..',
        '..KRWWWWWWWWRK..',
        '..KKKKKKKKKKKK..',
        '.KKSSSSSSSSSSKK.',
        'KK.KSSKSSKSSK.KK',
        '...KSSSSSSSSK...',
        '...KsSSSSSSsK...',
        '....KssssssK....',
        '...KKWBBBBWKK...',
        '..KWWBBBBBBWWK..',
        '..KSSBYBBYBSSK..',
        '..KGGBBBBBBGGRK.',
        '...KKbbbbbbKK...',
        '....KBBBBBBK....',
        '....KbbKKbbK....',
        '...KRRRKKRRRK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 6
    },
    {
      key: 'chief',
      name: '士官长 (Master Chief)',
      title: '斯巴达-117',
      trait: '雷神锤橄榄绿装甲 · 琥珀金反射面罩',
      sidekick: 'bit',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#3f6212',
      backMain: '#4d7c0f',
      backSub: '#eab308',
      palette: {
        G: '#65a30d', g: '#3f6212', d: '#1a2e05', Y: '#facc15', y: '#ca8a04'
      },
      rows: [
        '....KKKKKKKK....',
        '...KGGGGGGGGK...',
        '..KGGddddddGGK..',
        '..KGGYYYYYYGGK..',
        '..KGGYYWWYYGGK..',
        '..KggyyyyyyggK..',
        '...KggddddggK...',
        '....KKKKKKKK....',
        '..KKGGGGGGGGKK..',
        '.KGGGGGGGGGGGGK.',
        '.KGGgGGGGGGgGGK.',
        '..KggGGGGGGggK..',
        '..KddGGGGGGddK..',
        '...KKddddddKK...',
        '....KGGGGGGK....',
        '....KggKKggK....',
        '...KgggKKgggK...',
        '...KdddKKdddK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 6
    },
    {
      key: 'hollow',
      name: '小骑士 (Hollow Knight)',
      title: '圣巢虚空容器',
      trait: '纯白双角面具 · 深邃黑眼 · 蛾翼披风',
      sidekick: 'soul',
      hotbarY: 2,
      seatDrop: 3,
      handColor: '#0f172a',
      backMain: '#475569',
      backSub: '#f8fafc',
      palette: {
        C: '#475569', c: '#334155', d: '#1e293b', A: '#94a3b8'
      },
      rows: [
        '..KK........KK..',
        '.KWWK......KWWK.',
        '.KWWK......KWWK.',
        '..KWWKKKKKKWWK..',
        '..KWWWWWWWWWWK..',
        '..KWWWWWWWWWWK..',
        '..KWWEWWWWEEWK..',
        '..KWWEEWWEEEWK..',
        '..KWWWWWWWWWWK..',
        '...KwwwwwwwwK.KA',
        '....KKKKKKKK..KA',
        '...KKCCCCCCKK.K.',
        '..KCCCCCCCCCCK..',
        '..KccCCCCCCccK..',
        '..Kcccdccdccck..',
        '...KKKKKKKKKK...',
        '....KEE..EEK....',
        '....KEE..EEK....',
        '....KKK..KKK....'
      ],
      topPad: 6
    },
    {
      key: 'chunli',
      name: '春丽 (Chun-Li)',
      title: '国际刑警格斗家',
      trait: '白色双包子头 · 蓝金旗袍 · 铆钉护腕',
      sidekick: 'ring',
      hotbarY: 3,
      seatDrop: 4,
      handColor: '#fdba74',
      backMain: '#2563eb',
      backSub: '#f8fafc',
      palette: {
        H: '#292524', B: '#2563eb', b: '#1d4ed8', Y: '#facc15',
        S: '#fed7aa', s: '#f4a261'
      },
      rows: [
        '.KKKK......KKKK.',
        'KWWWWKKKKKKWWWWK',
        'KWWWWKHHHHKWWWWK',
        '.KKKKHHHHHHKKKK.',
        '.KWKSSKSSKSSKWK.',
        '..KSSSSSSSSSSK..',
        '...KSSSSSSSSK...',
        '....KssssssK....',
        '...KKBBBBBBKK...',
        '..KWWBYYYYBWWK..',
        '..KSSBPPPPBSSR..',
        '..KYYBBBBBBYYK..',
        '...KKBBBBBBKK...',
        '...KBBYYYYBBK...',
        '...KBBWWWWBBK...',
        '....KSSKKSSK....',
        '...KWWWKKWWWK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 7
    },
    {
      key: 'shovel',
      name: '铲子骑士 (Shovel Knight)',
      title: '铲刃正义骑士',
      trait: '黄金牛角蓝铁盔 · T字面甲 · 正义铁铲',
      sidekick: 'ring',
      hotbarY: 2,
      seatDrop: 4,
      handColor: '#0284c7',
      backMain: '#0284c7',
      backSub: '#facc15',
      palette: {
        Y: '#fde047', y: '#ca8a04', B: '#0ea5e9', b: '#0369a1', A: '#cbd5e1'
      },
      rows: [
        '.KK..........KK.',
        'KYYK........KYYK',
        'KYYYK.KKKK.KYYYK',
        '.KYYYKBBBBKYYYK.',
        '..KYYBBBBBBYYK..',
        '...KBBEEEEBBK.KA',
        '...KBBBBEEBBK.KA',
        '...KbbbbEEbbK.K.',
        '....KKKKKKKK....',
        '..KKYYYYYYYYKK..',
        '.KBBBBBBBBBBBBK.',
        '.KBBbBBBBBBbBBK.',
        '..KbbYYYYYYbbK..',
        '...KKbbbbbbKK...',
        '....KBBBBBBK....',
        '....KbbKKbbK....',
        '...KYYYKKYYYK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 7
    },
    {
      key: 'pachero',
      name: '吃豆人 (Pac-Hero)',
      title: '街机黄金传说',
      trait: '纯金圆球身躯 · 经典豆眼 · 红手套红靴',
      sidekick: 'star',
      hotbarY: 5,
      seatDrop: 2,
      handColor: '#ef4444',
      backMain: '#facc15',
      backSub: '#ef4444',
      palette: {
        Y: '#fde047', y: '#eab308', o: '#ca8a04', R: '#ef4444', r: '#b91c1c'
      },
      rows: [
        '....KKKKKKKK....',
        '..KKYYYYYYYYKK..',
        '.KYYYYYYYYYYYYK.',
        '.KYYEKYYYYKEYYK.',
        'KYYYEEYYYYEEYYYK',
        'KYYYYYYYYYYYYYYK',
        'KYYYYKRRRRKYYYYK',
        'KYYYYYKKKKYYYYYK',
        '.KyyyyyyyyyyyyK.',
        '..KKooooooooKK..',
        '..KRRooooooRRK..',
        '...KKYYKKYYKK...',
        '...KRRRKKRRRK...',
        '...KrrrKKrrrK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 10
    },
    {
      key: 'kairo_kun',
      name: '开罗君 (Kairo-kun)',
      title: '殿堂吉祥物',
      trait: '纯金方头 · 红球天线 · 终极开发王牌',
      sidekick: 'kairo_mini',
      hotbarY: 2,
      seatDrop: 4,
      handColor: '#fde047',
      backMain: '#eab308',
      backSub: '#b45309',
      palette: {
        Y: '#facc15', L: '#fef08a', D: '#ca8a04', R: '#ef4444',
        r: '#b91c1c', B: '#92400e'
      },
      rows: [
        '......KKKK......',
        '.....KRRRRK.....',
        '......KYYK......',
        '..KKKKKKKKKKKK..',
        '.KLLLLLLLLLLLLK.',
        '.KLYYYYYYYYYYLK.',
        '.KLYYKKYYKKYYLK.',
        '.KLYYKKYYKKYYLK.',
        '.KLYYYYYYYYYYLK.',
        '.KLYYYDDDDYYYLK.',
        '.KDDDDDDDDDDDDK.',
        '..KKKKKKKKKKKK..',
        '..KRRRRRRRRRRK..',
        '..KYYRRRRRRYYKK.',
        '..KYYYYYYYYYYRK.',
        '..KYYDDDDDDYYK..',
        '...KKKKKKKKKK...',
        '....KDDKKDDK....',
        '....KBBKKBBK....',
        '...KBBBKKBBBK...',
        '...KKKKKKKKKK...'
      ],
      topPad: 5
    },
    {
      key: 'wairobot',
      name: '歪罗君 (Wairobot)',
      title: '开罗超机甲',
      trait: '苍蓝装甲 · 金色目镜 · 核心反应炉',
      sidekick: 'kairo_mini',
      hotbarY: 2,
      seatDrop: 4,
      handColor: '#38bdf8',
      backMain: '#0284c7',
      backSub: '#1e3a8a',
      palette: {
        C: '#38bdf8', B: '#0284c7', D: '#1e3a8a', Y: '#fde047',
        R: '#ef4444', W: '#e2e8f0', S: '#94a3b8'
      },
      rows: [
        '.....KKKKKK.....',
        '....KCCCCCCK....',
        '.....KBBBBK.....',
        '..KKKKKKKKKKKK..',
        '.KCCCCCCCCCCCCK.',
        '.KCBBBBBBBBBBCK.',
        '.KCBBYYYYYYBBCK.',
        '.KCBBYYYYYYBBCK.',
        '.KDDDDDDDDDDDDK.',
        '..KKKKKKKKKKKK..',
        '.KKCCCCCCCCCCKK.',
        'KCCBBBBBBBBBBCCK',
        'KCCBBBRRRRBBBCCK',
        'KDDDBBRRRRBBDDDK',
        '.KKBBBBBBBBBBKK.',
        '...KDDDDDDDDK...',
        '...KSSKKKKSSK...',
        '...KWWK..KWWK...',
        '..KWWWK..KWWWK..',
        '..KKKKK..KKKKK..'
      ],
      topPad: 6
    }
  ];

  function resolveColor(hero, ch) {
    if (!ch || ch === '.') return null;
    if (hero.palette && hero.palette[ch]) return hero.palette[ch];
    if (COMMON[ch]) return COMMON[ch];
    if (ch === 'k') return '#141018';
    if (ch === 'P') return '#2563eb';
    if (ch === 'R') return '#fed7aa';
    return '#141018';
  }

  const sheetCache = new Map();

  function getHeroSheet(heroKey) {
    if (sheetCache.has(heroKey)) return sheetCache.get(heroKey);
    const hero = HERO_ROSTER.find((h) => h.key === heroKey) || HERO_ROSTER[0];

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');

    const totalRows = hero.rows.length;
    // Standing & Walking frames ALWAYS anchor soles at py = 29 (bottom = 30), dead-center inside ground shadow (28..31)!
    const standTopPad = Math.max(1, 30 - totalRows);
    // Seated frames keep ergonomic cushion height behind the desk so shorter heroes (Kirby/Pikachu) peek nicely over monitors
    const seatTopPad = (hero.topPad ?? Math.max(1, 26 - totalRows)) + (hero.seatDrop ?? 4);

    const drawPixelGrid = (ox, oy, baseTopPad, rowStrings, offsetFn) => {
      for (let r = 0; r < rowStrings.length; r++) {
        const line = rowStrings[r];
        for (let c = 0; c < 16; c++) {
          const col = resolveColor(hero, line[c]);
          if (!col) continue;
          let dx = 0, dy = 0;
          if (offsetFn) {
            const off = offsetFn(r, c, rowStrings.length);
            if (off) { dx = off.dx || 0; dy = off.dy || 0; }
          }
          const px0 = ox + c + dx;
          const py0 = oy + baseTopPad + r + dy;
          if (px0 >= ox && px0 < ox + 16 && py0 >= oy && py0 < oy + 32) {
            ctx.fillStyle = col;
            ctx.fillRect(px0, py0, 1, 1);
          }
        }
      }
    };

    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };

    // Row 0: Down / Front — Planted foot stays at py=29 in shadow; only the stepping foot lifts 1px!
    drawPixelGrid(1 * 16, 0, standTopPad, hero.rows, null);
    [0, 2].forEach((colIdx) => {
      const ox = colIdx * 16;
      const liftLeft = colIdx === 0;
      drawPixelGrid(ox, 0, standTopPad, hero.rows, (r, c, len) => {
        if (r >= len - 3) {
          const isSteppingSide = liftLeft ? (c < 8) : (c >= 8);
          return isSteppingSide ? { dx: liftLeft ? -1 : 1, dy: -1 } : { dx: 0, dy: 0 };
        }
        return null;
      });
    });

    // Cols 3, 4: Seated Typing
    [3, 4].forEach((colIdx) => {
      const ox = colIdx * 16;
      const leftUp = colIdx === 3;
      drawPixelGrid(ox, 0, seatTopPad, hero.rows, null);
      const hCol = hero.handColor || '#fed7aa';
      const ly = leftUp ? 25 : 26;
      const ry = leftUp ? 26 : 25;
      px(ox + 3, ly, 3, 3, '#141018');
      px(ox + 4, ly + 1, 2, 2, hCol);
      px(ox + 10, ry, 3, 3, '#141018');
      px(ox + 10, ry + 1, 2, 2, hCol);
    });

    // Cols 5, 6: Reading Tome / Blueprint
    [5, 6].forEach((colIdx) => {
      const ox = colIdx * 16;
      const pageFlip = colIdx === 6;
      drawPixelGrid(ox, 0, seatTopPad, hero.rows, null);
      px(ox + 3, 21, 10, 6, '#141018');
      px(ox + 4, 22, 4, 4, pageFlip ? '#e2e8f0' : '#f8fafc');
      px(ox + 8, 22, 4, 4, pageFlip ? '#f8fafc' : '#cbd5e1');
      px(ox + 7, 22, 1, 4, '#64748b');
      px(ox + 5, 23, 2, 1, '#3b82f6');
      px(ox + 9, 24, 2, 1, '#ef4444');
    });

    // Row 1: Back / Up — Planted foot stays at py=32+29; stepping foot lifts 1px!
    [0, 1, 2].forEach((colIdx) => {
      const ox = colIdx * 16, oy = 32;
      for (let r = 0; r < totalRows; r++) {
        const line = hero.rows[r];
        for (let c = 0; c < 16; c++) {
          const ch = line[c];
          if (!ch || ch === '.') continue;
          let dy = 0;
          if (colIdx !== 1 && r >= totalRows - 3) {
            const isSteppingSide = colIdx === 0 ? (c < 8) : (c >= 8);
            if (isSteppingSide) dy = -1;
          }
          const py = oy + standTopPad + r + dy;
          if (py < oy || py >= oy + 32) continue;
          if (ch === 'K') px(ox + c, py, 1, 1, '#141018');
          else px(ox + c, py, 1, 1, r < totalRows * 0.58 ? hero.backMain : hero.backSub);
        }
      }
    });

    // Row 2: Side Profile Right — One foot always stays planted at py=64+29 in shadow while other foot strides!
    drawPixelGrid(1 * 16, 64, standTopPad, hero.rows, null);
    [0, 2].forEach((colIdx) => {
      const ox = colIdx * 16, oy = 64;
      const forwardStep = colIdx === 0;
      drawPixelGrid(ox, oy, standTopPad, hero.rows, (r, c, len) => {
        if (r >= len - 3) {
          if (forwardStep) {
            return c >= 8 ? { dx: 1, dy: -1 } : { dx: -1, dy: 0 };
          }
          return c < 8 ? { dx: -1, dy: -1 } : { dx: 1, dy: 0 };
        }
        return null;
      });
    });

    sheetCache.set(heroKey, canvas);
    return canvas;
  }

  /* ==========================================================================
     2. THREE BESPOKE INTERACTIVE PETS:
        - 金毛寻回犬 (Golden Retriever)
        - 黄白狸花猫 (Ginger-White Dragon Li / Orange-White Tabby)
        - 布偶猫 (Blue-Eyed Bicolor Ragdoll)
     ========================================================================== */
  const PET_SPECS = {
    golden_dog: {
      name: '金毛犬 · 旺财',
      quotes: ['汪汪！贴贴充电 ❤️', '叼来好运骨头 🦴', '摇尾巴给你加油 ✨', '摸头杀超开心 ♪'],
      palette: {
        K: '#141018', G: '#f59e0b', L: '#fbbf24', D: '#b45309',
        C: '#fef3c7', P: '#fb7185', W: '#ffffff'
      },
      // 20x16 side-view golden retriever facing right
      grid: [
        '...........KKKKKK...',
        '..........KLLLLLLK..',
        '.KK......KLLGGGGDLK.',
        'KLLK.....KDDGLLKWGGK',
        'KLLLK....KDDGLLGGGGK',
        '.KLLKKKKKKGGGGGGGKKK',
        '..KGGGGGGGGGGGGCCCCK',
        '..KGGGGGGGGGGGCCCCPK',
        '..KGGGGLLLLGGGGCCCCK',
        '...KGGGGGGGGGGGGKK..',
        '...KGGDGGGGGGDGGK...',
        '...KGGK..KGGK.KGK...',
        '...KCCK..KCCK.KCK...',
        '...KKKK..KKKK.KKK...'
      ]
    },
    tabby_cat: {
      name: '黄白狸花猫 · 大橘',
      quotes: ['喵呜~ 呼噜呼噜 ♪', '翻肚皮求挠下巴 ❤️', '踩奶加速写代码中 🐾', '喵！小鱼干呢 🐟'],
      palette: {
        K: '#141018', O: '#f97316', T: '#9a3412', Y: '#fdba74',
        W: '#f8fafc', E: '#15803d', P: '#fda4af'
      },
      // 18x15 ginger-white striped tabby cat ("踏雪寻梅" white chest/belly/paws + tiger stripes!)
      grid: [
        '..........KK...KK.',
        '.KK......KOTKKKTOK',
        'KOTK.....KOTTTTTOK',
        'KTOKKKKKKOOEWWEWOK',
        '.KOTOTOTOOOWWWWWPK',
        '..KOTOTOTOOWWWWWWK',
        '..KOOOOOOOOOWWWWWK',
        '...KWWWWWWWWWWWWK.',
        '...KWWK.KWWK.KWWK.',
        '...KWWK.KWWK.KWWK.',
        '...KKKK.KKKK.KKKK.'
      ]
    },
    ragdoll_cat: {
      name: '布偶猫 · 糯米',
      quotes: ['喵~ 软乎乎贴贴 💙', '蓝眼睛眨呀眨 ✨', '呼噜声治愈疲劳 ♪', '优雅伸懒腰~ 🐾'],
      palette: {
        K: '#141018', W: '#f8fafc', C: '#f1f5f9', M: '#57534e',
        S: '#78716c', B: '#38bdf8', P: '#f9a8d4'
      },
      // 18x15 fluffy front-3/4 bicolor ragdoll cat (seal ears, white inverted-V blaze, sapphire blue eyes, plumed tail!)
      grid: [
        '..KKK.............',
        '.KSSSK...KK....KK.',
        'KSSSSK..KMMKKKKMMK',
        'KSSSSK..KMMMWWMMMK',
        '.KSSSK.KMMMBWWBMMK',
        '..KSSKKKMMWWWWWWMM',
        '..KWWWWWWWWWWPWWWK',
        '..KWWWWCCCCCCCCWWK',
        '..KWWWWCCCCCCCCWWK',
        '...KWWWWWWWWWWWWK.',
        '...KWWK..KWWK.KWK.',
        '...KKKK..KKKK.KKK.'
      ]
    }
  };

  const petCanvasCache = new Map();

  function getPetSprite(petKey, frame = 0, excited = false) {
    const ck = `${petKey}|${frame % 2}|${excited ? 1 : 0}`;
    if (petCanvasCache.has(ck)) return petCanvasCache.get(ck);
    const spec = PET_SPECS[petKey];
    if (!spec) return null;

    const h = spec.grid.length + 4;
    const w = spec.grid[0].length + 2;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    spec.grid.forEach((line, r) => {
      const isLegRow = r >= spec.grid.length - 3;
      const isTailCol = (col) => col <= 4;
      for (let col = 0; col < line.length; col++) {
        const ch = line[col];
        if (!ch || ch === '.') continue;
        let dx = 1, dy = 2;
        if (isLegRow && frame % 2 === 1) {
          dx += (col % 2 === 0 ? 1 : -1);
        }
        if (excited && isTailCol(col)) {
          dy -= (frame % 2 === 0 ? 1 : 0);
        }
        ctx.fillStyle = spec.palette[ch] || '#141018';
        ctx.fillRect(col + dx, r + dy, 1, 1);
      }
    });

    petCanvasCache.set(ck, c);
    return c;
  }

  /* ==========================================================================
     3. CLASSIC UNIVERSE SUBAGENT SIDEKICKS
     ========================================================================== */
  function drawClassicSidekick(ctx, kind, engColor, bx, by, tick, idx) {
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const flap = (tick + idx) % 2 === 0;

    if (kind === 'navi') {
      // Glowing Zelda Navi Fairy with fluttering white wings
      px(bx - (flap ? 3 : 2), by - 1, 3, 2, 'rgba(224, 242, 254, 0.92)');
      px(bx + (flap ? 5 : 4), by - 1, 3, 2, 'rgba(224, 242, 254, 0.92)');
      px(bx, by, 5, 5, '#0284c7');
      px(bx + 1, by + 1, 3, 3, '#7dd3fc');
      px(bx + 2, by + 2, 1, 1, '#ffffff');
    } else if (kind === 'star') {
      // Mario Super Star with classic pixel eyes
      px(bx, by, 7, 7, '#141018');
      px(bx + 2, by, 3, 7, '#facc15');
      px(bx, by + 2, 7, 3, '#facc15');
      px(bx + 1, by + 1, 5, 5, flap ? '#fde047' : '#facc15');
      px(bx + 2, by + 2, 1, 2, '#141018');
      px(bx + 4, by + 2, 1, 2, '#141018');
    } else if (kind === 'pokeball') {
      // Crisp Red/White Pokéball
      px(bx, by, 7, 7, '#141018');
      px(bx + 1, by + 1, 5, 2, '#ef4444');
      px(bx + 1, by + 3, 5, 1, '#141018');
      px(bx + 1, by + 4, 5, 2, '#f8fafc');
      px(bx + 3, by + 3, 1, 1, flap ? '#fde047' : '#ffffff');
    } else if (kind === 'mushroom') {
      // Super Mushroom
      px(bx, by, 7, 7, '#141018');
      px(bx + 1, by + 1, 5, 3, '#ef4444');
      px(bx + 2, by + 1, 1, 2, '#ffffff');
      px(bx + 5, by + 2, 1, 1, '#ffffff');
      px(bx + 2, by + 4, 3, 2, '#fed7aa');
    } else if (kind === 'metroid') {
      // Baby Metroid translucent green dome + fangs
      px(bx, by, 7, 6, '#141018');
      px(bx + 1, by + 1, 5, 4, '#4ade80');
      px(bx + 2, by + 2, 1, 1, '#ef4444');
      px(bx + 4, by + 2, 1, 1, '#ef4444');
      px(bx + 1, by + 5, 1, 2, '#f8fafc');
      px(bx + 5, by + 5, 1, 2, '#f8fafc');
    } else if (kind === 'soul') {
      // Hollow Knight Glowing Soul Orb
      px(bx, by, 6, 6, 'rgba(248, 250, 252, 0.35)');
      px(bx + 1, by + 1, 4, 4, '#f8fafc');
      px(bx + 2, by + 2, 1, 1, '#0f172a');
      px(bx + 4, by + 2, 1, 1, '#0f172a');
    } else if (kind === 'ring' || kind === 'materia') {
      // Sonic Golden Ring / FF7 Glowing Materia
      const col = kind === 'ring' ? '#facc15' : '#34d399';
      px(bx, by, 6, 6, '#141018');
      px(bx + 1, by + 1, 4, 4, col);
      if (kind === 'ring') px(bx + 2, by + 2, 2, 2, '#141018');
      else px(bx + 2, by + 2, 1, 1, '#ffffff');
    } else if (kind === 'kairo_mini') {
      // Kairosoft Mini Golden Floppy / Kairo Helper Bot
      px(bx, by - 2, 7, 2, '#ef4444');
      px(bx, by, 7, 6, '#141018');
      px(bx + 1, by + 1, 5, 4, flap ? '#fef08a' : '#facc15');
      px(bx + 2, by + 2, 1, 1, '#141018');
      px(bx + 4, by + 2, 1, 1, '#141018');
    } else {
      // Sci-Fi Bit Drone
      px(bx, by, 7, 6, '#141018');
      px(bx + 1, by + 1, 5, 4, engColor || '#38bdf8');
      px(bx + 2, by + 2, 3, 2, '#e0f2fe');
      px(bx + 3, by - 2, 1, 2, '#facc15');
    }
  }

  /* ==========================================================================
     3B. KAIROSOFT STUDIO SUPERVISOR NPC: 森野熊 (Morino Bear)
     ========================================================================== */
  const morinoCache = new Map();

  function getMorinoBearSprite(frame = 0, alertKind = null) {
    const ck = `${frame % 2}|${alertKind || 'none'}`;
    if (morinoCache.has(ck)) return morinoCache.get(ck);

    const c = document.createElement('canvas');
    c.width = 22;
    c.height = 30;
    const ctx = c.getContext('2d');
    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(x, y, w, h);
    };

    const oy = 7;

    // Optional Kairosoft Wooden Placard held overhead when warning/waiting!
    if (alertKind) {
      px(10, 1, 2, 8, '#78350f');
      px(3, 0, 16, 8, '#141018');
      px(4, 1, 14, 6, alertKind === 'danger' ? '#ef4444' : '#fbbf24');
      px(5, 2, 12, 4, alertKind === 'danger' ? '#fee2e2' : '#fef9c3');
      // Bold pixel "!" mark on sign
      px(10, 2, 2, 2, alertKind === 'danger' ? '#b91c1c' : '#9a3412');
      px(10, 5, 2, 1, alertKind === 'danger' ? '#b91c1c' : '#9a3412');
    }

    // Bear round ears
    px(4, oy, 4, 4, '#141018');
    px(14, oy, 4, 4, '#141018');
    px(5, oy + 1, 2, 2, '#92400e');
    px(15, oy + 1, 2, 2, '#92400e');
    // Chestnut bear head
    px(4, oy + 2, 14, 10, '#141018');
    px(5, oy + 3, 12, 8, '#92400e');
    px(6, oy + 3, 10, 2, '#b45309');
    // Cream muzzle & cute nose
    px(8, oy + 7, 6, 4, '#fef3c7');
    px(10, oy + 7, 2, 2, '#141018');
    // Friendly pixel eyes + tiny glasses glint
    px(7, oy + 5, 2, 2, '#141018');
    px(13, oy + 5, 2, 2, '#141018');
    px(6, oy + 5, 1, 1, '#bae6fd');
    px(15, oy + 5, 1, 1, '#bae6fd');

    // Kairosoft Director Blue Vest + White Shirt + Red Tie
    px(5, oy + 12, 12, 7, '#141018');
    px(6, oy + 13, 10, 5, '#2563eb');
    px(9, oy + 13, 4, 5, '#f8fafc');
    px(10, oy + 14, 2, 3, '#ef4444');
    // Paws & walking feet
    px(4, oy + 13 + (alertKind ? -2 : 0), 2, 3, '#92400e');
    px(16, oy + 13, 2, 3, '#92400e');
    const stepL = (frame % 2 === 0) ? 0 : -1;
    const stepR = (frame % 2 === 0) ? -1 : 0;
    px(6, oy + 19 + stepL, 4, 3, '#141018');
    px(7, oy + 19 + stepL, 2, 2, '#78350f');
    px(12, oy + 19 + stepR, 4, 3, '#141018');
    px(13, oy + 19 + stepR, 2, 2, '#78350f');

    morinoCache.set(ck, c);
    return c;
  }

  /* ==========================================================================
     4. RETRO 16-BIT ARCADE CABINET PROP (For Lounge Game Corner & Hero Pinning)
     ========================================================================== */
  function drawArcadeCabinet(ctx, x, y, tick, hovered) {
    const px = (rx, ry, rw, rh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
    };

    // Floor drop shadow
    px(x + 1, y + 32, 22, 3, 'rgba(0,0,0,0.32)');
    // Outer cabinet silhouette
    px(x, y, 22, 33, hovered ? '#fde047' : '#141018');
    // Royal indigo-purple cabinet side panels + cyan trim
    px(x + 1, y + 1, 20, 31, '#312e81');
    px(x + 1, y + 1, 2, 31, '#4f46e5');
    px(x + 19, y + 1, 2, 31, '#4338ca');

    // Glowing Top Neon Marquee ("1UP")
    px(x + 3, y + 2, 16, 5, '#0f172a');
    px(x + 4, y + 3, 14, 3, (tick % 4 === 0) ? '#fde047' : '#f43f5e');
    px(x + 6, y + 4, 3, 1, '#ffffff');
    px(x + 11, y + 4, 4, 1, '#fef08a');

    // Angled CRT Screen Bezel
    px(x + 3, y + 8, 16, 11, '#090d16');
    px(x + 4, y + 9, 14, 9, '#0f1f2e');
    // Animated mini pixel space-invader / platformer on arcade screen!
    const shipX = x + 6 + ((tick % 4) * 2);
    px(shipX, y + 11, 4, 2, '#38bdf8');
    px(shipX + 1, y + 14, 2, 2, (tick % 2 === 0) ? '#facc15' : '#4ade80');
    px(x + 5, y + 16, 12, 1, '#22c55e');

    // Control Deck (Red Ball-Top Joystick + Arcade Buttons)
    px(x + 2, y + 19, 18, 4, '#1e293b');
    px(x + 6, y + 18, 2, 2, '#ef4444'); // joystick ball
    px(x + 12, y + 20, 2, 1, '#facc15');
    px(x + 15, y + 20, 2, 1, '#22c55e');

    // Front Coin Door with glowing red 25¢ slot!
    px(x + 3, y + 23, 16, 8, '#1e1b4b');
    px(x + 6, y + 25, 10, 5, '#0f172a');
    px(x + 8, y + 26, 2, 3, '#ef4444');
    px(x + 12, y + 26, 2, 3, '#ef4444');
  }

  /* ==========================================================================
     5. STUDIO ART GALLERY — 3 Handcrafted 160x100 16-Bit Masterpieces + Wall Thumbs!
        - [0] 《星月夜下的编译塔》 (Homage to Van Gogh's The Starry Night)
        - [1] 《神奈川冲·并发巨浪》 (Homage to Hokusai's The Great Wave off Kanagawa)
        - [2] 《日出·像素黄金海岸》 (Homage to Monet's Impression, Sunrise x 16-Bit Overlook)
     ========================================================================== */
  const GALLERY_ARTWORKS = [
    {
      id: 'painting_starry',
      no: 'NO.01',
      title: '《星月夜下的编译塔》',
      subtitle: '致敬 文森特·梵高《星月夜》 · 16-Bit 像素厚涂油彩',
      desc: '绘于凌晨两点的长程构建之夜。翻涌的群青与钴蓝星云如同多 Agent 并发调度的思维漩涡，高耸的柏树与亮着暖光的小镇尖塔守望着零 Bug 的黎明。'
    },
    {
      id: 'painting_wave',
      no: 'NO.02',
      title: '《神奈川冲·并发巨浪》',
      subtitle: '致敬 葛饰北斋《富岳三十六景》 · 16-Bit 浮世绘木版画',
      desc: '普鲁士蓝的流量巨浪张开洁白浪爪扑面而来，木舟上的特工们稳控节流阀穿浪而行，远方覆雪的富士山如磐石般静立于 429 风暴之外。'
    },
    {
      id: 'painting_sunrise',
      no: 'NO.03',
      title: '《日出·像素黄金海岸》',
      subtitle: '致敬 克劳德·莫奈《日出·印象》 · 16-Bit 黄金时代光影画',
      desc: '破晓的朱砂朝阳跃出薄雾海湾，把碎金般的光斑洒满波光粼粼的水面；悬崖上的勇者披风微扬，目送新一轮版本顺利远航。'
    }
  ];

  function drawWallPaintingThumb(ctx, artIdx, x, y, w, h, hovered) {
    const px = (rx, ry, rw, rh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(rx), Math.round(ry), Math.round(rw), Math.round(rh));
    };

    // Tiny brass gallery picture light above frame
    px(x + Math.floor(w / 2) - 4, y - 3, 8, 2, '#1e293b');
    px(x + Math.floor(w / 2) - 3, y - 2, 6, 1, '#fde047');

    // Drop shadow + carved gilded frame
    px(x + 1, y + h, w, 2, 'rgba(0,0,0,0.38)');
    px(x, y, w, h, hovered ? '#ffffff' : '#141018');
    px(x + 1, y + 1, w - 2, h - 2, hovered ? '#fde047' : '#ca8a04');
    px(x + 2, y + 2, w - 4, h - 4, '#78350f');

    const cx = x + 3, cy = y + 3, cw = w - 6, ch = h - 6;
    if (artIdx === 0) {
      // Mini Starry Night
      px(cx, cy, cw, ch, '#1d3557');
      px(cx, cy, cw, 5, '#0b132b');
      px(cx + 4, cy + 3, 6, 2, '#60a5fa');
      px(cx + 6, cy + 5, 5, 2, '#93c5fd');
      px(cx + cw - 4, cy + 2, 3, 3, '#fde047'); // moon
      px(cx + 2, cy + 4, 3, ch - 4, '#132a13');  // cypress
      px(cx + 5, cy + ch - 3, cw - 5, 3, '#0f172a');
      px(cx + 9, cy + ch - 5, 2, 4, '#334155');
      px(cx + 10, cy + ch - 2, 1, 1, '#facc15');
    } else if (artIdx === 1) {
      // Mini Great Wave
      px(cx, cy, cw, ch, '#f3e8d2');
      px(cx, cy, cw, 3, '#e6d5b8');
      // Mt Fuji on right
      px(cx + cw - 6, cy + ch - 4, 5, 4, '#1e3a5f');
      px(cx + cw - 5, cy + ch - 5, 3, 2, '#ffffff');
      // Curling blue wave on left
      px(cx, cy + 4, 9, ch - 4, '#1d4e89');
      px(cx + 2, cy + 3, 8, 3, '#ffffff');
      px(cx + 8, cy + 5, 3, 2, '#e2e8f0');
      px(cx, cy + ch - 3, cw, 3, '#0f2942');
    } else {
      // Mini Impression Sunrise (wide)
      px(cx, cy, cw, 5, '#6d4c6b');
      px(cx, cy + 4, cw, 4, '#f4a261');
      px(cx, cy + 7, cw, ch - 7, '#3d6078');
      // Rising orange sun + water reflection
      px(cx + cw - 9, cy + 3, 4, 4, '#f97316');
      px(cx + cw - 8, cy + 8, 3, 1, '#fb923c');
      px(cx + cw - 9, cy + 10, 4, 1, '#fde047');
      // Left cliff & hero silhouette
      px(cx, cy + 7, 7, ch - 7, '#1e293b');
      px(cx + 4, cy + 5, 2, 3, '#dc2626');
    }
  }

  /**
   * Render Full 160x100 Masterpiece Pixel Canvas (with subtle living shimmer via `shimmerTick`)!
   */
  function renderMasterpieceCanvas(canvas, artIdx, shimmerTick = 0) {
    if (!canvas) return;
    const W = 160, H = 100;
    if (canvas.width !== W) canvas.width = W;
    if (canvas.height !== H) canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    const px = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const h2 = (x, y) => {
      let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) ^ 0x5bf03635;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return (n ^ (n >>> 16)) >>> 0;
    };

    if (artIdx === 0) {
      // ==================== MASTERPIECE 0: THE STARRY NIGHT ====================
      // 1. Deep night sky bands
      px(0, 0, W, H, '#0d1b3e');
      px(0, 22, W, 50, '#152c5b');
      px(0, 52, W, 24, '#1e3f73');

      // 2. Van Gogh swirling directional pixel brushstrokes across the sky!
      const swirlPalette = ['#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'];
      for (let y = 2; y < 68; y += 2) {
        for (let x = 2; x < W - 4; x += 4) {
          const d1 = Math.hypot(x - 58, y - 30);
          const d2 = Math.hypot(x - 102, y - 38);
          const dm = Math.hypot(x - 134, y - 20);
          let colIdx = (h2(x, y) % 3);
          let dy = 0;
          if (d1 < 24) {
            colIdx = Math.min(5, Math.floor((24 - d1) / 4) + ((Math.round(d1) + shimmerTick) % 2));
            dy = (x < 58 ? -1 : 1);
          } else if (d2 < 18) {
            colIdx = Math.min(5, Math.floor((18 - d2) / 3.5));
            dy = (x < 102 ? 1 : -1);
          } else if (dm < 19) {
            continue;
          }
          // S-curve central wind stream connecting the two spirals!
          const streamY = 32 + Math.sin((x - 20) * 0.065) * 10;
          if (Math.abs(y - streamY) < 6 && x > 24 && x < 118) {
            colIdx = Math.abs(y - streamY) < 2.5 ? 5 : 4;
          }
          px(x, y + dy, 3, 1, swirlPalette[colIdx]);
        }
      }

      // 3. Radiant Golden Crescent Moon (top-right, x=134, y=20)
      px(122, 8, 24, 24, 'rgba(250, 204, 21, 0.16)');
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2 + shimmerTick * 0.08;
        px(134 + Math.cos(ang) * 12, 20 + Math.sin(ang) * 12, 2, 1, '#fde047');
        px(134 + Math.cos(ang) * 9,  20 + Math.sin(ang) * 9,  2, 1, '#fef08a');
      }
      px(129, 14, 11, 12, '#facc15');
      px(130, 15, 9, 10, '#fef08a');
      px(128, 15, 6, 8, '#152c5b'); // crescent carve

      // 4. Luminous Haloed Stars
      const stars = [[18, 12], [42, 10], [84, 13], [110, 16], [74, 49], [146, 46], [48, 52]];
      stars.forEach(([sx, sy], idx) => {
        const pulse = (shimmerTick + idx) % 3 === 0;
        px(sx - 3, sy - 3, 7, 7, 'rgba(253, 224, 71, 0.22)');
        px(sx - 2, sy, 5, 1, '#fde047');
        px(sx, sy - 2, 1, 5, '#fde047');
        px(sx - (pulse ? 1 : 0), sy - (pulse ? 1 : 0), pulse ? 3 : 2, pulse ? 3 : 2, '#ffffff');
      });

      // 5. Rolling Ultramarine Mountains & Pale Mist Ridge
      for (let x = 0; x < W; x++) {
        const mH = Math.round(64 + Math.sin(x * 0.045) * 6 + Math.cos(x * 0.09) * 3);
        px(x, mH, 1, H - mH, '#102542');
        px(x, mH, 1, 2, '#60a5fa');
        const mH2 = Math.round(73 + Math.cos(x * 0.05) * 4);
        px(x, mH2, 1, H - mH2, '#0b192c');
      }

      // 6. Quiet Pixel Village + Glowing Server/Church Spire
      px(0, 80, W, 20, '#091322');
      // Tall iconic spire at x = 92
      px(91, 48, 3, 34, '#1e293b');
      px(92, 42, 1, 6, '#334155');
      px(88, 68, 10, 15, '#1e293b');
      px(87, 67, 12, 3, '#334155');
      px(92, 72, 2, 3, '#fde047');
      // Cottages with warm amber windows
      const houses = [[60, 77, 11, 8], [73, 79, 10, 7], [102, 76, 12, 9], [117, 79, 11, 8], [132, 77, 13, 9]];
      houses.forEach(([hx, hy, hw, hh], i) => {
        px(hx, hy, hw, hh, '#17253b');
        px(hx - 1, hy - 2, hw + 2, 3, i % 2 === 0 ? '#334155' : '#1e3a5f');
        px(hx + 2, hy + 3, 2, 2, '#facc15');
        if (hw >= 11) px(hx + 7, hy + 3, 2, 2, (shimmerTick + i) % 5 === 0 ? '#fb923c' : '#fde047');
      });

      // 7. Iconic Foreground Swirling Dark Cypress Tree on Left (x = 14..38)
      for (let y = 14; y < H; y++) {
        const t = (y - 14) / (H - 14);
        const halfW = Math.max(1, Math.round(t * 12 + Math.sin(y * 0.28) * 1.6));
        const cx = Math.round(25 + Math.sin(y * 0.14) * 2.2);
        px(cx - halfW, y, halfW * 2, 1, '#0c1f17');
        if (y % 3 === 0) {
          px(cx - Math.max(0, halfW - 2), y, Math.max(1, halfW - 1), 1, '#1b3b2b');
        }
        if (y > 32 && y % 4 === 0) {
          px(cx + 1, y, Math.max(1, halfW - 3), 1, '#2d4a2b');
        }
      }
    } else if (artIdx === 1) {
      // ==================== MASTERPIECE 1: THE GREAT WAVE OFF KANAGAWA ====================
      // 1. Aged Ukiyo-e Washi Parchment Sky
      px(0, 0, W, 24, '#dfd0b8');
      px(0, 24, W, 32, '#ece0cb');
      px(0, 56, W, 44, '#f5ebd9');
      for (let y = 4; y < 65; y += 6) {
        for (let x = (y % 12); x < W; x += 14) px(x, y, 5, 1, 'rgba(180, 158, 128, 0.25)');
      }

      // Traditional Woodblock Title Cartouche & Red Artist Hanko Stamp (top-left)
      px(10, 8, 9, 28, '#1e293b');
      px(11, 9, 7, 26, '#f8f0df');
      for (let cy = 12; cy <= 30; cy += 4) px(13, cy, 3, 2, '#1e293b');
      px(22, 26, 6, 7, '#dc2626');
      px(23, 28, 4, 1, '#fef2f2');
      px(23, 30, 4, 1, '#fef2f2');

      // 2. Distant Snow-Capped Mount Fuji (x = 92..142, peak at x=116, y=52)
      for (let y = 52; y <= 82; y++) {
        const t = (y - 52) / 30;
        const spread = Math.round(3 + Math.pow(t, 1.45) * 26);
        const fx0 = 116 - spread;
        const fw = spread * 2;
        const isSnow = y < 61 || (y < 65 && ((fx0 + y) % 3 === 0));
        px(fx0, y, fw, 1, isSnow ? '#ffffff' : '#1e3a5f');
        if (!isSnow && y > 62) {
          px(fx0 + 3, y, Math.max(2, Math.floor(fw * 0.45)), 1, '#2b4c7e');
        }
      }
      // Snow cap jagged ridges
      px(112, 60, 2, 4, '#ffffff');
      px(116, 60, 2, 5, '#e2e8f0');
      px(120, 60, 2, 3, '#ffffff');

      // 3. Deep Trough Sea & Two Golden Oshiokuri-Bune Wooden Boats
      for (let x = 0; x < W; x++) {
        const seaY = Math.round(76 + Math.sin((x - 30) * 0.045) * 9);
        px(x, seaY, 1, H - seaY, '#0f2942');
        px(x, seaY, 1, 3, '#2b6cb0');
        if (x % 5 === 0) px(x, seaY + 5, 3, 1, '#63b3ed');
      }
      // Wooden Longboat riding the trough!
      px(68, 76, 30, 4, '#d97706');
      px(64, 74, 8, 3, '#f59e0b');
      px(94, 75, 7, 2, '#f59e0b');
      for (let r = 0; r < 5; r++) px(72 + r * 4, 73, 2, 3, '#fef3c7'); // tiny rowers

      // 4. The Towering Great Wave Body (Sweeping up on Left x=0..98, cresting at y=16..34)
      for (let x = 0; x < 96; x++) {
        const outerTop = x < 54
          ? Math.round(52 - Math.sin((x / 54) * (Math.PI / 2)) * 34)
          : Math.round(18 + Math.pow((x - 54) / 42, 1.7) * 26);
        const underArch = x < 48
          ? H
          : Math.round(32 + Math.pow((96 - x) / 48, 1.6) * 48);

        const yEnd = Math.min(H, underArch);
        if (yEnd > outerTop) {
          px(x, outerTop, 1, yEnd - outerTop, '#163a5f');
          // Prussian blue & indigo stripe striations inside wave!
          for (let wy = outerTop + 3; wy < yEnd - 2; wy += 5) {
            px(x, wy, 1, 2, (wy + x) % 2 === 0 ? '#2b6cb0' : '#0b1f38');
          }
          if (x < 68) px(x, outerTop + 2, 1, 3, '#63b3ed');
        }
      }

      // 5. Iconic White Seafoam Claws & Flying Spray Droplets!
      const foamClusters = [
        [42, 16, 16, 6], [56, 14, 18, 7], [70, 17, 16, 7], [82, 23, 14, 6], [30, 22, 14, 5], [18, 30, 14, 5],
        // Foreground smaller wave crest
        [22, 66, 22, 6], [38, 63, 18, 6]
      ];
      foamClusters.forEach(([fx, fy, fw, fh]) => {
        px(fx, fy, fw, fh, '#f8fafc');
        px(fx + 2, fy + fh - 2, fw - 3, 2, '#cbd5e1');
        // Hooked pixel wave claws reaching right!
        px(fx + fw, fy + 1, 4, 2, '#ffffff');
        px(fx + fw + 2, fy + 3, 2, 3, '#f1f5f9');
        px(fx + fw - 3, fy + fh, 3, 2, '#ffffff');
      });

      // Shimmering flying sea spray dots toward Mt. Fuji
      const sprays = [[98, 20], [103, 24], [95, 29], [107, 19], [89, 14], [101, 33], [62, 58]];
      sprays.forEach(([sx, sy], i) => {
        const dx = ((shimmerTick + i) % 3 === 0) ? 1 : 0;
        px(sx + dx, sy, 2, 2, '#ffffff');
      });
    } else {
      // ==================== MASTERPIECE 2: IMPRESSION, SUNRISE OVER RETRO KINGDOM ====================
      // 1. Dawn Sky Gradient Bands
      const skyBands = [
        [0, 12, '#352f52'], [12, 10, '#534168'], [22, 10, '#855375'],
        [32, 10, '#bd6b73'], [42, 8, '#e28e6b'], [50, 6, '#f6bd60']
      ];
      skyBands.forEach(([sy, sh, col], idx) => {
        px(0, sy, W, sh, col);
        if (idx > 0) {
          const prevCol = skyBands[idx - 1][2];
          for (let x = (idx % 2) * 2; x < W; x += 4) px(x, sy, 2, 1, prevCol);
        }
      });

      // 2. Misty Distant Horizon Castle & Twin Peaks (y = 38..55)
      for (let x = 35; x < 145; x++) {
        const mh = Math.round(50 - Math.max(0, Math.sin((x - 40) * 0.07) * 9) - Math.max(0, Math.sin((x - 95) * 0.09) * 6));
        px(x, mh, 1, 55 - mh, '#4a4e69');
      }
      // Distant Hyrule-inspired castle spires in morning mist (x = 64..76)
      px(65, 37, 8, 14, '#3d405b');
      px(66, 33, 2, 4, '#3d405b');
      px(70, 31, 2, 6, '#3d405b');

      // 3. Blazing Vermilion Rising Sun (x = 112, y = 32, r = 9)
      px(100, 20, 24, 24, 'rgba(251, 146, 60, 0.22)');
      for (let dy = -8; dy <= 8; dy++) {
        const rw = Math.round(Math.sqrt(64 - dy * dy));
        px(112 - rw, 32 + dy, rw * 2, 1, dy < -2 ? '#fde047' : (dy < 3 ? '#fb923c' : '#ef4444'));
      }

      // 4. Tranquil Harbor Water + Shimmering Monet Broken Sun Reflections (y = 55..100)
      px(0, 55, W, 45, '#335c67');
      px(0, 68, W, 32, '#284b57');
      px(0, 82, W, 18, '#1d3842');
      for (let y = 56; y < 98; y += 2) {
        // Horizontal water strokes
        for (let x = (y * 7) % 13; x < W; x += 17) {
          px(x, y, 7, 1, y < 72 ? '#4f7cac' : '#3a6073');
        }
        // Dancing golden-vermilion sun reflection column around x = 112!
        const spread = 4 + Math.floor((y - 55) * 0.22);
        const shift = Math.round(Math.sin(y * 0.5 + shimmerTick * 0.7) * 2.5);
        const rw = Math.max(3, spread - ((y % 4) * 2));
        px(112 - Math.floor(rw / 2) + shift, y, rw, 1, (y % 4 === 0) ? '#fde047' : '#f97316');
      }

      // Small lone rowing boat silhouette gliding across misty water
      px(62, 67, 13, 2, '#141e28');
      px(66, 64, 2, 3, '#141e28');
      px(64, 70, 9, 1, 'rgba(20, 30, 40, 0.45)');

      // 5. Foreground Mossy Cliff Overlook + Lone Hero with Fluttering Red Cloak (Left x = 0..46)
      for (let y = 58; y < H; y++) {
        const cw = Math.round(44 - (y - 58) * 0.25 + Math.sin(y * 0.3) * 2);
        px(0, y, cw, 1, '#1b263b');
        if (y < 64) px(0, y, cw - 2, 1, '#2d6a4f'); // lush emerald cliff grass
        if (y === 58) px(0, y, cw - 3, 2, '#52b788');
      }
      // Hero standing on cliff edge (x = 30, y = 45..58)
      const capeFlutter = (shimmerTick % 2 === 0) ? 1 : 0;
      px(31, 45, 4, 4, '#fde047'); // golden hair / pointed cap
      px(31, 49, 4, 6, '#16a34a'); // tunic
      px(26 - capeFlutter, 49, 6 + capeFlutter, 5, '#dc2626'); // fluttering crimson cape!
      px(31, 55, 2, 3, '#0f172a');
      px(34, 55, 2, 3, '#0f172a');
      // Upright sword planted beside hero on the cliff!
      px(38, 48, 1, 10, '#cbd5e1');
      px(36, 50, 5, 1, '#facc15');
    }
  }

  window.ORCA_CLASSIC_HEROES = {
    roster: HERO_ROSTER,
    getSheet: getHeroSheet,
    pets: PET_SPECS,
    getPetSprite,
    getMorinoBearSprite,
    drawSidekick: drawClassicSidekick,
    drawArcade: drawArcadeCabinet,
    artworks: GALLERY_ARTWORKS,
    drawWallPaintingThumb,
    renderMasterpieceCanvas
  };
})();
