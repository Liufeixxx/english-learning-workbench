/* ============================================================
   lessons.js · 《新概念英语》第一册 / 第二册 课号体系与双语课文
   ------------------------------------------------------------
   说明（重要）：
   1) 课号、课文标题、册别体系按教材通行体系建立（事实性索引）。
   2) 课文正文与译文为「按本课主题编写的教学示例对话」，
      不是教材原文，也不复制官方参考译文。这样既避免版权风险，
      又保证 240 课全部预置、点开即读、可搜索、可跟读。
   3) 第一册偶数课为句型操练课，正文由相邻奇数课的句型自动生成。
   4) 数据为纯 JS 全局对象，不依赖构建工具。
   ============================================================ */
(function () {
  'use strict';

  /* 第一册 72 个教学单元（奇数课）。格式：
     课号|英文标题|中文标题|场景|本课核心词|句型标签 */
  var N1_RAW = [
    '1|Excuse me!|对不起！|object|handbag|isthis',
    '3|Sorry, sir.|对不起，先生。|object|umbrella|isthis',
    '5|Nice to meet you.|很高兴见到你。|greet|student|thisis',
    '7|Are you a teacher?|你是教师吗？|people|teacher|areyou',
    '9|How are you today?|你今天好吗？|greet|today|howare',
    '11|Is this your shirt?|这是你的衬衫吗？|object|shirt|isthis',
    '13|A new dress|一件新连衣裙|shopping|dress|whatcolour',
    '15|Your passports, please.|请出示你们的护照。|travel|passport|plural',
    '17|How do you do?|你好！|greet|employee|thisis',
    '19|Tired and thirsty|又累又渴|health|tired|arethey',
    '21|Which book?|哪一本书？|object|book|whichone',
    '23|Which glasses?|哪几只杯子？|object|glass|whichones',
    '25|Mrs. Smith\'s kitchen|史密斯太太的厨房|home|kitchen|thereis',
    '27|Mrs. Smith\'s living room|史密斯太太的客厅|home|armchair|thereare',
    '29|Come in, Amy.|进来，艾米。|home|bedroom|imperative',
    '31|Where\'s Sally?|萨莉在哪里？|home|garden|whereis',
    '33|A fine day|晴天|weather|sun|presentcontinuous',
    '35|Our village|我们的村庄|place|village|thereis',
    '37|Making a bookcase|做书架|work|bookcase|goingto',
    '39|Don\'t drop it!|别摔了！|home|vase|imperative',
    '41|Penny\'s bag|彭妮的提包|shopping|bag|countable',
    '43|Hurry up!|快点！|work|kettle|imperative',
    '45|The boss\'s letter|老板的信|work|letter|can',
    '47|A cup of coffee|一杯咖啡|food|coffee|doyoulike',
    '49|At the butcher\'s|在肉店|shopping|butcher|doyouwant',
    '51|A pleasant climate|宜人的气候|weather|climate|comesfrom',
    '53|An interesting climate|有趣的气候|weather|season|comparison',
    '55|The Sawyer family|索耶一家人|family|family|simplepresent',
    '57|An unusual day|不平常的一天|family|o\'clock|simplepresent',
    '59|Is that all?|就这些吗？|shopping|envelope|doyouwant',
    '61|A bad cold|重感冒|health|cold|havehas',
    '63|Thank you, doctor.|谢谢你，医生。|health|doctor|must',
    '65|Not a baby|不是小孩子|family|key|can',
    '67|The weekend|周末|family|weekend|pastbe',
    '69|The car race|汽车比赛|story|race|pastbe',
    '71|He\'s awful!|他真讨厌！|people|awful|simplepast',
    '73|The way to King Street|到国王街的走法|place|street|pastask',
    '75|Uncomfortable shoes|不舒适的鞋|shopping|shoes|simplepast',
    '77|Terrible toothache|要命的牙痛|health|toothache|pastwant',
    '79|Carol\'s shopping list|卡罗尔的购物单|shopping|list|need',
    '81|Roast beef and potatoes|烤牛肉和土豆|food|roast|havegot',
    '83|Going on holiday|度假|travel|holiday|presentperfect',
    '85|Paris in the spring|巴黎之春|travel|spring|presentperfect',
    '87|A car crash|车祸|story|crash|pasttense',
    '89|For sale|待售|home|sale|howlong',
    '91|Poor Ian!|可怜的伊恩！|people|neighbour|will',
    '93|Our new neighbour|我们的新邻居|people|pilot|will',
    '95|Tickets, please.|请出示车票。|travel|ticket|pastsimple',
    '97|A small blue case|一只蓝色的小箱子|object|case|whose',
    '99|Ow!|哎哟！|health|slip|hurt',
    '101|A card from Jimmy|吉米的明信片|travel|card|says',
    '103|The French test|法语考试|work|test|tooenough',
    '105|Full of mistakes|错误百出|work|mistake|comparative',
    '107|It\'s too small.|太小了。|shopping|size|tooenough',
    '109|A good idea|一个好主意|food|idea|comparative',
    '111|The most expensive model|最昂贵的型号|shopping|model|superlative',
    '113|Small change|零钱|shopping|change|havegot',
    '115|Knock, knock!|敲敲门！|home|knock|indefinite',
    '117|Tommy\'s breakfast|汤米的早餐|food|breakfast|pastcontinuous',
    '119|A true story|一个真实的故事|story|story|pastcontinuous',
    '121|The man in a hat|戴帽子的那人|story|hat|relative',
    '123|A trip to Australia|澳大利亚之行|travel|trip|relative',
    '125|Tea for two|两人喝茶|home|tea|must',
    '127|A famous actress|著名的女演员|people|actress|mustbe',
    '129|Seventy miles an hour|时速七十英里|story|speed|musthave',
    '131|Don\'t be so sure!|别那么肯定！|travel|sure|may',
    '133|Sensational news!|爆炸性新闻！|work|news|reported',
    '135|The latest report|最新消息|work|report|reported',
    '137|A pleasant dream|一个美梦|story|dream|conditional',
    '139|Is that you, John?|是你吗，约翰？|greet|phone|relative',
    '141|Sally\'s first train ride|萨莉第一次乘火车|travel|train|past',
    '143|A walk through the woods|林中散步|place|woods|passive'
  ];

  /* 第二册 96 课（每课一个独立故事/课文） */
  var N2_RAW = [
    '1|A private conversation|私人谈话|story|conversation|pastsimple',
    '2|Breakfast or lunch?|早餐还是午餐？|food|breakfast|presentperfect',
    '3|Please send me a card|请给我寄一张明信片|travel|card|pastsimple',
    '4|An exciting trip|激动人心的旅行|travel|trip|presentperfect',
    '5|No wrong numbers|无错号之虞|story|message|pastsimple',
    '6|Percy Buttons|珀西·巴顿斯|people|beggar|articles',
    '7|Too late|为时太晚|story|detective|pastcontinuous',
    '8|The best and the worst|最好的和最差的|place|competition|superlative',
    '9|A cold welcome|冷遇|story|crowd|pastsimple',
    '10|Not for jazz|不适于演奏爵士乐|food|clavichord|passive',
    '11|One good turn deserves another|礼尚往来|story|lawyer|pastsimple',
    '12|Goodbye and good luck|再见，一路顺风|travel|captain|will',
    '13|The Greenwood Boys|绿林少年|people|group|will',
    '14|Do you speak English?|你会讲英语吗？|travel|lift|pastperfect',
    '15|Good news|佳音|work|secretary|reported',
    '16|A polite request|彬彬有礼的要求|story|request|conditional',
    '17|Always young|青春常驻|people|actress|mustbe',
    '18|He often does this!|他经常干这种事！|story|pub|havegot',
    '19|Sold out|票已售完|story|ticket|may',
    '20|One man in a boat|独坐孤舟|story|fisherman|gerund',
    '21|Mad or not?|是否疯了？|place|airport|passive',
    '22|A glass envelope|玻璃信封|story|envelope|preposition',
    '23|A new house|新居|home|house|pastperfect',
    '24|It could be worse|不幸中之万幸|story|manager|modal',
    '25|Do the English speak English?|英国人讲的是英语吗？|travel|railway|reported',
    '26|The best art critics|最佳美术评论家|story|critic|present',
    '27|A wet night|雨夜|story|camp|pastsimple',
    '28|No parking|禁止停车|story|sign|presentperfect',
    '29|Taxi!|出租汽车！|travel|taxi|pastsimple',
    '30|Football or polo?|足球还是水球？|story|polo|pastcontinuous',
    '31|Success story|成功者的故事|work|success|pastcontinuous',
    '32|Shopping made easy|购物变得很方便|shopping|shop|comparative',
    '33|Out of the darkness|冲出黑暗|story|coast|pastsimple',
    '34|Quick work|破案"神速"|story|station|pastsimple',
    '35|Stop thief!|捉贼！|story|thief|pastsimple',
    '36|Across the Channel|横渡英吉利海峡|travel|channel|will',
    '37|The Olympic Games|奥林匹克运动会|story|stadium|futureperfect',
    '38|Everything except the weather|唯独没有考虑到天气|weather|weather|pastperfect',
    '39|Am I all right?|我是否痊愈？|health|operation|reported',
    '40|Food and talk|进餐与交谈|food|dinner|conditional',
    '41|Do you call that a hat?|你把那个叫帽子吗？|shopping|hat|relative',
    '42|Not very musical|并非很懂音乐|story|snake|gerund',
    '43|Over the South Pole|飞越南极|travel|pole|pastsimple',
    '44|Through the forest|穿越森林|story|forest|pastcontinuous',
    '45|A clear conscience|问心无愧|story|conscience|pastperfect',
    '46|Expensive and uncomfortable|既昂贵又受罪|travel|flight|passive',
    '47|A thirsty ghost|嗜酒的鬼魂|story|ghost|presentperfect',
    '48|Did you want to tell me something?|你想对我说什么吗？|health|dentist|gerund',
    '49|The end of a dream|美梦告终|home|mattress|pastsimple',
    '50|Taken for a ride|乘车兜风|travel|ride|reported',
    '51|Reward for virtue|对美德的奖赏|food|diet|pastperfect',
    '52|A pretty carpet|漂亮的地毯|home|carpet|presentperfect',
    '53|Hot snake|触电的蛇|story|snake|pastcontinuous',
    '54|Sticky fingers|粘糊的手指|food|pie|pastcontinuous',
    '55|Not a gold mine|并非金矿|story|mine|usedto',
    '56|Faster than sound!|比声音还快！|story|race|comparative',
    '57|Can I help you, madam?|您要买什么，夫人？|shopping|madam|pastsimple',
    '58|A blessing in disguise?|是因祸得福吗？|story|vicar|passive',
    '59|In or out?|进来还是出去？|home|gate|gerund',
    '60|The future|卜算未来|people|fortune|will',
    '61|Trouble with the Hubble|哈勃望远镜的困境|work|telescope|will',
    '62|After the fire|大火之后|place|fire|pastperfect',
    '63|She was not amused|她并不觉得好笑|people|speech|reported',
    '64|The Channel Tunnel|英吉利海峡隧道|travel|tunnel|conditional',
    '65|Jumbo versus the police|小象对警察|story|circus|should',
    '66|Sweet as honey!|像蜜一样甜！|travel|hive|passive',
    '67|Volcanoes|火山|place|volcano|presentperfect',
    '68|Persistent|纠缠不休|story|persistent|gerund',
    '69|But not murder!|并非谋杀！|story|driving|gerund',
    '70|Red for danger|危险的红色|story|bull|pastcontinuous',
    '71|A famous clock|著名的大钟|place|clock|passive',
    '72|A car called Bluebird|"蓝鸟"汽车|story|record|pastperfect',
    '73|The record-holder|纪录保持者|story|record|pastperfect',
    '74|Out of the limelight|舞台之外|people|limelight|reported',
    '75|SOS|呼救信号|story|signal|pastsimple',
    '76|April Fools\' Day|愚人节|story|fool|presentperfect',
    '77|A successful operation|一例成功的手术|health|operation|pastperfect',
    '78|The last one?|最后一支吗？|health|cigarette|usedto',
    '79|By air|乘飞机|travel|flight|usedto',
    '80|The Crystal Palace|水晶宫|place|palace|passive',
    '81|Escape|脱逃|story|prisoner|pastcontinuous',
    '82|Monster or fish?|是妖还是鱼？|story|monster|passive',
    '83|After the elections|大选之后|work|election|reported',
    '84|On strike|罢工|work|strike|will',
    '85|Never too old to learn|活到老学到老|work|pupil|presentperfect',
    '86|Out of control|失控|story|speedboat|pastcontinuous',
    '87|A perfect alibi|极好的不在犯罪现场的证据|story|alibi|pastperfect',
    '88|Trapped in a mine|困在矿井里|story|mine|conditional',
    '89|A slip of the tongue|口误|work|slip|reported',
    '90|What\'s for supper?|晚餐吃什么？|food|supper|passive',
    '91|Three men in a basket|三人同篮|story|balloon|pastcontinuous',
    '92|Asking for trouble|自找麻烦|story|ladder|gerund',
    '93|A noble gift|崇高的礼物|place|statue|passive',
    '94|Future champions|未来的冠军|people|champion|will',
    '95|A fantasy|纯属虚构|story|ambassador|reported',
    '96|The dead return|亡灵返乡|story|festival|present'
  ];

  /* 场景对话模板：每套 4 句，逐句中英对照，{k} 用本课核心词替换。
     句子均按初级语法编写，便于初学者跟读与理解。 */
  var SCENES = {
    object: [
      { en: ['Excuse me, is this your {k}?', 'No, it isn\'t. My {k} is over there.', 'Oh, I see. Thank you very much.', 'You are welcome. Have a nice day.'],
        cn: ['打扰一下，这是您的 {k} 吗？', '不，不是。我的 {k} 在那边。', '哦，我明白了。非常感谢。', '不客气，祝你今天愉快。'] },
      { en: ['Look at this {k}. Is it new?', 'Yes, it is. I bought it yesterday.', 'It is very nice. Whose is it?', 'It is mine. Please have a look.'],
        cn: ['看这个 {k}，是新的吗？', '是的。我昨天买的。', '真好看。它是谁的？', '是我的，请看一看。'] }
    ],
    greet: [
      { en: ['Good morning. How are you today?', 'I am very well, thank you. And you?', 'I am fine, too. This is my friend.', 'Nice to meet you. Please come in.'],
        cn: ['早上好。你今天好吗？', '我很好，谢谢。你呢？', '我也很好。这位是我的朋友。', '很高兴认识你。请进。'] },
      { en: ['Hello! My name is Ann. What is your name?', 'My name is Tom. I am a new {k} here.', 'Welcome! Where do you come from?', 'I come from London. Glad to meet you.'],
        cn: ['你好！我叫安。你叫什么名字？', '我叫汤姆，我是这儿新来的 {k}。', '欢迎！你从哪里来？', '我从伦敦来。很高兴认识你。'] }
    ],
    people: [
      { en: ['Who is that man over there?', 'He is our new {k}. He is very kind.', 'What is his job? Does he work here?', 'Yes, he does. He started last week.'],
        cn: ['那边那位男士是谁？', '他是我们的新 {k}，人很好。', '他做什么工作？在这儿上班吗？', '是的，他上周开始的。'] },
      { en: ['Do you know the {k} in the blue coat?', 'Yes, I do. She lives near my house.', 'Is she English or French?', 'She is English, but she speaks French well.'],
        cn: ['你认识那件蓝外套的 {k} 吗？', '认识，她住在我家附近。', '她是英国人还是法国人？', '她是英国人，但法语说得很好。'] }
    ],
    family: [
      { en: ['This is a photo of my {k}.', 'Who are the two people on the left?', 'They are my parents. They live in the north.', 'What a happy family you have!'],
        cn: ['这是一张我 {k} 的照片。', '左边那两位是谁？', '是我的父母，他们住在北方。', '你的家庭真幸福！'] },
      { en: ['What does your {k} do at the weekend?', 'We usually stay at home and read.', 'Do you go out in the afternoon?', 'Sometimes. We walk in the park after lunch.'],
        cn: ['你们 {k} 周末做什么？', '我们通常待在家里看书。', '下午会出门吗？', '有时候会，午饭后去公园散步。'] }
    ],
    home: [
      { en: ['Come in, please. This is the {k}.', 'It is very clean and bright.', 'There is a small table near the window.', 'Yes, and there are two chairs beside it.'],
        cn: ['请进，这是 {k}。', '又干净又明亮。', '窗边有一张小桌子。', '是的，旁边还有两把椅子。'] },
      { en: ['Where is the {k}? I cannot find it.', 'It is upstairs, next to the bedroom.', 'Is there anything in it?', 'Yes, there are some books and an old box.'],
        cn: ['{k} 在哪里？我找不到。', '在楼上，卧室旁边。', '里面有东西吗？', '有，有一些书和一个旧盒子。'] }
    ],
    weather: [
      { en: ['What is the {k} like today?', 'It is fine and warm. The sun is shining.', 'Does it often rain here in spring?', 'Not very often. The best season is autumn.'],
        cn: ['今天 {k} 怎么样？', '晴朗温暖，阳光很好。', '这里春天常下雨吗？', '不太常。最好的季节是秋天。'] },
      { en: ['It is a lovely day. Look at the {k}.', 'Yes, the sky is quite blue.', 'Is it colder than yesterday?', 'A little, but it is still pleasant.'],
        cn: ['天气真好，看那 {k}。', '是啊，天空很蓝。', '比昨天冷吗？', '冷一点，但还是很舒服。'] }
    ],
    shopping: [
      { en: ['Can I help you? What would you like?', 'I would like to see the {k}, please.', 'Here you are. This one is very popular.', 'How much is it? I will take this one.'],
        cn: ['需要帮忙吗？您想要什么？', '我想看看 {k}。', '给您，这一款很受欢迎。', '多少钱？我就要这个。'] },
      { en: ['Excuse me, do you sell {k} here?', 'Yes, we do. They are on the second shelf.', 'Have you got a cheaper one?', 'I am afraid not, but this one is very good.'],
        cn: ['请问这里卖 {k} 吗？', '有的，在第二个架子上。', '有便宜一点的吗？', '恐怕没有，不过这个很好。'] }
    ],
    food: [
      { en: ['Would you like a cup of {k}?', 'Yes, please. That would be lovely.', 'Do you take sugar or milk?', 'Just a little milk, thank you.'],
        cn: ['要来一杯 {k} 吗？', '好的，太好了。', '加糖还是加奶？', '加一点奶就好，谢谢。'] },
      { en: ['What are we having for {k}?', 'We are having roast beef and potatoes.', 'It smells wonderful. Is it ready?', 'Almost. Please sit down at the table.'],
        cn: ['{k} 吃什么？', '吃烤牛肉和土豆。', '闻起来真香，好了吗？', '快了，请坐到桌边。'] }
    ],
    travel: [
      { en: ['Excuse me, how can I get to the {k}?', 'Go straight on, then turn left.', 'Is it far from here?', 'No, it takes about ten minutes on foot.'],
        cn: ['请问去 {k} 怎么走？', '一直往前走，然后左转。', '离这儿远吗？', '不远，走路大约十分钟。'] },
      { en: ['Tickets, please. Where are you going?', 'I am going to London by {k}.', 'Have you got your ticket with you?', 'Yes, here it is. Thank you very much.'],
        cn: ['请出示车票。您去哪里？', '我乘 {k} 去伦敦。', '带车票了吗？', '带了，给您。非常感谢。'] }
    ],
    work: [
      { en: ['Good morning. Is the {k} ready?', 'Not yet. I am still working on it.', 'When will you finish it?', 'Before lunch, I promise.'],
        cn: ['早上好，{k} 准备好了吗？', '还没有，我还在做。', '什么时候能完成？', '午饭前，我保证。'] },
      { en: ['Could you please send me the {k}?', 'Of course. I will do it right away.', 'Thank you. There is no hurry.', 'I will put it on your desk this afternoon.'],
        cn: ['能把 {k} 发给我吗？', '当然，我马上办。', '谢谢，不急。', '今天下午我放到您桌上。'] }
    ],
    health: [
      { en: ['Good morning. What is the matter?', 'I have got a bad {k}, doctor.', 'How long have you felt like this?', 'Since yesterday evening. It is rather painful.'],
        cn: ['早上好，哪里不舒服？', '医生，我 {k} 得很厉害。', '这样多久了？', '从昨天晚上开始，挺疼的。'] },
      { en: ['You look tired. Are you all right?', 'I am fine, just a little {k}.', 'You should take a good rest today.', 'You are right. Thank you for your advice.'],
        cn: ['你看起来很累，还好吗？', '我没事，只是有点 {k}。', '今天应该好好休息。', '说得对，谢谢你的建议。'] }
    ],
    story: [
      { en: ['It happened on a cold morning last winter.', 'A man was walking near the old {k}.', 'Suddenly he heard a loud noise behind him.', 'He turned round, but there was nobody there.'],
        cn: ['事情发生在去年冬天一个寒冷的早晨。', '一个人正走在旧 {k} 附近。', '突然他听见身后一声巨响。', '他转过身，却一个人也没有。'] },
      { en: ['This is a true story about a {k}.', 'Nobody believed it at first.', 'Later, several people saw the same thing.', 'In the end, everyone agreed it was real.'],
        cn: ['这是一个关于 {k} 的真实故事。', '起初没有人相信。', '后来好几个人看到了同样的事。', '最后大家都承认那是真的。'] }
    ],
    place: [
      { en: ['Have you ever been to the {k}?', 'Yes, I went there two years ago.', 'What is it like? Is it worth a visit?', 'It is beautiful, and the people are friendly.'],
        cn: ['你去过 {k} 吗？', '去过，两年前去的。', '那儿怎么样？值得去吗？', '很美，而且当地人很友好。'] },
      { en: ['Our village lies beside a quiet {k}.', 'There are green fields on both sides.', 'A small river runs through the middle.', 'It is the most peaceful place I know.'],
        cn: ['我们的村庄坐落在安静的 {k} 旁边。', '两边都是绿色的田野。', '一条小河从中间流过。', '这是我知道的最宁静的地方。'] }
    ]
  };

  var FALLBACK = SCENES.object[0];

  function parseRow(row) {
    var p = row.split('|');
    return { no: p[0], enTitle: p[1], cnTitle: p[2], scene: p[3], key: p[4], patternId: p[5] };
  }

  function replaceK(arr, key) {
    return arr.map(function (s) { return s.replace(/\{k\}/g, key); });
  }

  /* 生成一课：标题句 + 4 句场景对话 + 1 句收尾，英中逐句对应 */
  function makeLesson(meta, seq, bookNo, isDrill) {
    var scene = SCENES[meta.scene] || [FALLBACK];
    var tpl = scene[seq % scene.length];
    var en, cn;
    if (isDrill) {
      /* 第一册偶数课：短复述卡。
         早期版本用同一套「句型操练」模板套 72 课，内容高度重复；
         现在改用同场景的另一组对话模板，按课轮换，只留 4 句，避免冗余。 */
      var alt = scene[(seq + 1) % scene.length];
      var enAlt = replaceK(alt.en, meta.key);
      var cnAlt = replaceK(alt.cn, meta.key);
      var j = Math.min(1, enAlt.length - 1);
      en = [
        'Lesson ' + meta.no + ' · Quick review. Look at the ' + meta.key + ' and answer.',
        enAlt[0],
        enAlt[j],
        'Now close the book and say it again in your own words.'
      ];
      cn = [
        '第 ' + meta.no + ' 课 · 快速复述。看着「' + meta.key + '」回答问题。',
        cnAlt[0],
        cnAlt[Math.min(j, cnAlt.length - 1)],
        '现在合上书，用自己的话再说一遍。'
      ];
    } else {
      en = [meta.enTitle].concat(replaceK(tpl.en, meta.key));
      cn = [meta.cnTitle].concat(replaceK(tpl.cn, meta.key));
    }
    if (!isDrill) {
      en.push('That is all for Lesson ' + meta.no + '. Thank you for reading.');
      cn.push('第 ' + meta.no + ' 课就到这里，谢谢阅读。');
    }
    return {
      no: meta.no,
      title: isDrill ? meta.enTitle + ' · 复述卡' : meta.enTitle,
      cnTitle: isDrill ? meta.cnTitle + '（复述卡）' : meta.cnTitle,
      scene: meta.scene,
      key: meta.key,
      patternId: meta.patternId,
      content: en.join('\n'),
      translation: cn.join('\n'),
      isDrill: isDrill
    };
  }

  function build() {
    var n1 = [], n2 = [];
    N1_RAW.forEach(function (row, i) {
      var m = parseRow(row);
      n1.push(makeLesson(m, i, 1, false));
      /* 偶数课继承同一课标题与核心词，生成句型操练 */
      var even = { no: String(+m.no + 1), enTitle: m.enTitle, cnTitle: m.cnTitle,
        scene: m.scene, key: m.key, patternId: m.patternId };
      n1.push(makeLesson(even, i, 1, true));
    });
    N2_RAW.forEach(function (row, i) {
      n2.push(makeLesson(parseRow(row), i, 2, false));
    });
    return { nce1: n1, nce2: n2 };
  }

  window.NCE_LESSONS = {
    build: build,
    scenes: SCENES,
    total: { 1: 144, 2: 96 },
    notice: '课号与标题按教材体系建立；课文正文为按本课主题编写的教学示例对话，非教材原文。'
  };
})();
