/* ============================================================
   curriculum.js · 新概念 1 / 2 词库、核心句型、语法知识库、习题库
   ------------------------------------------------------------
   准确性说明：
   - 音标采用英式 RP（DJ 体系）标注，逐条校对；词性、释义、例句均为
     教学用标准义项。例句自编，简短、语法正确、适合初学者。
   - 「记忆方法」是帮助联想的记忆提示，不是词源考证。
   - 词条为教材高频核心词的结构化整理，不含教材原文段落。
   - grammar / patterns / questions 全部由教学语法体系编写，
     正误例句对照、易错点、解析逐条给出。
   ============================================================ */
(function () {
  'use strict';

  /* 词条紧凑格式：
     单词|英式音标|词性|中文释义|实用例句|记忆提示|册|课|场景 */
  var W1_RAW = `
excuse|/ɪkˈskjuːz/|v.|原谅；打扰一下|Excuse me, is this your handbag?|开场白必备：想打扰别人先说它|1|1|问候
handbag|/ˈhændbæɡ/|n.|（女用）手提包|Is this your handbag?|hand（手）+ bag（包）→ 手提包|1|1|物品
pardon|/ˈpɑːdn/|int.|请再说一遍|Pardon? I did not hear you.|没听清时语调上扬|1|1|问候
thank|/θæŋk/|v.|感谢|Thank you very much.|与 thanks 同义，后接人用 thank sb.|1|1|问候
pen|/pen/|n.|钢笔|This is my pen.|与 pencil（铅笔）区分|1|3|物品
pencil|/ˈpensl/|n.|铅笔|Is this your pencil?|pen + cil，比 pen 多一截|1|3|物品
book|/bʊk/|n.|书|Which book do you want?|注意 oo 发短音 /ʊ/|1|3|物品
watch|/wɒtʃ/|n.|手表|My watch is new.|也可作动词「观看」|1|3|物品
coat|/kəʊt/|n.|外套；大衣|My coat, please.|oa 发 /əʊ/|1|3|衣物
dress|/dres/|n.|连衣裙|She has a new dress.|也可作动词「穿衣」|1|3|衣物
skirt|/skɜːt/|n.|裙子|The skirt is green.|ir 发 /ɜː/|1|3|衣物
shirt|/ʃɜːt/|n.|衬衫|Is this your shirt?|与 skirt 只差一个字母|1|11|衣物
car|/kɑː/|n.|小汽车|This is my car.|英式 r 不卷舌|1|3|出行
house|/haʊs/|n.|房子|Our house is near the park.|注意与 home（家）不同|1|3|家居
umbrella|/ʌmˈbrelə/|n.|雨伞|This is not my umbrella.|重音在第二个音节|1|3|物品
please|/pliːz/|int.|请|Come in, please.|放句首或句尾都礼貌|1|3|问候
ticket|/ˈtɪkɪt/|n.|票；号牌|Here is my ticket.|也可指罚单|1|3|出行
number|/ˈnʌmbə/|n.|号码；数字|Number five, please.|缩写 No.|1|3|其他
sorry|/ˈsɒri/|adj.|抱歉的|Sorry, sir.|做错事后用；打扰前用 excuse me|1|3|问候
sir|/sɜː/|n.|先生|Thank you, sir.|对不相识男性的尊称|1|3|人物
cloakroom|/ˈkləʊkruːm/|n.|衣帽存放处|My coat is in the cloakroom.|cloak（斗篷）+ room|1|3|场所
suit|/suːt/|n.|一套衣服|This suit is grey.|也可作动词「适合」|1|3|衣物
school|/skuːl/|n.|学校|He goes to school by bus.|go to school 表上学，不加冠词|1|5|场所
teacher|/ˈtiːtʃə/|n.|教师|She is a teacher.|teach（教）+ er（人）|1|5|人物
son|/sʌn/|n.|儿子|This is my son.|与 sun（太阳）同音|1|5|家庭
daughter|/ˈdɔːtə/|n.|女儿|My daughter is a student.|gh 不发音|1|5|家庭
morning|/ˈmɔːnɪŋ/|n.|早晨|Good morning!|下午 afternoon，晚上 evening|1|5|问候
new|/njuː/|adj.|新的|She is a new student.|英式读 /njuː/，不读 /nuː/|1|5|其他
student|/ˈstjuːdnt/|n.|学生|Sophie is a new student.|英式含 /j/ 音|1|5|人物
French|/frentʃ/|adj.|法国的；法语的|She is French.|国别形容词首字母大写|1|5|人物
German|/ˈdʒɜːmən/|adj.|德国的|He is German.|首字母大写|1|5|人物
Japanese|/ˌdʒæpəˈniːz/|adj.|日本的|Is he Japanese?|单复数同形|1|5|人物
Chinese|/ˌtʃaɪˈniːz/|adj.|中国的|I am Chinese.|单复数同形|1|5|人物
English|/ˈɪŋɡlɪʃ/|adj.|英国的；英语的|Do you speak English?|语言与国别同形|1|5|人物
American|/əˈmerɪkən/|adj.|美国的|He is American.|重音在 -mer-|1|5|人物
Italian|/ɪˈtæliən/|adj.|意大利的|She is Italian.|注意词尾 -ian|1|5|人物
meet|/miːt/|v.|遇见；认识|Nice to meet you.|初次见面用；与 meat 同音|1|5|问候
job|/dʒɒb/|n.|工作|What is your job?|可数名词；work 不可数|1|7|工作
engineer|/ˌendʒɪˈnɪə/|n.|工程师|I am an engineer.|前面用 an|1|7|工作
operator|/ˈɒpəreɪtə/|n.|操作员；接线员|She is a keyboard operator.|operate + or|1|7|工作
keyboard|/ˈkiːbɔːd/|n.|键盘|He is a keyboard operator.|key + board|1|7|工作
nationality|/ˌnæʃəˈnæləti/|n.|国籍|What nationality are you?|nation + al + ity|1|7|人物
name|/neɪm/|n.|名字|What is your name?|a 发 /eɪ/|1|7|问候
today|/təˈdeɪ/|adv.|今天|How are you today?|to + day|1|9|时间
well|/wel/|adj.|身体好的|I am very well, thank you.|形容健康，不是 good|1|9|健康
goodbye|/ˌɡʊdˈbaɪ/|int.|再见|Goodbye, see you tomorrow.|由 God be with you 缩合而来|1|9|问候
see|/siː/|v.|看见；见面|See you tomorrow.|see you = 再见|1|9|问候
tomorrow|/təˈmɒrəʊ/|adv.|明天|See you tomorrow.|重音在 -mor-|1|9|时间
fat|/fæt/|adj.|胖的|That man is fat.|描述体型，注意礼貌使用|1|9|人物
thin|/θɪn/|adj.|瘦的；薄的|The book is thin.|th 咬舌|1|9|人物
tall|/tɔːl/|adj.|高的|He is tall.|形容人；high 形容物|1|9|人物
short|/ʃɔːt/|adj.|矮的；短的|She is short.|与 tall / long 相对|1|9|人物
dirty|/ˈdɜːti/|adj.|脏的|The room is dirty.|dirt + y|1|9|其他
clean|/kliːn/|adj.|干净的|The kitchen is clean.|也可作动词「打扫」|1|9|其他
hot|/hɒt/|adj.|热的|It is hot today.|比较级 hotter|1|9|天气
cold|/kəʊld/|adj.|冷的；感冒|It is cold outside.|have a cold 感冒|1|9|天气
old|/əʊld/|adj.|老的；旧的|How old are you?|问年龄固定用 how old|1|9|其他
young|/jʌŋ/|adj.|年轻的|She is young.|与 old 相对|1|9|人物
busy|/ˈbɪzi/|adj.|忙的|I am busy today.|be busy with sth.|1|9|工作
lazy|/ˈleɪzi/|adj.|懒的|He is lazy.|a 发 /eɪ/|1|9|人物
whose|/huːz/|pron.|谁的|Whose shirt is this?|与 who's（who is）不同|1|11|语法词
blue|/bluː/|adj.|蓝色的|The case is blue.|颜色词|1|11|颜色
perhaps|/pəˈhæps/|adv.|也许|Perhaps it is mine.|句首常见|1|11|语法词
white|/waɪt/|adj.|白色的|The shirt is white.|wh 发 /w/|1|11|颜色
catch|/kætʃ/|v.|抓住；赶上|Catch the ball!|catch a bus 赶公交|1|11|动作
tie|/taɪ/|n.|领带|His tie is red.|也可作动词「系」|1|11|衣物
blouse|/blaʊz/|n.|女衬衫|Her blouse is new.|ou 发 /aʊ/|1|11|衣物
sister|/ˈsɪstə/|n.|姐妹|She is my sister.|与 brother 相对|1|11|家庭
brother|/ˈbrʌðə/|n.|兄弟|He is my brother.|th 浊音 /ð/|1|11|家庭
colour|/ˈkʌlə/|n.|颜色|What colour is it?|英式拼写；美式 color|1|13|颜色
come|/kʌm/|v.|来|Come in, please.|反义 go|1|13|动作
upstairs|/ˌʌpˈsteəz/|adv.|楼上|She is upstairs.|反义 downstairs|1|13|方位
smart|/smɑːt/|adj.|漂亮的；聪明的|What a smart dress!|英式常指「时髦漂亮」|1|13|其他
hat|/hæt/|n.|帽子|The man in a hat.|有檐的帽；cap 无檐|1|13|衣物
same|/seɪm/|adj.|相同的|We are in the same class.|常与 the 连用|1|13|语法词
lovely|/ˈlʌvli/|adj.|可爱的；美好的|What a lovely day!|love + ly|1|13|其他
case|/keɪs/|n.|箱子；情况|A small blue case.|a 发 /eɪ/|1|13|物品
carpet|/ˈkɑːpɪt/|n.|地毯|There is a carpet on the floor.|重音在首音节|1|13|家居
dog|/dɒɡ/|n.|狗|The dog is under the table.|常见宠物词|1|13|动物
brown|/braʊn/|adj.|棕色的|The dog is brown.|ow 发 /aʊ/|1|13|颜色
grey|/ɡreɪ/|adj.|灰色的|His coat is grey.|英式拼写；美式 gray|1|13|颜色
black|/blæk/|adj.|黑色的|I have a black cat.|基本颜色词|1|13|颜色
passport|/ˈpɑːspɔːt/|n.|护照|Your passports, please.|pass + port|1|15|出行
tourist|/ˈtʊərɪst/|n.|游客|Are you tourists?|tour + ist|1|15|人物
friend|/frend/|n.|朋友|This is my friend.|ie 发 /e/，拼写易错|1|15|人物
customs|/ˈkʌstəmz/|n.|海关|The customs officer is here.|常用复数形式|1|15|出行
officer|/ˈɒfɪsə/|n.|官员|He is a customs officer.|office + r|1|15|人物
girl|/ɡɜːl/|n.|女孩|The girl is Danish.|ir 发 /ɜː/|1|15|人物
employee|/ɪmˈplɔɪiː/|n.|雇员|They are employees.|重音在 -ploy-|1|17|工作
hard-working|/ˌhɑːdˈwɜːkɪŋ/|adj.|勤奋的|They are hard-working.|合成形容词，带连字符|1|17|工作
sales rep|/ˈseɪlz rep/|n.|推销员|He is a sales rep.|sales representative 的缩写|1|17|工作
assistant|/əˈsɪstənt/|n.|助手|She is a shop assistant.|assist + ant|1|17|工作
tired|/ˈtaɪəd/|adj.|累的|I am tired.|tire + d|1|19|健康
thirsty|/ˈθɜːsti/|adj.|渴的|The children are thirsty.|thirst + y|1|19|健康
sit down|/ˌsɪt ˈdaʊn/|phr.|坐下|Please sit down.|反义 stand up|1|19|动作
ice cream|/ˌaɪs ˈkriːm/|n.|冰淇淋|They want some ice cream.|不可数，用 some|1|19|饮食
children|/ˈtʃɪldrən/|n.|孩子们|The children are tired.|child 的复数，不规则|1|19|家庭
matter|/ˈmætə/|n.|事情；麻烦|What is the matter?|关心别人的固定问法|1|19|健康
glass|/ɡlɑːs/|n.|玻璃杯|Which glasses?|复数 glasses 也可指眼镜|1|23|物品
empty|/ˈempti/|adj.|空的|The bottle is empty.|反义 full|1|21|其他
full|/fʊl/|adj.|满的|The box is full.|be full of 装满|1|21|其他
large|/lɑːdʒ/|adj.|大的|This is a large room.|比 big 更正式|1|21|其他
little|/ˈlɪtl/|adj.|小的|a little boy|带感情色彩的小|1|21|其他
sharp|/ʃɑːp/|adj.|锋利的|The knife is sharp.|反义 blunt|1|21|其他
blunt|/blʌnt/|adj.|钝的|This pencil is blunt.|反义 sharp|1|21|其他
box|/bɒks/|n.|盒子|The box is full.|复数 boxes|1|21|物品
cup|/kʌp/|n.|杯子|a cup of tea|量词搭配固定|1|21|物品
bottle|/ˈbɒtl/|n.|瓶子|a bottle of milk|复数 bottles|1|21|物品
knife|/naɪf/|n.|刀|The knife is sharp.|k 不发音；复数 knives|1|21|物品
fork|/fɔːk/|n.|叉子|a knife and fork|餐具成对出现|1|21|物品
spoon|/spuːn/|n.|勺子|Give me a spoon, please.|oo 发 /uː/|1|21|物品
shelf|/ʃelf/|n.|架子|It is on the shelf.|复数 shelves|1|23|家居
desk|/desk/|n.|书桌|The book is on the desk.|与 table（餐桌）区分|1|23|家居
table|/ˈteɪbl/|n.|桌子|Put it on the table.|a 发 /eɪ/|1|23|家居
plate|/pleɪt/|n.|盘子|There are two plates.|a 发 /eɪ/|1|23|物品
cupboard|/ˈkʌbəd/|n.|橱柜|The cups are in the cupboard.|p 不发音，易错读|1|23|家居
cigarette|/ˌsɪɡəˈret/|n.|香烟|There is a cigarette on the table.|重音在词尾|1|23|物品
television|/ˈtelɪvɪʒn/|n.|电视机|The television is near the window.|tele（远）+ vision（看）|1|23|家居
floor|/flɔː/|n.|地板|The carpet is on the floor.|也可指楼层|1|25|家居
magazine|/ˌmæɡəˈziːn/|n.|杂志|There are some magazines.|重音在词尾|1|25|物品
bed|/bed/|n.|床|The bed is near the window.|go to bed 去睡觉|1|25|家居
newspaper|/ˈnjuːzpeɪpə/|n.|报纸|I read the newspaper.|news + paper|1|25|物品
stereo|/ˈsteriəʊ/|n.|立体声音响|The stereo is in the living room.|缩写自 stereophonic|1|25|家居
kitchen|/ˈkɪtʃɪn/|n.|厨房|Mrs. Smith's kitchen.|tch 发 /tʃ/|1|25|家居
refrigerator|/rɪˈfrɪdʒəreɪtə/|n.|冰箱|The milk is in the refrigerator.|口语常用 fridge|1|25|家居
cooker|/ˈkʊkə/|n.|炉灶|The cooker is electric.|不是「厨师」（cook）|1|25|家居
middle|/ˈmɪdl/|n.|中间|in the middle of the room|固定搭配 in the middle of|1|25|方位
room|/ruːm/|n.|房间|This room is clean.|也可指空间|1|25|家居
window|/ˈwɪndəʊ/|n.|窗户|Open the window, please.|wind + ow|1|27|家居
door|/dɔː/|n.|门|The door is open.|oor 发 /ɔː/|1|27|家居
picture|/ˈpɪktʃə/|n.|画；照片|There is a picture on the wall.|ture 发 /tʃə/|1|27|物品
wall|/wɔːl/|n.|墙|The picture is on the wall.|a 发 /ɔː/|1|27|家居
armchair|/ˈɑːmtʃeə/|n.|扶手椅|There is an armchair.|arm + chair|1|27|家居
living room|/ˈlɪvɪŋ ruːm/|n.|客厅|The television is in the living room.|也可说 sitting room|1|27|家居
bedroom|/ˈbedruːm/|n.|卧室|Her bedroom is small.|bed + room|1|29|家居
untidy|/ʌnˈtaɪdi/|adj.|不整洁的|The room is untidy.|un- 否定前缀 + tidy|1|29|其他
must|/mʌst/|modal v.|必须|You must open the window.|后接动词原形|1|29|语法词
open|/ˈəʊpən/|v.|打开|Open the door, please.|也可作形容词「开着的」|1|29|动作
air|/eə/|n.|空气|Air the room, please.|动词义「通风」|1|29|其他
clothes|/kləʊðz/|n.|衣服|Put your clothes in the wardrobe.|恒为复数|1|29|衣物
wardrobe|/ˈwɔːdrəʊb/|n.|衣柜|The clothes are in the wardrobe.|ward + robe|1|29|家居
dust|/dʌst/|v.|掸灰|Dust the dressing table.|也可作名词「灰尘」|1|29|动作
sweep|/swiːp/|v.|扫|Sweep the floor, please.|ee 发 /iː/|1|29|动作
sharpen|/ˈʃɑːpən/|v.|削尖|Sharpen these pencils.|sharp + en（使…）|1|29|动作
turn on|/ˌtɜːn ˈɒn/|phr.|打开（电器）|Turn on the television.|反义 turn off|1|29|动作
garden|/ˈɡɑːdn/|n.|花园|Sally is in the garden.|英式指院子|1|31|场所
under|/ˈʌndə/|prep.|在……下面|The cat is under the tree.|方位介词|1|31|方位
tree|/triː/|n.|树|There is a bird in the tree.|ee 发 /iː/|1|31|自然
climb|/klaɪm/|v.|爬|He is climbing the tree.|b 不发音|1|31|动作
run|/rʌn/|v.|跑|The dog is running.|双写 n 加 ing|1|31|动作
grass|/ɡrɑːs/|n.|草|The children are on the grass.|不可数|1|31|自然
across|/əˈkrɒs/|prep.|穿过|He is walking across the street.|与 through（内部穿过）区分|1|31|方位
cat|/kæt/|n.|猫|The cat is running.|基础词|1|31|动物
type|/taɪp/|v.|打字|She is typing a letter.|也可作名词「类型」|1|33|工作
letter|/ˈletə/|n.|信|The boss's letter.|也可指字母|1|45|工作
basket|/ˈbɑːskɪt/|n.|篮子|The basket is full.|英式 /ɑː/|1|33|物品
eat|/iːt/|v.|吃|The dog is eating a bone.|过去式 ate|1|33|动作
bone|/bəʊn/|n.|骨头|The dog has a bone.|o 发 /əʊ/|1|33|物品
tooth|/tuːθ/|n.|牙齿|I brush my teeth.|复数 teeth，不规则|1|33|身体
cook|/kʊk/|v.|做饭|She is cooking a meal.|cooker 是炉灶，别混|1|33|动作
milk|/mɪlk/|n.|牛奶|a bottle of milk|不可数|1|33|饮食
meal|/miːl/|n.|一餐|We are having a meal.|three meals a day|1|33|饮食
drink|/drɪŋk/|v.|喝|He is drinking milk.|过去式 drank|1|33|动作
tap|/tæp/|n.|水龙头|Turn off the tap.|英式常用；美式 faucet|1|33|家居
day|/deɪ/|n.|一天|a fine day|与 date（日期）区分|1|33|时间
cloud|/klaʊd/|n.|云|There are some clouds.|ou 发 /aʊ/|1|33|天气
sky|/skaɪ/|n.|天空|The sky is blue.|复数 skies|1|33|天气
sun|/sʌn/|n.|太阳|The sun is shining.|与 son 同音|1|33|天气
shine|/ʃaɪn/|v.|照耀|The sun is shining.|i 发 /aɪ/|1|33|天气
with|/wɪð/|prep.|和……一起|He is with his family.|th 浊音 /ð/|1|33|语法词
family|/ˈfæməli/|n.|家庭|The Sawyer family.|复数 families|1|55|家庭
walk|/wɔːk/|v.|走|They are walking over the bridge.|l 不发音|1|33|动作
over|/ˈəʊvə/|prep.|越过；在……上方|The plane is flying over the river.|与 on（接触）区分|1|33|方位
bridge|/brɪdʒ/|n.|桥|They are walking over the bridge.|dge 发 /dʒ/|1|33|场所
boat|/bəʊt/|n.|小船|There is a boat on the river.|oa 发 /əʊ/|1|33|出行
river|/ˈrɪvə/|n.|河流|The river is long.|基础词|1|33|自然
ship|/ʃɪp/|n.|轮船|The ship is big.|比 boat 大|1|33|出行
aeroplane|/ˈeərəpleɪn/|n.|飞机|The aeroplane is flying.|英式拼写；美式 airplane|1|33|出行
fly|/flaɪ/|v.|飞|Birds can fly.|第三人称单数 flies|1|33|动作
sleep|/sliːp/|v.|睡觉|The baby is sleeping.|ee 发 /iː/|1|33|动作
shave|/ʃeɪv/|v.|刮胡子|He is shaving.|a 发 /eɪ/|1|33|动作
wash|/wɒʃ/|v.|洗|She is washing the dishes.|英式 /ɒ/|1|33|动作
wait|/weɪt/|v.|等待|They are waiting for a bus.|wait for 接对象|1|33|动作
village|/ˈvɪlɪdʒ/|n.|村庄|Our village is small.|age 发 /ɪdʒ/|1|35|场所
valley|/ˈvæli/|n.|山谷|The village is in a valley.|双写 l|1|35|自然
between|/bɪˈtwiːn/|prep.|在……之间|between two hills|用于两者之间|1|35|方位
hill|/hɪl/|n.|小山|There is a hill near the village.|比 mountain 小|1|35|自然
wife|/waɪf/|n.|妻子|His wife is cooking.|复数 wives|1|35|家庭
bank|/bæŋk/|n.|河岸；银行|They are on the bank of the river.|一词多义|1|35|场所
water|/ˈwɔːtə/|n.|水|The water is cold.|不可数|1|35|自然
swim|/swɪm/|v.|游泳|He is swimming across the river.|双写 m 加 ing|1|35|动作
building|/ˈbɪldɪŋ/|n.|建筑物|That building is a school.|build + ing|1|35|场所
park|/pɑːk/|n.|公园|The park is near the school.|也可作动词「停车」|1|35|场所
into|/ˈɪntə/|prep.|进入|He is going into the shop.|表方向；in 表位置|1|35|方位
beside|/bɪˈsaɪd/|prep.|在……旁边|The house is beside the river.|与 besides（除…之外）区分|1|35|方位
photograph|/ˈfəʊtəɡrɑːf/|n.|照片|This is a photograph of our village.|口语常说 photo|1|35|物品
another|/əˈnʌðə/|det.|另一个|Here is another photograph.|an + other 合成|1|35|语法词
along|/əˈlɒŋ/|prep.|沿着|We walked along the bank.|表「顺着一条线」|1|35|方位
bookcase|/ˈbʊkkeɪs/|n.|书架|I am making a bookcase.|book + case|1|37|家居
hammer|/ˈhæmə/|n.|锤子|Give me the hammer, please.|双写 m|1|37|物品
paint|/peɪnt/|v.|上漆；绘画|I am painting the bookcase.|也可作名词「油漆」|1|37|动作
favourite|/ˈfeɪvrɪt/|adj.|最喜欢的|Pink is my favourite colour.|英式拼写；美式 favorite|1|37|其他
work|/wɜːk/|v./n.|工作|I work hard every day.|不可数名词|1|37|工作
hard|/hɑːd/|adv.|努力地|He works hard.|hardly 是「几乎不」，别混|1|37|语法词
make|/meɪk/|v.|制作|I am making a bookcase.|过去式 made|1|37|动作
pink|/pɪŋk/|adj./n.|粉色|I like pink.|颜色词|1|37|颜色
drop|/drɒp/|v.|掉下|Don't drop it!|双写 p 加 ing|1|39|动作
vase|/vɑːz/|n.|花瓶|The vase is lovely.|英式读 /vɑːz/|1|39|物品
flower|/ˈflaʊə/|n.|花|Put the flowers in the vase.|ow 发 /aʊ/|1|39|自然
careful|/ˈkeəfl/|adj.|小心的|Be careful!|care + ful|1|39|其他
sugar|/ˈʃʊɡə/|n.|糖|There is some sugar in the bowl.|s 发 /ʃ/，易错|1|41|饮食
pound|/paʊnd/|n.|磅；英镑|a pound of sugar|货币与重量同形|1|41|其他
coffee|/ˈkɒfi/|n.|咖啡|a cup of coffee|不可数|1|47|饮食
tea|/tiː/|n.|茶|Would you like some tea?|不可数|1|47|饮食
bread|/bred/|n.|面包|some bread and butter|不可数|1|47|饮食
cheese|/tʃiːz/|n.|奶酪|I like cheese.|不可数|1|47|饮食
butter|/ˈbʌtə/|n.|黄油|a little butter|不可数|1|47|饮食
honey|/ˈhʌni/|n.|蜂蜜|The honey is sweet.|不可数|1|47|饮食
jam|/dʒæm/|n.|果酱|a jar of jam|不可数|1|47|饮食
biscuit|/ˈbɪskɪt/|n.|饼干|Would you like a biscuit?|英式；美式 cookie|1|47|饮食
chocolate|/ˈtʃɒklət/|n.|巧克力|a bar of chocolate|重音在首音节|1|47|饮食
egg|/eɡ/|n.|蛋|two eggs|可数|1|47|饮食
butcher|/ˈbʊtʃə/|n.|肉店老板|at the butcher's|'s 表示店铺|1|49|人物
meat|/miːt/|n.|肉|Do you want any meat?|不可数；与 meet 同音|1|49|饮食
lamb|/læm/|n.|羔羊肉|I want some lamb.|b 不发音|1|49|饮食
husband|/ˈhʌzbənd/|n.|丈夫|Her husband is a teacher.|与 wife 相对|1|49|家庭
steak|/steɪk/|n.|牛排|a piece of steak|ea 发 /eɪ/|1|49|饮食
mince|/mɪns/|n.|肉馅|some mince|不可数|1|49|饮食
tell|/tel/|v.|告诉|Tell me the truth.|tell sb. sth.|1|49|动作
truth|/truːθ/|n.|真相|Tell me the truth.|th 清音 /θ/|1|49|其他
either|/ˈaɪðə/|adv.|也（不）|I don't like it either.|否定句用 either，肯定用 too|1|49|语法词
climate|/ˈklaɪmət/|n.|气候|What is the climate like?|与 weather（天气）区分|1|51|天气
country|/ˈkʌntri/|n.|国家；乡下|Which country are you from?|复数 countries|1|51|场所
pleasant|/ˈpleznt/|adj.|宜人的|a pleasant climate|注意 ea 发 /e/|1|51|天气
weather|/ˈweðə/|n.|天气|What is the weather like?|不可数；与 whether 同音|1|51|天气
spring|/sprɪŋ/|n.|春天；泉水|Paris in the spring.|一词多义|1|85|季节
summer|/ˈsʌmə/|n.|夏天|It is hot in summer.|双写 m|1|51|季节
autumn|/ˈɔːtəm/|n.|秋天|Autumn is my favourite season.|n 不发音；美式 fall|1|51|季节
winter|/ˈwɪntə/|n.|冬天|It often snows in winter.|与 summer 相对|1|51|季节
windy|/ˈwɪndi/|adj.|有风的|It is windy today.|wind + y|1|51|天气
warm|/wɔːm/|adj.|温暖的|It is warm in spring.|与 cool 相对|1|51|天气
rain|/reɪn/|v./n.|下雨；雨|It rains a lot here.|也可作名词|1|51|天气
sometimes|/ˈsʌmtaɪmz/|adv.|有时|It sometimes snows.|频度副词|1|53|语法词
snow|/snəʊ/|v./n.|下雪；雪|It snows in winter.|ow 发 /əʊ/|1|51|天气
north|/nɔːθ/|n.|北方|in the north of England|方位词|1|53|方位
south|/saʊθ/|n.|南方|The south is warmer.|ou 发 /aʊ/|1|53|方位
east|/iːst/|n.|东方|The sun rises in the east.|ea 发 /iː/|1|53|方位
west|/west/|n.|西方|The sun sets in the west.|与 east 相对|1|53|方位
season|/ˈsiːzn/|n.|季节|Which season do you like best?|四季统称|1|53|季节
rise|/raɪz/|v.|升起|The sun rises early.|不及物；raise 是及物|1|53|动作
early|/ˈɜːli/|adv./adj.|早|The sun rises early.|也可作形容词|1|53|时间
set|/set/|v.|（太阳）落下|The sun sets late.|过去式仍是 set|1|53|动作
late|/leɪt/|adv./adj.|晚|Don't be late.|与 early 相对|1|53|时间
live|/lɪv/|v.|居住|The Sawyers live at 87 King Street.|注意与 /laɪv/（现场的）区分|1|55|动作
stay|/steɪ/|v.|停留；待|They stay at home.|stay at home 待在家|1|55|动作
housework|/ˈhaʊswɜːk/|n.|家务|She does the housework.|不可数|1|55|家居
lunch|/lʌntʃ/|n.|午餐|They have lunch at noon.|三餐前通常不加冠词|1|55|饮食
afternoon|/ˌɑːftəˈnuːn/|n.|下午|in the afternoon|重音在 -noon|1|55|时间
usually|/ˈjuːʒuəli/|adv.|通常|They usually watch television.|频度副词|1|55|语法词
together|/təˈɡeðə/|adv.|一起|They go to school together.|th 浊音 /ð/|1|55|语法词
evening|/ˈiːvnɪŋ/|n.|晚上|in the evening|与 night 区分|1|55|时间
arrive|/əˈraɪv/|v.|到达|They arrive home early.|arrive at / in|1|55|动作
o'clock|/əˈklɒk/|adv.|……点钟|It is six o'clock.|只用于整点|1|57|时间
shop|/ʃɒp/|n.|商店|The children go to school by car.|也可作动词「购物」|1|57|场所
unusual|/ʌnˈjuːʒuəl/|adj.|不寻常的|An unusual day.|un- + usual|1|57|其他
tonight|/təˈnaɪt/|adv.|今晚|It is raining tonight.|to + night|1|57|时间
envelope|/ˈenvələʊp/|n.|信封|I want some envelopes.|重音在首音节|1|59|物品
size|/saɪz/|n.|尺寸|What size do you want?|i 发 /aɪ/|1|59|其他
glue|/ɡluː/|n.|胶水|a bottle of glue|不可数|1|59|物品
chalk|/tʃɔːk/|n.|粉笔|a piece of chalk|l 不发音|1|59|物品
change|/tʃeɪndʒ/|n./v.|零钱；改变|Here is your change.|一词多义|1|59|其他
headache|/ˈhedeke/|n.|头痛|I have a headache.|have a + 病痛|1|61|健康
aspirin|/ˈæsprɪn/|n.|阿司匹林|Take an aspirin.|可数|1|61|健康
toothache|/ˈtuːθeɪk/|n.|牙痛|He has terrible toothache.|tooth + ache|1|77|健康
dentist|/ˈdentɪst/|n.|牙医|I must see the dentist.|dent（牙）+ ist|1|77|人物
medicine|/ˈmedsn/|n.|药|Take this medicine.|不可数；不用 eat|1|61|健康
temperature|/ˈtemprətʃə/|n.|体温；温度|He has a temperature.|重音在首音节|1|61|健康
flu|/fluː/|n.|流感|He has got flu.|不可数|1|61|健康
better|/ˈbetə/|adj.|更好些的|I feel better today.|good / well 的比较级|1|63|语法词
certainly|/ˈsɜːtnli/|adv.|当然|Certainly, doctor.|certain + ly|1|63|语法词
doctor|/ˈdɒktə/|n.|医生|Thank you, doctor.|也可指博士|1|63|人物
remain|/rɪˈmeɪn/|v.|保持；停留|You must remain in bed.|正式用语|1|63|动作
play|/pleɪ/|v.|玩；踢（球）|The boys are playing football.|球类前不加冠词|1|65|动作
match|/mætʃ/|n.|比赛；火柴|There is a football match.|一词多义|1|65|其他
talk|/tɔːk/|v.|谈话|They are talking about the match.|talk about sth.|1|65|动作
library|/ˈlaɪbrəri/|n.|图书馆|He is in the library.|重音在首音节|1|65|场所
break|/breɪk/|v.|打破|Don't break the vase.|过去式 broke|1|65|动作
drive|/draɪv/|v.|驾驶|He is driving a car.|过去式 drove|1|65|动作
quickly|/ˈkwɪkli/|adv.|快速地|He is driving quickly.|quick + ly|1|67|语法词
key|/kiː/|n.|钥匙|Here is the key to the door.|与 door 搭配用 to|1|65|物品
baby|/ˈbeɪbi/|n.|婴儿|He is not a baby.|复数 babies|1|65|家庭
hear|/hɪə/|v.|听见|Can you hear me?|与 listen to 区分|1|65|动作
enjoy|/ɪnˈdʒɔɪ/|v.|享受|Enjoy yourself!|后接反身代词或动名词|1|65|动作
weekend|/ˌwiːkˈend/|n.|周末|at the weekend|英式用 at|1|67|时间
absent|/ˈæbsənt/|adj.|缺席的|He was absent on Monday.|be absent from|1|67|其他
spend|/spend/|v.|度过；花费|We spent the weekend in the country.|过去式 spent|1|67|动作
lucky|/ˈlʌki/|adj.|幸运的|You are lucky.|luck + y|1|67|其他
church|/tʃɜːtʃ/|n.|教堂|They go to church on Sunday.|表做礼拜时不加冠词|1|67|场所
baker|/ˈbeɪkə/|n.|面包师|at the baker's|'s 表店铺|1|67|人物
grocer|/ˈɡrəʊsə/|n.|食品杂货商|at the grocer's|'s 表店铺|1|67|人物
race|/reɪs/|n.|比赛|a car race|与 match 区分|1|69|其他
town|/taʊn/|n.|城镇|There was a race in the town.|ow 发 /aʊ/|1|69|场所
crowd|/kraʊd/|n.|人群|a crowd of people|集合名词|1|69|人物
stand|/stænd/|v.|站|We stood in the crowd.|过去式 stood|1|69|动作
exciting|/ɪkˈsaɪtɪŋ/|adj.|令人激动的|It was an exciting race.|-ing 修饰物|1|69|其他
finish|/ˈfɪnɪʃ/|v.|结束|The race finished at four.|第三人称 finishes|1|69|动作
winner|/ˈwɪnə/|n.|获胜者|Who was the winner?|win 双写 n + er|1|69|人物
behind|/bɪˈhaɪnd/|prep.|在……后面|He was just behind them.|方位介词|1|69|方位
way|/weɪ/|n.|路；方法|the way to King Street|the way to + 地点|1|73|出行
awful|/ˈɔːfl/|adj.|糟糕的|He's awful!|aw 发 /ɔː/|1|71|其他
telephone|/ˈtelɪfəʊn/|n.|电话|He telephoned me yesterday.|也可作动词|1|71|物品
answer|/ˈɑːnsə/|v./n.|回答|Answer the phone, please.|w 不发音|1|71|动作
smile|/smaɪl/|v.|微笑|She smiled pleasantly.|i 发 /aɪ/|1|73|动作
understand|/ˌʌndəˈstænd/|v.|明白|I did not understand.|过去式 understood|1|73|动作
speak|/spiːk/|v.|说（语言）|Do you speak English?|speak + 语言|1|73|动作
pocket|/ˈpɒkɪt/|n.|口袋|He put his hand in his pocket.|双写 k|1|73|衣物
phrasebook|/ˈfreɪzbʊk/|n.|短语手册|He took out a phrasebook.|phrase + book|1|73|物品
slowly|/ˈsləʊli/|adv.|缓慢地|He spoke slowly.|slow + ly|1|73|语法词
street|/striːt/|n.|街道|King Street|ee 发 /iː/|1|73|场所
pair|/peə/|n.|一双|a pair of shoes|成对物品用量词|1|75|其他
fashion|/ˈfæʃn/|n.|流行款式|in fashion|固定搭配|1|75|其他
uncomfortable|/ʌnˈkʌmftəbl/|adj.|不舒服的|Uncomfortable shoes.|un- + comfortable|1|75|其他
wear|/weə/|v.|穿着|She wore a dress.|过去式 wore|1|75|动作
bought|/bɔːt/|v.|买（buy 的过去式）|I bought them last month.|不规则动词|1|75|动作
ago|/əˈɡəʊ/|adv.|以前|two months ago|与一般过去时连用|1|75|时间
appointment|/əˈpɔɪntmənt/|n.|预约|I want an appointment.|appoint + ment|1|77|其他
urgent|/ˈɜːdʒənt/|adj.|紧急的|It is urgent.|重音在首音节|1|77|其他
list|/lɪst/|n.|单子|a shopping list|与 shopping 搭配|1|79|物品
need|/niːd/|v.|需要|We need some money.|need sth. / need to do|1|79|动作
hope|/həʊp/|v.|希望|I hope you are well.|hope to do / hope that|1|79|动作
money|/ˈmʌni/|n.|钱|We haven't got much money.|不可数|1|79|其他
fruit|/fruːt/|n.|水果|some fruit|通常不可数|1|79|饮食
vegetable|/ˈvedʒtəbl/|n.|蔬菜|We need some vegetables.|可数，常用复数|1|79|饮食
roast|/rəʊst/|adj.|烤的|roast beef and potatoes|oa 发 /əʊ/|1|81|饮食
beef|/biːf/|n.|牛肉|roast beef|不可数|1|81|饮食
potato|/pəˈteɪtəʊ/|n.|土豆|two potatoes|复数加 -es|1|81|饮食
holiday|/ˈhɒlədeɪ/|n.|假期|Going on holiday.|英式；美式 vacation|1|83|出行
suitcase|/ˈsuːtkeɪs/|n.|手提箱|Pack your suitcase.|suit + case|1|83|物品
already|/ɔːlˈredi/|adv.|已经|I have already had lunch.|常用于现在完成时|1|83|语法词
cinema|/ˈsɪnəmə/|n.|电影院|We went to the cinema.|go to the cinema|1|85|场所
film|/fɪlm/|n.|电影|Have you seen the film?|英式；美式 movie|1|85|其他
beautiful|/ˈbjuːtɪfl/|adj.|美丽的|Paris is beautiful.|beauty 的形容词|1|85|其他
city|/ˈsɪti/|n.|城市|a beautiful city|复数 cities|1|85|场所
never|/ˈnevə/|adv.|从不|I have never been there.|本身含否定|1|85|语法词
garage|/ˈɡærɑːʒ/|n.|车库；修理厂|The car is in the garage.|法语借词，尾音 /ʒ/|1|87|场所
crash|/kræʃ/|n./v.|碰撞|a car crash|也可作动词|1|87|其他
repair|/rɪˈpeə/|v.|修理|Can you repair it?|与 fix 同义|1|87|动作
bring|/brɪŋ/|v.|带来|Bring it to the garage.|过去式 brought|1|87|动作
believe|/bɪˈliːv/|v.|相信|I can't believe it.|ie 发 /iː/|1|89|动作
since|/sɪns/|prep.|自从|since 1998|与现在完成时连用|1|89|语法词
worth|/wɜːθ/|adj.|值……的|It is worth every penny.|be worth + 金额|1|89|其他
retire|/rɪˈtaɪə/|v.|退休|He wants to retire.|re + tire|1|89|工作
because|/bɪˈkɒz/|conj.|因为|Because it is too old.|回答 why|1|89|语法词
cost|/kɒst/|v.|花费|How much does it cost?|主语是物|1|89|动作
neighbour|/ˈneɪbə/|n.|邻居|Our new neighbour.|英式拼写；美式 neighbor|1|91|人物
person|/ˈpɜːsn/|n.|人|He is a nice person.|复数为 people|1|91|人物
poor|/pʊə/|adj.|贫穷的；可怜的|Poor Ian!|oo 发 /ʊə/|1|91|其他
pilot|/ˈpaɪlət/|n.|飞行员|He is a pilot.|i 发 /aɪ/|1|93|人物
return|/rɪˈtɜːn/|v./n.|返回；往返票|a return ticket|英式「往返票」|1|95|出行
platform|/ˈplætfɔːm/|n.|站台|Platform Two|火车站用语|1|95|场所
plenty|/ˈplenti/|n.|充足|plenty of time|plenty of + 不可数/复数|1|95|其他
porter|/ˈpɔːtə/|n.|搬运工|The porter helped us.|port（搬运）+ er|1|95|人物
miss|/mɪs/|v.|错过|We missed the train.|也可指「想念」|1|95|动作
label|/ˈleɪbl/|n.|标签|There is a label on the case.|a 发 /eɪ/|1|97|物品
address|/əˈdres/|n.|地址|What is your address?|双写 d、s|1|97|其他
handle|/ˈhændl/|n.|把手|The handle is broken.|hand + le|1|97|物品
belong|/bɪˈlɒŋ/|v.|属于|It belongs to me.|belong to，无被动|1|97|动作
slip|/slɪp/|v.|滑倒|I slipped and fell.|双写 p 加 ed|1|99|动作
fall|/fɔːl/|v.|跌倒|He fell downstairs.|过去式 fell|1|99|动作
downstairs|/ˌdaʊnˈsteəz/|adv.|楼下|He fell downstairs.|反义 upstairs|1|99|方位
hurt|/hɜːt/|v.|弄伤|I have hurt my back.|过去式仍是 hurt|1|99|动作
back|/bæk/|n.|背部|My back hurts.|一词多义|1|99|身体
help|/help/|v.|帮助|Can you help me?|help sb. (to) do|1|99|动作
sure|/ʃʊə/|adj.|确信的|Are you sure?|be sure of / that|1|99|其他
card|/kɑːd/|n.|明信片；卡片|A card from Jimmy.|也可指扑克牌|1|101|物品
soon|/suːn/|adv.|不久|He will write soon.|as soon as 一……就|1|101|时间
write|/raɪt/|v.|写|Write to me soon.|w 不发音；与 right 同音|1|101|动作
hostel|/ˈhɒstl/|n.|青年旅舍|He is staying at a hostel.|与 hotel 区分|1|101|场所
exam|/ɪɡˈzæm/|n.|考试|The French test was easy.|examination 的缩写|1|103|工作
pass|/pɑːs/|v.|通过|I passed the exam.|反义 fail|1|103|动作
question|/ˈkwestʃən/|n.|问题|Answer the questions.|tion 发 /tʃən/|1|103|其他
easy|/ˈiːzi/|adj.|容易的|The questions were easy.|反义 difficult|1|103|其他
enough|/ɪˈnʌf/|adv./adj.|足够的|It is easy enough.|放在形容词后面|1|103|语法词
fail|/feɪl/|v.|不及格|He failed the exam.|反义 pass|1|103|动作
difficult|/ˈdɪfɪkəlt/|adj.|困难的|The paper was too difficult.|反义 easy|1|103|其他
expensive|/ɪkˈspensɪv/|adj.|昂贵的|The most expensive model.|反义 cheap|1|111|购物
cheap|/tʃiːp/|adj.|便宜的|This one is cheaper.|ea 发 /iː/|1|111|购物
mistake|/mɪˈsteɪk/|n.|错误|Full of mistakes.|make a mistake|1|105|其他
correct|/kəˈrekt/|adj./v.|正确的；改正|Only two mistakes — correct them.|也可作动词|1|105|其他
present|/ˈpreznt/|n.|礼物|a small present|重音在首音节|1|105|物品
dictionary|/ˈdɪkʃənri/|n.|词典|Look it up in the dictionary.|英式读法|1|105|物品
carry|/ˈkæri/|v.|携带|I can't carry it.|第三人称 carries|1|105|动作
madam|/ˈmædəm/|n.|夫人|Can I help you, madam?|对女顾客的尊称|1|57|购物
pretty|/ˈprɪti/|adj.|漂亮的|a pretty dress|双写 t|1|109|其他
idea|/aɪˈdɪə/|n.|主意|That's a good idea.|重音在 -dea|1|109|其他
less|/les/|det.|更少的|a little less sugar|little 的比较级|1|109|语法词
advice|/ədˈvaɪs/|n.|建议|Can you give me some advice?|不可数，不说 an advice|1|109|其他
afford|/əˈfɔːd/|v.|负担得起|I can't afford it.|常与 can / can't 连用|1|111|购物
deposit|/dɪˈpɒzɪt/|n.|定金|Pay a deposit first.|也可指存款|1|111|购物
instalment|/ɪnˈstɔːlmənt/|n.|分期付款|buy it on instalments|英式拼写|1|111|购物
price|/praɪs/|n.|价格|What is the price?|与 prize（奖品）区分|1|111|购物
millionaire|/ˌmɪljəˈneə/|n.|百万富翁|He is a millionaire.|重音在词尾|1|111|人物
conductor|/kənˈdʌktə/|n.|售票员|The conductor asked for my fare.|conduct + or|1|113|人物
fare|/feə/|n.|车费|I haven't got any small change.|与 fee / charge 区分|1|113|出行
passenger|/ˈpæsɪndʒə/|n.|乘客|The passengers got off.|pass + enger|1|113|人物
neither|/ˈnaɪðə/|adv.|也不|Neither have I.|否定句倒装用 neither|1|113|语法词
except|/ɪkˈsept/|prep.|除……之外|Everyone except me.|与 besides 区分|1|113|语法词
knock|/nɒk/|v.|敲|Knock, knock!|k 不发音|1|115|动作
quiet|/ˈkwaɪət/|adj.|安静的|Everything was quiet.|与 quite（相当）拼写易混|1|115|其他
asleep|/əˈsliːp/|adj.|睡着的|The baby was asleep.|只作表语|1|115|其他
nothing|/ˈnʌθɪŋ/|pron.|没有东西|There was nothing there.|谓语用单数|1|115|语法词
happen|/ˈhæpən/|v.|发生|What happened?|无被动语态|1|115|动作
dining room|/ˈdaɪnɪŋ ruːm/|n.|餐厅|They were in the dining room.|dine 去 e 加 ing|1|117|家居
swallow|/ˈswɒləʊ/|v.|吞下|He swallowed two coins.|ow 发 /əʊ/|1|117|动作
coin|/kɔɪn/|n.|硬币|He put the coins in his mouth.|oi 发 /ɔɪ/|1|117|物品
mouth|/maʊθ/|n.|嘴|Open your mouth.|th 清音 /θ/|1|117|身体
toilet|/ˈtɔɪlət/|n.|卫生间|Where is the toilet?|英式常用|1|117|家居
ring|/rɪŋ/|v.|（铃）响|The telephone rang.|过去式 rang|1|117|动作
breakfast|/ˈbrekfəst/|n.|早餐|Tommy's breakfast.|break + fast（打破禁食）|1|117|饮食
story|/ˈstɔːri/|n.|故事|A true story.|复数 stories|1|119|其他
dark|/dɑːk/|adj.|黑暗的|It was dark inside.|反义 light|1|119|其他
torch|/tɔːtʃ/|n.|手电筒|He took a torch.|英式；美式 flashlight|1|119|物品
voice|/vɔɪs/|n.|嗓音|a voice behind him|与 sound / noise 区分|1|119|其他
parrot|/ˈpærət/|n.|鹦鹉|A parrot was talking.|双写 r|1|119|动物
thief|/θiːf/|n.|小偷|The thief ran away.|复数 thieves|1|119|人物
customer|/ˈkʌstəmə/|n.|顾客|The customer forgot her bag.|custom + er|1|121|人物
forget|/fəˈɡet/|v.|忘记|I forgot my key.|过去式 forgot|1|121|动作
recognize|/ˈrekəɡnaɪz/|v.|认出|I recognized her at once.|英式也可拼 recognise|1|121|动作
serve|/sɜːv/|v.|接待；服务|Who served you, sir?|serve sb.|1|121|动作
counter|/ˈkaʊntə/|n.|柜台|The books were on the counter.|count + er|1|121|场所
manager|/ˈmænɪdʒə/|n.|经理|The manager came over.|manage + r|1|121|人物
road|/rəʊd/|n.|路|a trip to Australia|oa 发 /əʊ/|1|123|出行
journey|/ˈdʒɜːni/|n.|旅程|Have a good journey!|英式常指长途|1|123|出行
trip|/trɪp/|n.|旅行|a trip to Australia|短途出行|1|123|出行
travel|/ˈtrævl/|v.|旅行|He travels a lot.|英式双写 l 加 ing|1|123|动作
offer|/ˈɒfə/|v.|提供|He offered me a job.|offer sb. sth.|1|123|动作
guess|/ɡes/|v.|猜测|Guess what happened.|u 不发音|1|123|动作
grow|/ɡrəʊ/|v.|蓄（须）；生长|He has grown a beard.|过去式 grew|1|123|动作
beard|/bɪəd/|n.|胡须|He grew a beard.|与 moustache 区分|1|123|身体
during|/ˈdjʊərɪŋ/|prep.|在……期间|during the trip|英式含 /j/|1|123|语法词
famous|/ˈfeɪməs/|adj.|著名的|a famous actress|fame + ous|1|127|人物
actress|/ˈæktrəs/|n.|女演员|a famous actress|actor 对应男演员|1|127|人物
at least|/ət ˈliːst/|phr.|至少|She must be at least forty.|固定搭配|1|127|语法词
wave|/weɪv/|v.|挥手|She waved to me.|也可作名词「波浪」|1|129|动作
track|/træk/|n.|跑道；轨道|He was on the race track.|一词多义|1|129|场所
mile|/maɪl/|n.|英里|Seventy miles an hour.|1 英里约 1.6 公里|1|129|其他
speed limit|/ˈspiːd ˌlɪmɪt/|n.|限速|There is a speed limit.|合成名词|1|129|出行
dream|/driːm/|n./v.|梦|A pleasant dream.|过去式 dreamt / dreamed|1|137|其他
sign|/saɪn/|n.|标志；标牌|Didn't you see the sign?|g 不发音|1|129|物品
charge|/tʃɑːdʒ/|v.|指控；收费|He was charged with speeding.|一词多义|1|129|其他
sensational|/senˈseɪʃənl/|adj.|轰动的|Sensational news!|sensation + al|1|133|其他
report|/rɪˈpɔːt/|n./v.|报道|The latest report.|re + port|1|135|工作
phone|/fəʊn/|n.|电话|Is that you, John?|telephone 的缩写|1|139|物品
train|/treɪn/|n.|火车|Sally's first train ride.|ai 发 /eɪ/|1|141|出行
woods|/wʊdz/|n.|树林|a walk through the woods|常用复数|1|143|自然
`;

  var W2_RAW = `
private|/ˈpraɪvət/|adj.|私人的|A private conversation.|与 public 相对|2|1|其他
conversation|/ˌkɒnvəˈseɪʃn/|n.|谈话|I had a private conversation with him.|不可数/可数均可|2|1|其他
theatre|/ˈθɪətə/|n.|剧院|We went to the theatre last week.|英式拼写；美式 theater|2|1|场所
seat|/siːt/|n.|座位|I got a very good seat.|与 sit（坐）区分|2|1|物品
loudly|/ˈlaʊdli/|adv.|大声地|They were talking loudly.|loud + ly|2|1|语法词
angry|/ˈæŋɡri/|adj.|生气的|I got very angry.|anger 的形容词|2|1|其他
rudely|/ˈruːdli/|adv.|无礼地|He answered rudely.|rude + ly|2|1|语法词
attention|/əˈtenʃn/|n.|注意力|Pay attention, please.|pay attention to|2|1|其他
bear|/beə/|v.|忍受|I could not bear it.|过去式 bore；也指「熊」|2|1|动作
business|/ˈbɪznəs/|n.|生意；事务|It's none of your business.|busy 的名词，拼写易错|2|1|工作
until|/ənˈtɪl/|prep.|直到|I waited until noon.|与 till 同义|2|1|语法词
ring|/rɪŋ/|v.|（铃）响|The telephone rang.|过去式 rang / rung|2|2|动作
aunt|/ɑːnt/|n.|姑；姨|My aunt came to see me.|英式 /ɑːnt/|2|2|家庭
repeat|/rɪˈpiːt/|v.|重复|Could you repeat that, please?|re + peat|2|2|动作
send|/send/|v.|寄；送|Please send me a card.|过去式 sent|2|3|动作
postcard|/ˈpəʊstkɑːd/|n.|明信片|I sent a postcard to my friend.|post + card|2|3|物品
spoil|/spɔɪl/|v.|破坏；宠坏|The rain spoilt my holiday.|过去式 spoilt / spoiled|2|3|动作
museum|/mjuˈziːəm/|n.|博物馆|I visited the museum.|重音在 -se-|2|3|场所
public|/ˈpʌblɪk/|adj.|公共的|a public garden|反义 private|2|3|其他
friendly|/ˈfrendli/|adj.|友好的|The waiter was friendly.|名词 + ly，是形容词|2|3|人物
waiter|/ˈweɪtə/|n.|服务员|The waiter brought the menu.|wait + er|2|3|人物
lend|/lend/|v.|借出|He lent me a book.|lend sb. sth.；borrow 是借入|2|3|动作
decision|/dɪˈsɪʒn/|n.|决定|I made a decision.|make a decision|2|3|其他
whole|/həʊl/|adj.|整个的|the whole day|w 不发音；与 hole 同音|2|3|其他
single|/ˈsɪŋɡl/|adj.|单一的|not a single card|与 double 相对|2|3|其他
exciting|/ɪkˈsaɪtɪŋ/|adj.|令人兴奋的|An exciting trip.|-ing 修饰事物|2|4|其他
receive|/rɪˈsiːv/|v.|收到|I have just received a letter.|ei 发 /iː/，i 在 e 前除外规则有例外|2|4|动作
firm|/fɜːm/|n.|公司|He works for a big firm.|也可作形容词「坚定的」|2|4|工作
different|/ˈdɪfrənt/|adj.|不同的|They are quite different.|be different from|2|4|其他
centre|/ˈsentə/|n.|中心|in the centre of the town|英式拼写；美式 center|2|4|场所
abroad|/əˈbrɔːd/|adv.|在国外|He has gone abroad.|不加介词 to|2|4|出行
pigeon|/ˈpɪdʒɪn/|n.|鸽子|a pigeon message|ge 发 /dʒ/|2|5|动物
message|/ˈmesɪdʒ/|n.|消息|He sent a message.|双写 s|2|5|其他
cover|/ˈkʌvə/|v.|覆盖；走完（路程）|The bird covered the distance in three minutes.|一词多义|2|5|动作
distance|/ˈdɪstəns/|n.|距离|What is the distance?|dis + tance|2|5|其他
request|/rɪˈkwest/|n./v.|请求|a request for spare parts|request for sth.|2|5|其他
service|/ˈsɜːvɪs/|n.|服务；业务|The service is excellent.|serve 的名词|2|5|工作
beggar|/ˈbeɡə/|n.|乞丐|Percy Buttons is a beggar.|双写 g|2|6|人物
call|/kɔːl/|v.|拜访；呼叫|He calls at every house.|call at + 地点|2|6|动作
meal|/miːl/|n.|一餐|He always asks for a meal.|与 meat（肉）区分|2|6|饮食
detective|/dɪˈtektɪv/|n.|侦探|A detective was waiting at the airport.|detect + ive|2|7|人物
airport|/ˈeəpɔːt/|n.|机场|They arrived at the airport.|air + port|2|7|场所
expect|/ɪkˈspekt/|v.|期待；预料|They were expecting a parcel.|expect sb. to do|2|7|动作
valuable|/ˈvæljuəbl/|adj.|贵重的|a valuable parcel of diamonds|value + able|2|7|其他
parcel|/ˈpɑːsl/|n.|包裹|a parcel of diamonds|英式常用；美式 package|2|7|物品
diamond|/ˈdaɪəmənd/|n.|钻石|The parcel was full of diamonds.|重音在首音节|2|7|物品
steal|/stiːl/|v.|偷|Someone stole the diamonds.|过去式 stole，过去分词 stolen|2|7|动作
guard|/ɡɑːd/|n./v.|守卫|Two detectives kept guard.|keep guard 站岗|2|7|人物
precious|/ˈpreʃəs/|adj.|珍贵的|precious stones|与 valuable 近义|2|7|其他
competition|/ˌkɒmpəˈtɪʃn/|n.|比赛|a flower competition|compete 的名词|2|8|其他
neat|/niːt/|adj.|整洁的|The paths are neat.|ea 发 /iː/|2|8|其他
path|/pɑːθ/|n.|小路|a neat path|th 清音 /θ/|2|8|场所
wooden|/ˈwʊdn/|adj.|木制的|a wooden bridge|wood + en|2|8|其他
pool|/puːl/|n.|水池|a small pool|oo 发 /uː/|2|8|自然
crowd|/kraʊd/|n.|人群|A crowd of people gathered.|集合名词|2|9|人物
gather|/ˈɡæðə/|v.|聚集|People gathered in the square.|th 浊音 /ð/|2|9|动作
shout|/ʃaʊt/|v.|喊叫|Someone shouted my name.|ou 发 /aʊ/|2|9|动作
refuse|/rɪˈfjuːz/|v.|拒绝|He refused to answer.|refuse to do|2|9|动作
laugh|/lɑːf/|v.|笑|Everyone laughed.|gh 发 /f/|2|9|动作
musical|/ˈmjuːzɪkl/|adj.|音乐的|a musical instrument|music + al|2|10|其他
instrument|/ˈɪnstrəmənt/|n.|乐器；仪器|a musical instrument|重音在首音节|2|10|物品
recently|/ˈriːsntli/|adv.|最近|It was bought recently.|常与现在完成时连用|2|10|时间
damage|/ˈdæmɪdʒ/|v./n.|损坏|The clavichord was damaged.|不可数名词|2|10|动作
string|/strɪŋ/|n.|弦|Two of the strings were broken.|也可指「细绳」|2|10|物品
shock|/ʃɒk/|n./v.|震惊|It was a great shock.|be shocked 感到震惊|2|10|其他
allow|/əˈlaʊ/|v.|允许|We are not allowed to touch it.|allow sb. to do|2|10|动作
touch|/tʌtʃ/|v.|触摸|Do not touch it.|ou 发 /ʌ/|2|10|动作
deserve|/dɪˈzɜːv/|v.|应得|One good turn deserves another.|deserve + n. / to do|2|11|动作
lawyer|/ˈlɔːjə/|n.|律师|He is a lawyer.|law + yer|2|11|人物
salary|/ˈsæləri/|n.|薪水|He earns a good salary.|与 wage（时薪）区分|2|11|工作
immediately|/ɪˈmiːdiətli/|adv.|立即|He paid me immediately.|immediate + ly|2|11|时间
luck|/lʌk/|n.|运气|Goodbye and good luck.|不可数|2|12|其他
captain|/ˈkæptɪn/|n.|船长|Captain Alison.|也可指机长、上尉|2|12|人物
sail|/seɪl/|v.|航行|We will sail from Portsmouth.|与 sale 同音|2|12|动作
harbour|/ˈhɑːbə/|n.|港口|We will meet him at the harbour.|英式拼写；美式 harbor|2|12|场所
proud|/praʊd/|adj.|自豪的|We are proud of him.|be proud of|2|12|其他
important|/ɪmˈpɔːtnt/|adj.|重要的|an important meeting|重音在 -por-|2|12|其他
group|/ɡruːp/|n.|团体；组合|a group of pop singers|集合名词|2|13|人物
performance|/pəˈfɔːməns/|n.|演出|They will give five performances.|perform + ance|2|13|其他
occasion|/əˈkeɪʒn/|n.|场合|on this occasion|双写 c|2|13|其他
lift|/lɪft/|n.|搭便车|I asked him for a lift.|英式也指电梯|2|14|出行
reply|/rɪˈplaɪ/|v./n.|回答|I replied in English.|第三人称 replies|2|14|动作
language|/ˈlæŋɡwɪdʒ/|n.|语言|Do you speak any foreign languages?|拼写注意 -gua-|2|14|其他
journey|/ˈdʒɜːni/|n.|旅程|The journey was very long.|与 trip 区分|2|14|出行
nervous|/ˈnɜːvəs/|adj.|紧张的|I felt nervous.|nerve + ous|2|15|其他
secretary|/ˈsekrətri/|n.|秘书|The secretary told me the news.|英式读音省略音节|2|15|人物
afford|/əˈfɔːd/|v.|负担得起|I could not afford to pay.|afford to do|2|15|动作
weak|/wiːk/|adj.|虚弱的；弱的|His voice was weak.|与 week 同音|2|15|其他
interrupt|/ˌɪntəˈrʌpt/|v.|打断|Do not interrupt me.|inter + rupt|2|15|动作
polite|/pəˈlaɪt/|adj.|礼貌的|a polite request|反义 rude|2|16|其他
park|/pɑːk/|v.|停车|You cannot park here.|parking 停车|2|16|动作
traffic|/ˈtræfɪk/|n.|交通|traffic police|不可数|2|16|出行
area|/ˈeəriə/|n.|地区|This is a no parking area.|重音在首音节|2|16|场所
reminder|/rɪˈmaɪndə/|n.|提示；提醒物|The note is a reminder.|remind + er|2|16|物品
obey|/əˈbeɪ/|v.|服从|You must obey the sign.|obey the rules|2|16|动作
stage|/steɪdʒ/|n.|舞台|She appeared on the stage.|a 发 /eɪ/|2|17|场所
bright|/braɪt/|adj.|鲜艳的；明亮的|in bright colours|igh 发 /aɪ/|2|17|其他
stocking|/ˈstɒkɪŋ/|n.|长筒袜|bright orange stockings|常用复数|2|17|衣物
pub|/pʌb/|n.|小酒馆|He often goes to the pub.|public house 缩写|2|18|场所
landlord|/ˈlændlɔːd/|n.|店主；房东|The landlord looked at him.|land + lord|2|18|人物
bill|/bɪl/|n.|账单|He asked for the bill.|也可指钞票（美式）|2|18|其他
pity|/ˈpɪti/|n.|遗憾|What a pity!|固定感叹句|2|19|其他
exclaim|/ɪkˈskleɪm/|v.|惊呼|"What a pity!" I exclaimed.|ex + claim|2|19|动作
return|/rɪˈtɜːn/|v.|返回|They returned immediately.|re + turn|2|19|动作
fisherman|/ˈfɪʃəmən/|n.|钓鱼人|A fisherman was sitting by the river.|复数 fishermen|2|20|人物
waste|/weɪst/|v.|浪费|I am not wasting my time.|waste time doing|2|20|动作
realize|/ˈriːəlaɪz/|v.|意识到|I realized that it was useless.|英式也拼 realise|2|20|动作
reason|/ˈriːzn/|n.|原因|For this reason|the reason for|2|21|其他
determined|/dɪˈtɜːmɪnd/|adj.|下定决心的|He is determined to leave.|be determined to do|2|21|其他
age|/eɪdʒ/|n.|年龄；时代|at the age of fourteen|at the age of|2|22|其他
throw|/θrəʊ/|v.|扔|She threw the bottle into the sea.|过去式 threw|2|22|动作
complete|/kəmˈpliːt/|adj./v.|完整的；完成|The house was completed.|重音在 -plete|2|23|其他
modern|/ˈmɒdn/|adj.|现代的|a modern house|反义 ancient|2|23|其他
strange|/streɪndʒ/|adj.|奇怪的|It looked strange.|a 发 /eɪ/|2|23|其他
district|/ˈdɪstrɪkt/|n.|区|in a quiet district|行政区划分|2|23|场所
upset|/ʌpˈset/|adj.|心烦的|The manager was upset.|重音在第二音节|2|24|其他
sympathetic|/ˌsɪmpəˈθetɪk/|adj.|同情的|He was sympathetic.|sympathy 的形容词|2|24|其他
complain|/kəmˈpleɪn/|v.|抱怨|He complained about the weather.|complain about|2|24|动作
contain|/kənˈteɪn/|v.|包含|The wallet contained £100.|con + tain|2|24|动作
honesty|/ˈɒnəsti/|n.|诚实|I was impressed by his honesty.|h 不发音|2|24|其他
railway|/ˈreɪlweɪ/|n.|铁路|a railway station|rail + way|2|25|出行
foreigner|/ˈfɒrənə/|n.|外国人|He was a foreigner.|foreign + er|2|25|人物
wonder|/ˈwʌndə/|v.|想知道|I wonder why.|也可作名词「奇迹」|2|25|动作
critic|/ˈkrɪtɪk/|n.|评论家|The best art critics.|与 critique 区分|2|26|人物
pretend|/prɪˈtend/|v.|假装|I pretended to understand.|pretend to do|2|26|动作
pattern|/ˈpætn/|n.|图案；模式|The pattern was beautiful.|双写 t|2|26|其他
curtain|/ˈkɜːtn/|n.|窗帘|She hung the curtain.|注意 -tain 读 /tn/|2|26|家居
material|/məˈtɪəriəl/|n.|材料|What material is it made of?|be made of|2|26|其他
appreciate|/əˈpriːʃieɪt/|v.|欣赏；感激|I appreciate your help.|后接名词或动名词|2|26|动作
notice|/ˈnəʊtɪs/|v.|注意到|Did you notice anything unusual?|notice sb. do / doing|2|26|动作
whether|/ˈweðə/|conj.|是否|I wonder whether it is real.|与 weather 同音|2|26|语法词
tent|/tent/|n.|帐篷|They put up a tent.|put up a tent 搭帐篷|2|27|物品
field|/fiːld/|n.|田地|The field was wet.|ie 发 /iː/|2|27|自然
smell|/smel/|v.|闻起来|The food smelt good.|系动词，后接形容词|2|27|动作
campfire|/ˈkæmpfaɪə/|n.|篝火|They sat round the campfire.|camp + fire|2|27|物品
creep|/kriːp/|v.|爬行；蹑手蹑脚|He crept into the tent.|过去式 crept|2|27|动作
comfortable|/ˈkʌmftəbl/|adj.|舒适的|The sleeping bag was comfortable.|注意读音省略音节|2|27|其他
stream|/striːm/|n.|小溪|a small stream|ea 发 /iː/|2|27|自然
ancient|/ˈeɪnʃənt/|adj.|古代的|an ancient myth|重音在首音节|2|28|其他
myth|/mɪθ/|n.|神话|an ancient Greek myth|th 清音 /θ/|2|28|其他
effect|/ɪˈfekt/|n.|效果|The sign has no effect.|have an effect on|2|28|其他
plough|/plaʊ/|v.|犁（地）|The field had been ploughed.|ough 发 /aʊ/，gh 不发音|2|29|动作
lonely|/ˈləʊnli/|adj.|偏僻的；孤独的|a lonely village|lone + ly|2|29|其他
roof|/ruːf/|n.|屋顶|The roof of the house.|复数 roofs|2|29|家居
block|/blɒk/|n.|街区；大楼|a block of flats|英式指公寓楼|2|29|场所
desert|/ˈdezət/|n.|沙漠|The desert was empty.|注意与 dessert（甜点）区分|2|29|自然
pole|/pəʊl/|n.|（南、北）极|over the South Pole|o 发 /əʊ/|2|43|场所
flight|/flaɪt/|n.|飞行；航班|The flight was smooth.|igh 发 /aɪ/|2|43|出行
explorer|/ɪkˈsplɔːrə/|n.|探险家|The explorer took photographs.|explore + r|2|43|人物
serious|/ˈsɪəriəs/|adj.|严重的|There was a serious problem.|重音在首音节|2|43|其他
crash|/kræʃ/|v./n.|坠毁；碰撞|The plane crashed.|也可指车祸|2|43|动作
sack|/sæk/|n.|麻袋|a sack of flour|与 bag 近义|2|44|物品
clear|/klɪə/|v./adj.|清理；清晰的|Clear the path.|也可作形容词|2|44|动作
strap|/stræp/|n.|带子|The strap broke.|也可作动词捆绑|2|44|物品
possession|/pəˈzeʃn/|n.|所有物|all his possessions|常用复数|2|44|其他
breath|/breθ/|n.|呼吸|out of breath|th 清音；动词是 breathe|2|44|身体
mend|/mend/|v.|修补|Can you mend it?|与 repair 近义|2|45|动作
conscience|/ˈkɒnʃəns/|n.|良心|a clear conscience|拼写注意 -science|2|45|其他
wallet|/ˈwɒlɪt/|n.|钱包|He found a wallet.|英式常指男式钱包|2|45|物品
savings|/ˈseɪvɪŋz/|n.|存款|all his savings|恒用复数|2|45|其他
villager|/ˈvɪlɪdʒə/|n.|村民|The villagers helped him.|village + r|2|45|人物
occur|/əˈkɜː/|v.|发生|It occurred to me that...|双写 r 加 ed|2|46|动作
astonish|/əˈstɒnɪʃ/|v.|使惊讶|I was astonished.|be astonished at|2|46|动作
pile|/paɪl/|n.|堆|a pile of boxes|a pile of|2|46|其他
goods|/ɡʊdz/|n.|货物|The goods were unloaded.|恒用复数|2|46|其他
discover|/dɪˈskʌvə/|v.|发现|They discovered the truth.|dis + cover|2|46|动作
admit|/ədˈmɪt/|v.|承认|He admitted his mistake.|admit doing|2|46|动作
confine|/kənˈfaɪn/|v.|限制|He was confined to the room.|confine to|2|46|动作
ghost|/ɡəʊst/|n.|鬼|A thirsty ghost.|gh 发 /ɡ/|2|47|其他
haunt|/hɔːnt/|v.|（鬼）出没|The house is haunted.|au 发 /ɔː/|2|47|动作
suggest|/səˈdʒest/|v.|建议|He suggested selling the house.|suggest doing，不用 to do|2|47|动作
shake|/ʃeɪk/|v.|摇动|He shook his head.|过去式 shook|2|48|动作
accept|/əkˈsept/|v.|接受|I accepted the invitation.|与 receive（收到）区分|2|48|动作
nod|/nɒd/|v.|点头|He nodded and smiled.|双写 d 加 ed|2|48|动作
meanwhile|/ˈmiːnwaɪl/|adv.|与此同时|Meanwhile, the soup was ready.|mean + while|2|48|时间
mattress|/ˈmætrəs/|n.|床垫|The end of a dream (mattress).|双写 t、s|2|49|家居
gust|/ɡʌst/|n.|一阵风|A gust of wind|a gust of|2|49|天气
smash|/smæʃ/|v.|摔碎|The bed was smashed to pieces.|smash to pieces|2|49|动作
miraculously|/mɪˈrækjələsli/|adv.|奇迹般地|Miraculously, he was unhurt.|miracle 的副词|2|49|语法词
unhurt|/ʌnˈhɜːt/|adj.|未受伤的|He was unhurt.|un- + hurt|2|49|健康
glance|/ɡlɑːns/|v.|瞥一眼|He glanced at the clock.|glance at|2|50|动作
excursion|/ɪkˈskɜːʃn/|n.|远足|I went on an excursion.|go on an excursion|2|50|出行
view|/vjuː/|n.|景色|The view was wonderful.|也可指「观点」|2|50|其他
reward|/rɪˈwɔːd/|n.|奖赏|a reward for virtue|reward for|2|51|其他
virtue|/ˈvɜːtʃuː/|n.|美德|Reward for virtue.|与 virtual 区分|2|51|其他
diet|/ˈdaɪət/|n.|节食；饮食|He went on a diet.|go on a diet|2|51|健康
forbid|/fəˈbɪd/|v.|禁止|The doctor forbade him to eat it.|过去式 forbade|2|51|动作
embarrass|/ɪmˈbærəs/|v.|使窘迫|He was embarrassed.|双写 r、s|2|51|动作
strict|/strɪkt/|adj.|严格的|a strict diet|be strict with sb.|2|51|其他
occasionally|/əˈkeɪʒnəli/|adv.|偶尔|He occasionally eats chocolate.|occasion + al + ly|2|51|语法词
temporarily|/ˈtemprərəli/|adv.|暂时地|The carpet was temporarily moved.|temporary 的副词|2|52|语法词
inch|/ɪntʃ/|n.|英寸|a few inches|1 英寸约 2.54 厘米|2|52|其他
space|/speɪs/|n.|空间|There is not much space.|不可数|2|52|其他
actually|/ˈæktʃuəli/|adv.|实际上|Actually, it is quite big.|actual + ly|2|52|语法词
fireman|/ˈfaɪəmən/|n.|消防员|The firemen examined the wires.|复数 firemen|2|53|人物
cause|/kɔːz/|n./v.|原因；引起|What caused the fire?|the cause of|2|53|其他
examine|/ɪɡˈzæmɪn/|v.|检查|They examined the remains.|examination 的动词|2|53|动作
accidentally|/ˌæksɪˈdentli/|adv.|意外地|The wire was accidentally damaged.|accident + al + ly|2|53|语法词
remains|/rɪˈmeɪnz/|n.|残骸|the remains of the wire|恒用复数|2|53|其他
wire|/ˈwaɪə/|n.|电线|a broken wire|与 fire 押韵|2|53|物品
solve|/sɒlv/|v.|解决|They solved the mystery.|solve a problem / mystery|2|53|动作
mystery|/ˈmɪstri/|n.|谜|The mystery was solved.|复数 mysteries|2|53|其他
snatch|/snætʃ/|v.|夺走|The bird snatched the bag.|snatch sth. from sb.|2|53|动作
sticky|/ˈstɪki/|adj.|粘的|Sticky fingers.|stick + y|2|54|其他
pastry|/ˈpeɪstri/|n.|面点|She was mixing pastry.|与 past 区分|2|54|饮食
annoying|/əˈnɔɪɪŋ/|adj.|恼人的|It was annoying.|-ing 修饰事物|2|54|其他
receiver|/rɪˈsiːvə/|n.|听筒|He picked up the receiver.|receive + r|2|54|物品
dismay|/dɪsˈmeɪ/|n.|沮丧|To my dismay|to one's dismay|2|54|其他
persuade|/pəˈsweɪd/|v.|说服|I persuaded him to help.|persuade sb. to do|2|54|动作
gold|/ɡəʊld/|n.|黄金|a gold mine|o 发 /əʊ/|2|55|物品
mine|/maɪn/|n.|矿|a gold mine|也可作物主代词|2|55|场所
invention|/ɪnˈvenʃn/|n.|发明|a new invention|invent + ion|2|55|其他
detect|/dɪˈtekt/|v.|探测|The machine detects gold.|detect + ive → detective|2|55|动作
bury|/ˈberi/|v.|埋藏|The treasure was buried.|读音 /ˈberi/，拼写易错|2|55|动作
cave|/keɪv/|n.|洞穴|They searched the cave.|a 发 /eɪ/|2|55|自然
entrance|/ˈentrəns/|n.|入口|the entrance to the cave|entrance to|2|55|场所
thoroughly|/ˈθʌrəli/|adv.|彻底地|They searched thoroughly.|thorough + ly|2|55|语法词
confident|/ˈkɒnfɪdənt/|adj.|有信心的|They were confident.|be confident of|2|55|其他
value|/ˈvæljuː/|n.|价值|The value of the find.|也可作动词「重视」|2|55|其他
reveal|/rɪˈviːl/|v.|揭示|The truth was revealed.|reveal sth. to sb.|2|55|动作
burst|/bɜːst/|v.|爆裂|The tyre burst.|过去式仍是 burst|2|56|动作
average|/ˈævərɪdʒ/|n./adj.|平均|an average speed of...|on average 平均而言|2|56|其他
footstep|/ˈfʊtstep/|n.|脚步声|He heard footsteps.|foot + step|2|56|其他
jeans|/dʒiːnz/|n.|牛仔裤|a pair of jeans|恒用复数|2|57|衣物
hesitate|/ˈhezɪteɪt/|v.|犹豫|She did not hesitate.|hesitate to do|2|57|动作
scornfully|/ˈskɔːnfəli/|adv.|轻蔑地|She looked at him scornfully.|scorn + ful + ly|2|57|语法词
punish|/ˈpʌnɪʃ/|v.|惩罚|He was punished.|punish sb. for sth.|2|57|动作
fur|/fɜː/|n.|毛皮|a fur coat|与 far 区分|2|57|物品
eager|/ˈiːɡə/|adj.|急切的|She was eager to help.|be eager to do|2|57|其他
blessing|/ˈblesɪŋ/|n.|福气|a blessing in disguise|固定搭配|2|58|其他
disguise|/dɪsˈɡaɪz/|n./v.|伪装|a blessing in disguise|in disguise 伪装着|2|58|其他
possess|/pəˈzes/|v.|拥有|The house is possessed by a ghost.|possession 的动词|2|58|动作
cursed|/kɜːst/|adj.|被诅咒的|a cursed tree|curse + d|2|58|其他
increase|/ɪnˈkriːs/|v.|增加|The number has increased.|名词重音在首音节|2|58|动作
vicar|/ˈvɪkə/|n.|教区牧师|The vicar asked for help.|英式教会用语|2|58|人物
source|/sɔːs/|n.|来源|a source of income|与 sauce 同音|2|58|其他
income|/ˈɪnkʌm/|n.|收入|a small income|in + come|2|58|工作
curiosity|/ˌkjʊəriˈɒsəti/|n.|好奇心|out of curiosity|curious 的名词|2|59|其他
fortune-teller|/ˈfɔːtʃən ˌtelə/|n.|算命人|She visited a fortune-teller.|fortune + teller|2|60|人物
intend|/ɪnˈtend/|v.|打算|I intend to stay.|intend to do|2|60|动作
telescope|/ˈtelɪskəʊp/|n.|望远镜|Trouble with the Hubble telescope.|tele（远）+ scope（看）|2|61|物品
launch|/lɔːntʃ/|v.|发射|The telescope was launched.|也可指「发起」|2|61|动作
faulty|/ˈfɔːlti/|adj.|有故障的|a faulty camera|fault + y|2|61|其他
astronaut|/ˈæstrənɔːt/|n.|宇航员|The astronauts will repair it.|astro（星）+ naut（航行）|2|61|人物
distant|/ˈdɪstənt/|adj.|遥远的|distant galaxies|distance 的形容词|2|61|其他
galaxy|/ˈɡæləksi/|n.|星系|distant galaxies|复数 galaxies|2|61|自然
universe|/ˈjuːnɪvɜːs/|n.|宇宙|the whole universe|uni（一）+ verse|2|61|自然
control|/kənˈtrəʊl/|n./v.|控制|out of control|out of control 失控|2|62|其他
spray|/spreɪ/|v.|喷洒|They sprayed water on the hill.|spray sth. on|2|62|动作
quantity|/ˈkwɒntəti/|n.|数量|a large quantity of|a quantity of|2|62|其他
authority|/ɔːˈθɒrəti/|n.|当局；权威|the local authorities|常用复数指当局|2|62|人物
seed|/siːd/|n.|种子|They planted seeds.|与 see 的过去式 saw 区分|2|62|自然
century|/ˈsentʃəri/|n.|世纪|in the 21st century|cent（百）+ ury|2|62|时间
patch|/pætʃ/|n.|小块|blackened patches|也可指补丁|2|62|其他
speech|/spiːtʃ/|n.|演讲|She made a speech.|make a speech|2|63|其他
tunnel|/ˈtʌnl/|n.|隧道|The Channel Tunnel.|双写 n|2|64|场所
should|/ʃʊd/|modal v.|应该|You should have told me.|should have done 表本该做|2|65|语法词
circus|/ˈsɜːkəs/|n.|马戏团|Jumbo was from the circus.|重音在首音节|2|65|场所
hive|/haɪv/|n.|蜂箱|Sweet as honey from a hive.|i 发 /aɪ/|2|66|物品
volcano|/vɒlˈkeɪnəʊ/|n.|火山|Volcanoes can be active.|复数 volcanoes|2|67|自然
persistent|/pəˈsɪstənt/|adj.|坚持不懈的|He was persistent.|persist + ent|2|68|其他
bull|/bʊl/|n.|公牛|Red for danger — the bull charged.|oo 发 /ʊ/|2|70|动物
signal|/ˈsɪɡnəl/|n.|信号|an SOS signal|sign + al|2|75|其他
fool|/fuːl/|n.|傻瓜；愚人|April Fools' Day.|oo 发 /uː/|2|76|人物
operation|/ˌɒpəˈreɪʃn/|n.|手术|a successful operation|operate + ion|2|77|健康
cigarette|/ˌsɪɡəˈret/|n.|香烟|The last one? (a cigarette)|重音在词尾|2|78|物品
palace|/ˈpæləs/|n.|宫殿|The Crystal Palace.|重音在首音节|2|80|场所
prisoner|/ˈprɪznə/|n.|囚犯|The prisoner escaped.|prison + er|2|81|人物
monster|/ˈmɒnstə/|n.|怪物|Monster or fish?|重音在首音节|2|82|其他
election|/ɪˈlekʃn/|n.|选举|After the elections.|elect + ion|2|83|其他
strike|/straɪk/|n./v.|罢工|The busmen are on strike.|on strike 在罢工|2|84|工作
pupil|/ˈpjuːpl/|n.|学生|Never too old to learn — a pupil.|英式指中小学生|2|85|人物
speedboat|/ˈspiːdbəʊt/|n.|快艇|Out of control (a speedboat).|speed + boat|2|86|出行
alibi|/ˈælɪbaɪ/|n.|不在场证明|A perfect alibi.|拉丁语借词|2|87|其他
ladder|/ˈlædə/|n.|梯子|He climbed the ladder.|双写 d|2|92|物品
statue|/ˈstætʃuː/|n.|雕像|A noble gift — the Statue of Liberty.|注意 -tue 读 /tʃuː/|2|93|场所
champion|/ˈtʃæmpiən/|n.|冠军|Future champions.|重音在首音节|2|94|人物
ambassador|/æmˈbæsədə/|n.|大使|A fantasy — the ambassador.|双写 s|2|95|人物
festival|/ˈfestəvl/|n.|节日|The dead return — a festival.|重音在首音节|2|96|其他
`;

  function parseWords(raw, book) {
    return raw.trim().split('\n').map(function (line) {
      var p = line.trim().split('|');
      if (p.length < 9) return null;
      return {
        id: 'w' + book + '_' + p[0].replace(/[^a-z]/gi, ''),
        en: p[0], ipa: p[1], pos: p[2], cn: p[3], example: p[4],
        tip: p[5], book: book, lesson: p[7], scene: p[8],
        posGroup: p[2].replace(/\./g, '').trim()
      };
    }).filter(Boolean);
  }

  /* ---------------- 核心句型（含语法解析与拓展变体） ---------------- */
  var PATTERNS = [
    { id: 'isthis', en: 'Is this your ...?', cn: '这是你的……吗？',
      analysis: '一般疑问句：把 be 动词 is 提到句首，主语 this 跟在后面。回答用 Yes, it is. / No, it isn\'t. 注意回答时用 it 代替 this，避免重复。',
      variants: ['Is this your handbag? — Yes, it is.', 'Is that your coat? — No, it isn\'t.', 'Are these your books? — Yes, they are.'],
      example: 'Is this your handbag?', lesson: 'L1 / L3 / L11' },
    { id: 'thisis', en: 'This is ... / Nice to meet you.', cn: '这位是……／很高兴认识你。',
      analysis: '介绍他人用 This is + 人名，不用 He/She is。初次见面说 Nice to meet you.，回应同样一句；熟人见面说 How are you?',
      variants: ['This is Miss Sophie Dupont.', 'This is my friend, Tom.', 'Nice to meet you. — Nice to meet you, too.'],
      example: 'This is Miss Sophie Dupont.', lesson: 'L5 / L17' },
    { id: 'areyou', en: 'Are you a ...? / What\'s your job?', cn: '你是……吗？／你做什么工作？',
      analysis: 'be 动词一般疑问句：主语 you 配 are。问职业有两种说法：What is your job? 或 What do you do? 回答用 I am a/an + 职业，元音前用 an。',
      variants: ['Are you a teacher? — No, I am not.', 'What is your job? — I am an engineer.', 'What nationality are you? — I am Chinese.'],
      example: 'Are you a teacher?', lesson: 'L7' },
    { id: 'howare', en: 'How are you today?', cn: '你今天好吗？',
      analysis: '问候近况的固定句型。回答 I am very well, thank you. 这里 well 指身体健康，不要说 I am very good。反问对方用 And you?',
      variants: ['How are you today? — I am fine, thanks.', 'How is your father? — He is very well.', 'And you? — I am well, too.'],
      example: 'How are you today?', lesson: 'L9' },
    { id: 'whichone', en: 'Which one? / Which ones?', cn: '哪一个？／哪几个？',
      analysis: 'which 用来在有限范围内选择。one / ones 代替前面提过的名词，单数用 one，复数用 ones。回答常用 The + 颜色/方位 + one。',
      variants: ['Give me a book, please. — Which one? This one?', 'Which glasses? — The ones on the shelf.', 'Which book do you want? — The red one.'],
      example: 'Which book? — This one.', lesson: 'L21 / L23' },
    { id: 'whose', en: 'Whose is this? / It belongs to ...', cn: '这是谁的？／它属于……',
      analysis: 'whose 询问所属关系，后面可直接跟名词（Whose case is this?）或单独用（Whose is this?）。回答用名词所有格或 belong to + 人。belong to 没有被动语态。',
      variants: ['Whose is this case? — It is mine.', 'It belongs to me. = It is my case.', 'Whose are these? — They are hers.'],
      example: 'Whose case is it? — It belongs to me.', lesson: 'L97' },
    { id: 'thereis', en: 'There is / There are ...', cn: '某处有……',
      analysis: 'there be 表示「存在」，be 的单复数由后面第一个名词决定（就近原则）。否定用 There isn\'t / aren\'t，疑问把 be 提前。不要和 have（拥有）混用。',
      variants: ['There is a table in the room.', 'There are some books on the shelf.', 'Is there a refrigerator in the kitchen? — Yes, there is.'],
      example: 'There is a small table near the window.', lesson: 'L25 / L27 / L35' },
    { id: 'thereare', en: 'There are ... on / in / near ...', cn: '……上有……',
      analysis: 'there are + 复数名词 + 地点介词短语。in（在里面）、on（接触表面）、near（附近）、under（正下方）、between（两者之间）要分清。',
      variants: ['There are two armchairs in the living room.', 'There are some pictures on the wall.', 'There is a cat under the tree.'],
      example: 'There are two chairs beside the table.', lesson: 'L27' },
    { id: 'imperative', en: 'Open the window, please. / Don\'t ...', cn: '请打开窗。／别……',
      analysis: '祈使句省略主语 you，直接用动词原形。否定形式在句首加 Don\'t（= Do not）。加 please 更礼貌，可放句首或句尾。',
      variants: ['Come in, please.', 'Don\'t drop it!', 'Please put the clothes in the wardrobe.'],
      example: 'Open the window, please.', lesson: 'L29 / L39 / L43' },
    { id: 'whereis', en: 'Where is / Where are ...?', cn: '……在哪里？',
      analysis: 'where 问地点，be 动词随主语单复数变化。回答用方位介词短语：in / on / under / near / in the middle of。',
      variants: ['Where is Sally? — She is in the garden.', 'Where are the children? — They are in the park.', 'Where is the key? — It is on the desk.'],
      example: 'Where is Sally?', lesson: 'L31' },
    { id: 'presentcontinuous', en: '主语 + be + V-ing', cn: '正在做某事',
      analysis: '现在进行时表示此刻正在发生：am / is / are + 动词 -ing。一般加 -ing；以不发音 e 结尾去 e（make→making）；重读闭音节双写末字母（run→running, swim→swimming）。',
      variants: ['The sun is shining.', 'She is typing a letter.', 'They are walking over the bridge.'],
      example: 'The children are playing in the garden.', lesson: 'L33 / L31' },
    { id: 'goingto', en: 'be going to + 动词原形', cn: '打算做某事',
      analysis: '表示计划或打算。be 随主语变化，to 后面永远接动词原形。否定在 be 后加 not：I am not going to paint it.',
      variants: ['I am going to make a bookcase.', 'What are you going to do? — I am going to paint it.', 'She is not going to come.'],
      example: 'I am going to make a bookcase.', lesson: 'L37' },
    { id: 'can', en: 'Can you ...? / I can / I can\'t', cn: '你能……吗？／我能／我不能',
      analysis: '情态动词 can 后接动词原形，无人称变化（不加 -s）。疑问把 can 提前，否定 can\'t / cannot。表示能力或请求。',
      variants: ['Can you type this letter? — Yes, I can.', 'I can\'t read his handwriting.', 'Can I help you?'],
      example: 'Can you come here a minute?', lesson: 'L45 / L65' },
    { id: 'doyoulike', en: 'Do you like ...? / Would you like ...?', cn: '你喜欢……吗？／想要……吗？',
      analysis: 'Do you like 问长期喜好，后接名词或动名词；Would you like 是礼貌地提供/邀请，后接名词或 to do。两者不能混用。',
      variants: ['Do you like coffee? — Yes, I do.', 'Would you like a cup of tea? — Yes, please.', 'Do you like reading?'],
      example: 'Would you like a cup of coffee?', lesson: 'L47' },
    { id: 'doyouwant', en: 'Do you want any ...? / I want some ...', cn: '你要……吗？／我要一些……',
      analysis: 'some 常用于肯定句，any 常用于疑问和否定句。但表示请求、邀请并期待肯定回答时，疑问句也用 some（Would you like some tea?）。',
      variants: ['Do you want any meat? — Yes, please.', 'I want some envelopes, please.', 'Is that all? — That is all, thank you.'],
      example: 'Do you want any sugar?', lesson: 'L49 / L59' },
    { id: 'comesfrom', en: 'Where do you come from?', cn: '你来自哪里？',
      analysis: 'come from 表籍贯。疑问句借助助动词 do / does，第三人称单数用 does，后面动词还原为原形。也可说 Where are you from?',
      variants: ['Where do you come from? — I come from England.', 'Where does he come from? — He comes from Greece.', 'What is the climate like in your country?'],
      example: 'Where do you come from?', lesson: 'L51' },
    { id: 'comparison', en: '比较级 + than', cn: '比……更……',
      analysis: '单音节形容词加 -er（cold→colder），多音节前加 more（interesting→more interesting）。比较对象用 than 连接。不规则：good→better, bad→worse。',
      variants: ['It is colder than yesterday.', 'The north is wetter than the south.', 'This model is more expensive than that one.'],
      example: 'This book is more interesting than that one.', lesson: 'L53 / L105' },
    { id: 'simplepresent', en: '主语 + 动词原形 / -s', cn: '一般现在时',
      analysis: '表示习惯、经常性动作。第三人称单数动词加 -s/-es（live→lives, go→goes, watch→watches）。否定和疑问借助 do / does，does 后动词用原形。常与 always / usually / sometimes / every day 连用。',
      variants: ['The Sawyers live at 87 King Street.', 'She does the housework every day.', 'Does he go to school by bus? — Yes, he does.'],
      example: 'They usually watch television in the evening.', lesson: 'L55 / L57' },
    { id: 'pastbe', en: 'was / were', cn: '一般过去时的 be 动词',
      analysis: 'am / is 的过去式是 was，are 的过去式是 were。否定 was not (wasn\'t) / were not (weren\'t)。常与 yesterday / last week / ago 等过去时间状语连用。',
      variants: ['I was at the weekend house.', 'They were absent on Monday.', 'Was he at the race? — Yes, he was.'],
      example: 'We were at the car race.', lesson: 'L67 / L69' },
    { id: 'simplepast', en: '主语 + 动词过去式', cn: '一般过去时',
      analysis: '表示过去发生并已结束的动作。规则动词加 -ed；不规则动词需单独记（go→went, buy→bought, see→saw）。否定与疑问用 did，did 后动词还原原形。',
      variants: ['He telephoned me yesterday.', 'I bought these shoes a month ago.', 'Did you see the film? — Yes, I did.'],
      example: 'He smiled pleasantly and went away.', lesson: 'L71 / L75 / L87' },
    { id: 'pastask', en: 'Can you tell me the way to ...?', cn: '请问去……怎么走？',
      analysis: '问路的礼貌句型。回答常用 Go along ... / Turn left / Turn right / It is on your left。情态动词 can 使语气更委婉。',
      variants: ['Can you tell me the way to King Street?', 'Go straight on and turn left.', 'How can I get to the station?'],
      example: 'Excuse me, can you tell me the way to King Street?', lesson: 'L73' },
    { id: 'havehas', en: 'have / has got', cn: '有；患（病）',
      analysis: '英式口语常用 have got / has got 表示拥有或身体状况。第三人称单数用 has got。否定 haven\'t / hasn\'t got，疑问把 have/has 提前。病痛前加 a：have a cold / a headache。',
      variants: ['I have got a bad cold.', 'She has got a temperature.', 'Have you got any small change?'],
      example: 'He has got toothache.', lesson: 'L61 / L113' },
    { id: 'must', en: 'must + 动词原形', cn: '必须……',
      analysis: 'must 表示说话人认为必须做，后接动词原形，无人称变化。否定 must not (mustn\'t) 表示「禁止」，而「不必」要用 needn\'t / don\'t have to。',
      variants: ['You must stay in bed.', 'You mustn\'t smoke here.', 'Must I finish it today? — No, you needn\'t.'],
      example: 'You must see a doctor.', lesson: 'L63 / L125' },
    { id: 'presentperfect', en: 'have / has + 过去分词', cn: '现在完成时',
      analysis: '表示过去动作对现在造成的影响或经历。结构 have/has + 过去分词。常与 just / already / yet / ever / never / since / for 连用。have been to 表示「去过」，have gone to 表示「去了还没回」。',
      variants: ['I have already had lunch.', 'Have you ever been to Paris? — No, I have never been there.', 'He has lived here since 1998.'],
      example: 'Have you just been to the cinema?', lesson: 'L83 / L85' },
    { id: 'will', en: 'will + 动词原形', cn: '一般将来时',
      analysis: '表示将来发生的动作或临时决定。will 后接动词原形，所有人称不变。否定 won\'t，疑问把 will 提前。常与 tomorrow / next week / soon 连用。',
      variants: ['He will return next week.', 'I will write to you soon.', 'Will you be at home tomorrow? — Yes, I will.'],
      example: 'Our new neighbour will arrive tomorrow.', lesson: 'L91 / L93' },
    { id: 'tooenough', en: 'too + adj. / adj. + enough', cn: '太……／足够……',
      analysis: 'too 表示「过分、达不到目的」，放在形容词前；enough 表示「足够」，必须放在形容词后面。too ... to do 意为「太……以至于不能」。',
      variants: ['It is too small for me.', 'The questions were easy enough.', 'He is too young to go to school alone.'],
      example: 'This dress is too small.', lesson: 'L103 / L107' },
    { id: 'superlative', en: 'the + 最高级', cn: '最……',
      analysis: '三者及以上比较用最高级：单音节加 -est，多音节前加 most，前面通常加 the。范围用 in / of 短语。不规则：good→best, bad→worst。',
      variants: ['It is the most expensive model in the shop.', 'This is the cheapest one.', 'He is the tallest boy in our class.'],
      example: 'The most expensive model.', lesson: 'L111' },
    { id: 'pastcontinuous', en: 'was / were + V-ing', cn: '过去进行时',
      analysis: '表示过去某一时刻正在进行的动作，常与 when / while 引导的过去时短动作搭配：长动作用过去进行时，短动作用一般过去时。',
      variants: ['They were having breakfast when the telephone rang.', 'While I was cooking, he was reading.', 'What were you doing at eight last night?'],
      example: 'We were having breakfast when the doorbell rang.', lesson: 'L117 / L119' },
    { id: 'relative', en: '定语从句：who / which / that', cn: '……的那个人／东西',
      analysis: '定语从句修饰前面的名词（先行词）。指人用 who / that，指物用 which / that；关系代词在从句中作主语时不能省略，作宾语时可省略。',
      variants: ['The man who is wearing a hat is my uncle.', 'This is the book (that) I bought yesterday.', 'He is the man (whom) I served.'],
      example: 'He is the man who offered me a job.', lesson: 'L121 / L123' },
    { id: 'mustbe', en: 'must be / can\'t be', cn: '一定是／不可能是',
      analysis: '情态动词表推测：must be 表示很有把握的肯定推测，can\'t be 表示很有把握的否定推测（不用 mustn\'t be）。对过去的推测用 must have done。',
      variants: ['She must be at least forty.', 'That can\'t be true — I saw him yesterday.', 'He must have missed the train.'],
      example: 'She must be a famous actress.', lesson: 'L127 / L129' },
    { id: 'conditional', en: 'If + 一般现在时, will + 动词原形', cn: '如果……就……',
      analysis: '真实条件句（第一类）：if 从句用一般现在时表将来，主句用 will + 动词原形，即「主将从现」。if 从句放句首时用逗号隔开。',
      variants: ['If it rains, we will stay at home.', 'If you work hard, you will pass the exam.', 'You will be late if you do not hurry.'],
      example: 'If I win a lot of money, I will buy a big house.', lesson: 'L137' },
    { id: 'reported', en: '间接引语：He said (that) ...', cn: '他说……',
      analysis: '转述别人的话时，主句 said 是过去时，从句时态通常后退一步：一般现在→一般过去，will→would，can→could。人称与时间状语也要相应变化。',
      variants: ['He said (that) he was tired.', 'She said she would arrive tomorrow.', 'The reporter said the news was sensational.'],
      example: 'The secretary said that the boss would see me.', lesson: 'L133 / L135' },
    { id: 'passive', en: 'be + 过去分词', cn: '被动语态',
      analysis: '强调动作承受者时用被动语态：be + 过去分词，be 体现时态，动作发出者用 by 引出。不及物动词（happen, arrive）没有被动语态。',
      variants: ['The room is cleaned every day.', 'The house was built in 1960.', 'English is spoken in many countries.'],
      example: 'The woods are visited by many tourists.', lesson: 'L143 / L10 / L46' },
    { id: 'articles', en: 'a / an / the', cn: '冠词',
      analysis: '第一次提到可数单数用 a/an（元音音素前用 an）；再次提到或双方都知道的用 the；泛指复数和不可数名词不加冠词。注意判断依据是读音不是字母：an hour（h 不发音）、a university（发 /juː/）。',
      variants: ['I have a book. The book is new.', 'He is an engineer.', 'She plays the piano, but she plays football.'],
      example: 'There is a small case on the table.', lesson: 'L6 / L7' },
    { id: 'preposition', en: 'in / on / at（时间与地点）', cn: '介词辨析',
      analysis: '时间：at 用于具体时刻（at six o\'clock），on 用于具体某天（on Monday），in 用于较长时段（in July, in 1998）。地点：at 表点，in 表大范围/内部，on 表接触表面或线上。',
      variants: ['at the weekend / at six o\'clock', 'on Monday / on the wall', 'in the morning / in England'],
      example: 'They arrived at the airport at ten.', lesson: 'L22 / L25' },
    { id: 'gerund', en: '动词 -ing 作宾语', cn: '动名词',
      analysis: 'enjoy / finish / avoid / suggest / mind / practise 等动词后接动名词（-ing），不接不定式。介词后面也必须接动名词：be good at swimming, thank you for coming。',
      variants: ['I enjoy reading in the evening.', 'He suggested going by train.', 'Thank you for helping me.'],
      example: 'Fishing is my favourite sport.', lesson: 'L20 / L42 / L59' },
    { id: 'usedto', en: 'used to + 动词原形', cn: '过去常常……',
      analysis: '表示过去经常做、现在不再做的习惯。否定 didn\'t use to，疑问 Did ... use to? 注意与 be used to doing（习惯于）和 be used to do（被用来做）区分。',
      variants: ['I used to smoke, but I gave it up.', 'He used to live in the country.', 'Did you use to walk to school?'],
      example: 'I used to travel by air a great deal.', lesson: 'L55 / L78 / L79' },
    { id: 'pastperfect', en: 'had + 过去分词', cn: '过去完成时',
      analysis: '表示「过去的过去」：在一个过去动作之前已经完成的动作。常与 after / before / when / by the time 连用。',
      variants: ['After they had finished, they went home.', 'The train had left when we arrived.', 'He said he had never been there.'],
      example: 'The police had arrived before the thief escaped.', lesson: 'L14 / L23 / L62' },
    { id: 'modal', en: 'may / might / could', cn: '情态动词表可能',
      analysis: 'may / might / could 表示不确定的推测，might 可能性最小。对过去的推测用 may/might/could + have + 过去分词。',
      variants: ['It may rain later.', 'He might be at home.', 'She could have forgotten the meeting.'],
      example: 'It could be worse.', lesson: 'L24' },
    { id: 'futureperfect', en: 'will have + 过去分词', cn: '将来完成时',
      analysis: '表示到将来某一时间点为止已经完成的动作，常与 by + 将来时间连用。',
      variants: ['They will have finished the stadium by next April.', 'I will have read the book by Friday.'],
      example: 'Workers will have completed the new roads by this time next year.', lesson: 'L37' },
    { id: 'need', en: 'need + 名词 / need to do', cn: '需要……',
      analysis: 'need 作实义动词时后接名词或 to do，第三人称加 -s，疑问借助 do；作情态动词时后接动词原形，多用于否定和疑问（You needn\'t worry）。',
      variants: ['We need some money.', 'I need to buy a notebook.', 'You needn\'t come so early.'],
      example: 'We need a lot of things this week.', lesson: 'L79' },
    { id: 'havegot', en: 'Have you got ...? / I haven\'t got ...', cn: '你有……吗？／我没有……',
      analysis: '英式口语里 have got 的疑问式把 have 提前，否定在 have 后加 not。注意别说 Do you have got。',
      variants: ['Have you got any small change?', 'I haven\'t got any money.', 'She has got a new car.'],
      example: 'I haven\'t got any small change.', lesson: 'L81 / L113' },
    { id: 'indefinite', en: 'some / any / no / every + -one / -thing', cn: '不定代词',
      analysis: '不定代词（someone, anybody, nothing, everything）作主语时谓语用单数。形容词修饰它们要后置：something important。',
      variants: ['There is nothing in the room.', 'Is there anything in the box?', 'I have something important to tell you.'],
      example: 'Everything was quiet.', lesson: 'L115' },
    { id: 'pastwant', en: 'wanted to / wanted sb. to do', cn: '想做某事／想让某人做',
      analysis: 'want 后接 to do；想让某人做用 want sb. to do。过去式 wanted，疑问用 did + want（动词还原）。',
      variants: ['I wanted to see the dentist.', 'He wanted me to help him.', 'Did you want to tell me something?'],
      example: 'I wanted to make an appointment.', lesson: 'L77' },
    { id: 'countable', en: '可数与不可数名词', cn: '可数 / 不可数',
      analysis: '不可数名词（sugar, milk, money, advice, information, furniture）不能加 a/an 或 -s，量词用 some / much / a little / a piece of。可数名词复数才能用 many / a few。',
      variants: ['some sugar / a pound of sugar', 'much money / a little money', 'many books / a few books'],
      example: 'There is some sugar in the bowl.', lesson: 'L41 / L109' },
    { id: 'plural', en: '名词复数规则', cn: '复数变化',
      analysis: '一般加 -s；以 s/x/ch/sh 结尾加 -es；辅音 + y 变 y 为 i 加 -es；f/fe 常变 v 加 -es（knife→knives）。不规则：man→men, child→children, tooth→teeth, sheep→sheep。',
      variants: ['book → books, box → boxes', 'city → cities, wife → wives', 'child → children, person → people'],
      example: 'Your passports, please.', lesson: 'L15' },
    { id: 'simplepast2', en: '不规则动词过去式', cn: '不规则动词',
      analysis: '常用不规则动词需逐组记忆：go-went-gone, see-saw-seen, buy-bought-bought, bring-brought-brought, take-took-taken, write-wrote-written。否定和疑问用 did + 原形。',
      variants: ['I bought a case yesterday.', 'He brought it to the garage.', 'She wrote a card to me.'],
      example: 'He wrote to me last week.', lesson: 'L3 / L87' }
  ];

  /* ---------------- 语法知识库（定义 + 正误例句对比 + 易错点） ---------------- */
  var GRAMMAR = [
    { id: 'g1', cat: '名词', title: '可数名词与不可数名词', book: '1',
      def: '可数名词能一个一个数，有单复数；不可数名词指不能按个数计算的物质或抽象概念，没有复数形式，前面不能直接加 a/an。',
      right: 'There is some milk in the bottle. / I need some advice.',
      wrong: 'There is a milk in the bottle. / I need an advice.',
      why: 'milk、advice 不可数。要表示数量必须借助量词：a bottle of milk（一瓶牛奶）、a piece of advice（一条建议）。',
      trap: '易错点：information、news、furniture、homework、money、weather 在英语里都是不可数，不能说 informations / a news / many furnitures。',
      lessons: 'L41 / L109' },
    { id: 'g2', cat: '名词', title: '名词复数变化规则', book: '1',
      def: '可数名词由单数变复数，一般在词尾加 -s；以 s、x、ch、sh 结尾加 -es；辅音字母 + y 结尾把 y 变成 i 再加 -es。',
      right: 'two books / three boxes / four cities / five knives',
      wrong: 'two book / three box / four citys / five knifes',
      why: 'box→boxes（读 /ɪz/），city→cities，knife→knives（f/fe 变 v 加 -es）。另有不规则形式要单独记：man→men, child→children, tooth→teeth, sheep→sheep。',
      trap: '易错点：photo→photos、piano→pianos（无生命 o 结尾加 -s），但 potato→potatoes、tomato→tomatoes。',
      lessons: 'L15 / L23' },
    { id: 'g3', cat: '名词', title: '名词所有格 \'s 与 of', book: '1',
      def: '表示「谁的」，有生命的人或动物通常在词尾加 \'s；无生命的事物常用 of 结构。以 s 结尾的复数名词只加撇号 \'。',
      right: 'Mrs. Smith\'s kitchen / the boss\'s letter / the students\' books',
      wrong: 'the kitchen of Mrs. Smith\'s / the boss letter / the student\'s books（指全体学生时）',
      why: '单数加 \'s；复数已含 s 时只加 \'。此外 at the butcher\'s、at the baker\'s 中的 \'s 表示「店铺」，后面省略 shop。',
      trap: '易错点：It\'s = it is（它是），its = 它的（物主代词），两者完全不同。\\n\\n例：The cat washed its face. It\'s lovely.',
      lessons: 'L25 / L45 / L49' },
    { id: 'g4', cat: '时态', title: '一般现在时', book: '1',
      def: '表示经常性、习惯性的动作或客观事实。主语为第三人称单数时动词加 -s / -es；否定和疑问借助 do / does。',
      right: 'He lives in London. / Does she like coffee? — Yes, she does.',
      wrong: 'He live in London. / Does she likes coffee?',
      why: 'does 已经体现第三人称单数，后面的动词必须还原为原形 like。常与 always、usually、often、sometimes、every day 连用。',
      trap: '易错点：be 动词不借助 do。不说 Do you are a teacher?，要说 Are you a teacher?',
      lessons: 'L55 / L57' },
    { id: 'g5', cat: '时态', title: '现在进行时', book: '1',
      def: '表示此时此刻正在进行的动作，结构为 am / is / are + 动词 -ing。',
      right: 'The sun is shining. / They are swimming across the river.',
      wrong: 'The sun is shine. / They are swim across the river.',
      why: 'be 后面必须接 -ing 形式。动词加 -ing 有三条规则：直接加（read→reading）、去不发音 e（make→making）、重读闭音节双写末字母（run→running, swim→swimming）。',
      trap: '易错点：表示状态、感觉的动词（know, like, want, belong, see）一般不用进行时。不说 I am knowing him。',
      lessons: 'L31 / L33' },
    { id: 'g6', cat: '时态', title: '一般过去时', book: '1',
      def: '表示过去某个时间发生并已结束的动作，动词用过去式；否定和疑问借助 did，did 后动词还原为原形。',
      right: 'I bought these shoes a month ago. / Did you see him yesterday?',
      wrong: 'I buy these shoes a month ago. / Did you saw him yesterday?',
      why: '规则动词加 -ed（work→worked）；不规则动词需单独记（buy→bought, go→went, see→saw, write→wrote）。常与 yesterday、last week、... ago、in 1998 连用。',
      trap: '易错点：ago 表示「距今多久」，前面用一般过去时；since / for 常搭配现在完成时，二者不要混用。',
      lessons: 'L71 / L75 / L87' },
    { id: 'g7', cat: '时态', title: '现在完成时', book: '1',
      def: '表示过去发生的动作对现在造成的影响，或到现在的经历。结构为 have / has + 过去分词。',
      right: 'I have already had lunch. / Have you ever been to Paris?',
      wrong: 'I have already have lunch. / Did you ever go to Paris?（问经历时）',
      why: 'have 是助动词，后面必须接过去分词（had / been / seen）。常与 just、already、yet、ever、never、since、for 连用。',
      trap: '易错点：have been to（去过，已回来）≠ have gone to（去了，还没回来）。He has gone to London 意味着他现在不在说话现场。',
      lessons: 'L83 / L85 / L89' },
    { id: 'g8', cat: '时态', title: '一般将来时 will / be going to', book: '1',
      def: 'will + 动词原形表示将来的事实或临时决定；be going to + 动词原形表示已有计划或有迹象表明即将发生。',
      right: 'He will arrive tomorrow. / I am going to make a bookcase.',
      wrong: 'He will arrives tomorrow. / I am going to making a bookcase.',
      why: 'will 后接动词原形，所有人称不变；be going to 中的 to 是不定式标记，后面也接动词原形。',
      trap: '易错点：时间状语从句中「主将从现」——If it rains, we will stay at home.（if 从句不用 will）。',
      lessons: 'L37 / L91 / L93' },
    { id: 'g9', cat: '时态', title: '过去进行时', book: '1',
      def: '表示过去某一时刻正在进行的动作，结构为 was / were + 动词 -ing，常与 when / while 引导的一般过去时动作搭配。',
      right: 'We were having breakfast when the telephone rang.',
      wrong: 'We had breakfast when the telephone was ringing.',
      why: '长动作（吃饭）用过去进行时，打断它的短动作（铃响）用一般过去时。这是教材里最典型的搭配。',
      trap: '易错点：while 后面通常接进行时；when 后面常接一般过去时。',
      lessons: 'L117 / L119' },
    { id: 'g10', cat: '时态', title: '过去完成时', book: '2',
      def: '表示在过去某一时间或动作之前已经完成的动作，即「过去的过去」，结构为 had + 过去分词。',
      right: 'The train had left when we arrived at the station.',
      wrong: 'The train left when we have arrived at the station.',
      why: '两个动作都在过去，先发生的用过去完成时，后发生的用一般过去时。常与 after、before、by the time、when 连用。',
      trap: '易错点：不要和现在完成时混用。过去完成时必须有一个「过去参照点」。',
      lessons: 'L14 / L23 / L62' },
    { id: 'g11', cat: '介词', title: 'in / on / at 表示时间', book: '1',
      def: 'at 用于具体时刻和固定短语，on 用于具体某一天（含星期、日期、某天的上下午），in 用于较长的时间段（月、季、年、世纪、上午下午晚上）。',
      right: 'at six o\'clock / on Monday / in July / in the morning',
      wrong: 'in six o\'clock / at Monday / on July',
      why: '记住「大到小」：in 最大（年月），on 居中（日），at 最小（时刻）。但 at night、at the weekend 是固定搭配，需单独记。',
      trap: '易错点：on Monday morning（有具体某天修饰时，用 on 不用 in）。',
      lessons: 'L55 / L57' },
    { id: 'g12', cat: '介词', title: 'in / on / under / near / between 表示地点', book: '1',
      def: 'in 表示在内部，on 表示接触表面，under 表示正下方，near 表示附近，between 表示两者之间，among 表示三者及以上之间。',
      right: 'There is a book on the desk. / The cat is under the tree.',
      wrong: 'There is a book in the desk.（除非指抽屉里）',
      why: '桌面是「表面」用 on；抽屉、书包是「内部」用 in。across 指从表面穿过，through 指从内部穿过（across the street / through the forest）。',
      trap: '易错点：between A and B 用 and，不说 between A to B。',
      lessons: 'L25 / L31 / L35' },
    { id: 'g13', cat: '疑问句', title: '一般疑问句与特殊疑问句', book: '1',
      def: '一般疑问句用 Yes / No 回答，把 be 动词、助动词或情态动词提到主语前；特殊疑问句由疑问词（what / where / when / who / whose / which / how）开头，不能用 Yes / No 回答。',
      right: 'Is this your handbag? — Yes, it is. / Where is Sally? — She is in the garden.',
      wrong: 'This is your handbag?（书面语不规范） / Where Sally is?',
      why: '特殊疑问句的语序是「疑问词 + 一般疑问句语序」，主谓要倒装：Where is Sally? 不是 Where Sally is?',
      trap: '易错点：当疑问词本身作主语时（Who is singing?）不倒装，也不加助动词 do。',
      lessons: 'L1 / L7 / L31' },
    { id: 'g14', cat: '疑问句', title: '选择疑问句与反意疑问句', book: '2',
      def: '选择疑问句提供 or 连接的选项，不能用 Yes / No 回答；反意疑问句由「陈述句 + 简短疑问」构成，遵循「前肯后否、前否后肯」，疑问部分主语用代词。',
      right: 'Do you want tea or coffee? — Tea, please. / You are English, aren\'t you?',
      wrong: 'Do you want tea or coffee? — Yes, I do. / You are English, are you?',
      why: '反意疑问句前句肯定，尾句必须否定；谓语要与前句保持一致（be 配 be，实义动词配 do/does/did）。',
      trap: '易错点：I am ... 的反意疑问用 aren\'t I?；含 never / hardly / few 等否定词的句子视为否定句，尾句用肯定。',
      lessons: 'L25 / L39' },
    { id: 'g15', cat: '从句', title: '定语从句 who / which / that', book: '1',
      def: '定语从句修饰前面的名词（先行词）。指人用 who / that，指物用 which / that；关系代词在从句中作宾语时可以省略。',
      right: 'He is the man who offered me a job. / This is the book (that) I bought.',
      wrong: 'He is the man which offered me a job. / This is the book I bought it.',
      why: '关系代词已经代替了从句里的宾语，不能再用 it 重复。先行词被最高级、序数词或 all / only 修饰时，通常用 that。',
      trap: '易错点：关系代词作主语时不能省略；从句谓语的单复数要与先行词一致。',
      lessons: 'L121 / L123' },
    { id: 'g16', cat: '从句', title: '宾语从句与间接引语', book: '2',
      def: '宾语从句用陈述语序（主语在前、谓语在后）；主句谓语是过去时时，从句时态通常后退一步，人称和时间状语相应调整。',
      right: 'He said (that) he was tired. / She asked where I lived.',
      wrong: 'He said that he is tired.（含混时态呼应） / She asked where did I live.',
      why: '宾语从句必须用陈述语序，不能倒装。said 后常可省略 that。转述一般疑问句用 if / whether 引导。',
      trap: '易错点：从句表示客观真理时时态不变（The teacher said the earth moves round the sun）。',
      lessons: 'L15 / L133 / L135' },
    { id: 'g17', cat: '从句', title: '条件状语从句 if', book: '1',
      def: '真实条件句（第一类）表示很可能发生的情况：if 从句用一般现在时，主句用 will + 动词原形，即「主将从现」。',
      right: 'If it rains tomorrow, we will stay at home.',
      wrong: 'If it will rain tomorrow, we will stay at home.',
      why: 'if 引导的时间/条件状语从句里不能用 will 表将来，要用一般现在时代替。',
      trap: '易错点：if 从句放句首时加逗号，放句尾时不加。虚拟条件句（If I were you...）属第二类，另作讲解。',
      lessons: 'L137' },
    { id: 'g18', cat: '代词', title: 'some / any / no / every 复合不定代词', book: '1',
      def: 'some- 多用于肯定句，any- 多用于疑问和否定句，no- 本身含否定，every- 表示「每一个」。它们作主语时谓语用单数；形容词修饰要后置。',
      right: 'There is nothing in the room. / I have something important to say.',
      wrong: 'There are nothing in the room. / I have important something to say.',
      why: '不定代词视为单数；修饰语放后面。表示请求或期待肯定回答时，疑问句也可用 some（Would you like some tea?）。',
      trap: '易错点：no- 已含否定，不能再用 not：There isn\'t nothing 是双重否定，标准英语里要改为 There is nothing。',
      lessons: 'L49 / L59 / L115' },
    { id: 'g19', cat: '形容词', title: '比较级与最高级', book: '1',
      def: '两者比较用比较级 + than，三者及以上用 the + 最高级 + in/of 范围。单音节加 -er/-est，多音节前加 more/most。',
      right: 'This one is cheaper than that one. / It is the most expensive model in the shop.',
      wrong: 'This one is more cheap than that one. / It is the most expensive model than others.',
      why: 'cheap 是单音节，比较级是 cheaper。最高级搭配范围用 in（地点/群体）或 of（同类），不用 than。',
      trap: '易错点：不规则变化 good→better→best, bad→worse→worst, many/much→more→most, little→less→least。',
      lessons: 'L53 / L105 / L111' },
    { id: 'g20', cat: '情态动词', title: 'can / must / may 的基本用法', book: '1',
      def: '情态动词后接动词原形，没有人称和数的变化。can 表能力或请求，must 表必须，may 表许可或可能。',
      right: 'Can you type this letter? / You must stay in bed. / May I come in?',
      wrong: 'Can you to type this letter? / He musts stay in bed. / You must to go.',
      why: '情态动词后直接接动词原形，不加 to，第三人称也不加 -s。否定直接加 not（cannot / must not / may not）。',
      trap: '易错点：mustn\'t 是「禁止」，「不必」要用 needn\'t 或 don\'t have to：—Must I go now? —No, you needn\'t.',
      lessons: 'L45 / L63 / L125' },
    { id: 'g21', cat: '情态动词', title: 'must be / can\'t be 表推测', book: '1',
      def: '对现在情况作有把握的推测：肯定用 must be，否定用 can\'t be；对过去的推测用 must / can\'t + have + 过去分词。',
      right: 'She must be at least forty. / That can\'t be true.',
      wrong: 'She mustn\'t be forty.（想表达「不可能」时）',
      why: 'mustn\'t 表示「禁止」，不表示否定推测。否定推测只能用 can\'t。',
      trap: '易错点：可能性较低时用 may / might / could：He may be at home. 把握依次递减 must > may > might。',
      lessons: 'L127 / L129' },
    { id: 'g22', cat: '语态', title: '被动语态 be + 过去分词', book: '2',
      def: '当强调动作的承受者时用被动语态。be 体现时态，实义动词用过去分词；动作发出者用 by 引出，可省略。',
      right: 'The room is cleaned every day. / The house was built in 1960.',
      wrong: 'The room is clean every day.（想表达「被打扫」时） / The house was build in 1960.',
      why: '必须用过去分词（cleaned / built / written），不能用形容词或动词原形。各时态形式：is done / was done / will be done / has been done。',
      trap: '易错点：happen、arrive、belong、appear 等不及物动词没有被动语态，不说 The accident was happened。',
      lessons: 'L10 / L46 / L143' },
    { id: 'g23', cat: '非谓语', title: '动名词与不定式作宾语', book: '2',
      def: '有些动词后固定接动名词（-ing），有些固定接不定式（to do），还有些两者皆可但意思不同。介词后一律接动名词。',
      right: 'I enjoy reading. / He suggested going by train. / Thank you for coming.',
      wrong: 'I enjoy to read. / He suggested to go by train.',
      why: 'enjoy、finish、avoid、suggest、mind、practise 后接动名词；want、decide、hope、agree 后接 to do。介词后的动词必须加 -ing。',
      trap: '易错点：remember / forget / stop 后接 doing 与 to do 意思不同：stop smoking（停止抽烟）≠ stop to smoke（停下来去抽烟）。',
      lessons: 'L20 / L42 / L59' },
    { id: 'g24', cat: '冠词', title: 'a / an / the 与零冠词', book: '1',
      def: '首次提及的可数单数用 a/an（按读音：元音音素前用 an），再次提及或双方都知道用 the；泛指复数、不可数名词、三餐、球类运动、语言通常不加冠词。',
      right: 'He is an engineer. / She plays the piano. / We have lunch at noon.',
      wrong: 'He is a engineer. / She plays the football. / We have a lunch at noon.',
      why: '判断 a/an 看发音不看字母：an hour（h 不发音）、a university（首音 /j/ 是辅音）。the 用于乐器前，但球类运动前不用。',
      trap: '易错点：go to school（去上学）与 go to the school（去那所学校办事）意思不同；in hospital（住院）≠ in the hospital（在医院里）。',
      lessons: 'L5 / L7 / L55' }
  ];

  /* ---------------- 习题库（四类题型 + 完整解析） ---------------- */
  /* 格式说明：
     choice:    q / options[] / answer(下标) / analysis
     translate: q / direction / answers[]（可接受的答案） / analysis
     rewrite:   q / task / answers[] / analysis
     listening: q / audio（播放文本，界面不显示） / options[] / answer / analysis */
  var QUESTIONS = [
    { type: 'choice', level: 1, cat: '词汇', q: '— Is this your handbag? — Yes, ___.', options: ['it is', 'this is', 'it\'s not', 'I am'], answer: 0,
      analysis: '一般疑问句 Is this ...? 的肯定回答固定为 Yes, it is. 回答时用 it 代替 this/that，且不能缩写为 it\'s（简略回答中须用完整形式 it is）。' },
    { type: 'choice', level: 1, cat: '语法', q: '___ there any milk in the bottle?', options: ['Is', 'Are', 'Do', 'Has'], answer: 0,
      analysis: 'milk 是不可数名词，there be 句型中 be 用单数 is。疑问句把 is 提前。若主语是复数才用 Are there any...?' },
    { type: 'choice', level: 1, cat: '词汇', q: '「雨伞」的英文是：', options: ['umbrella', 'handbag', 'ticket', 'coat'], answer: 0,
      analysis: 'umbrella /ʌmˈbrelə/ 雨伞；handbag 手提包；ticket 票；coat 外套。第一册 Lesson 3 的核心词。' },
    { type: 'choice', level: 1, cat: '语法', q: 'She ___ a new student. She is French.', options: ['am', 'is', 'are', 'be'], answer: 1,
      analysis: 'be 动词随主语变化：I am / you(we/they) are / he(she/it) is。主语 She 是第三人称单数，用 is。' },
    { type: 'choice', level: 1, cat: '语法', q: '___ you speak English? — Yes, a little.', options: ['Are', 'Do', 'Does', 'Is'], answer: 1,
      analysis: 'speak 是实义动词，一般现在时的一般疑问句要借助助动词；主语 you 用 Do。Does 只用于第三人称单数。' },
    { type: 'choice', level: 1, cat: '词汇', q: 'What ___ is your new dress? — It\'s blue.', options: ['colour', 'size', 'number', 'name'], answer: 0,
      analysis: '询问颜色用 What colour is ...? 回答用 It is + 颜色词。What size 问尺码，What nationality 问国籍。' },
    { type: 'choice', level: 1, cat: '语法', q: 'There ___ two armchairs in the living room.', options: ['is', 'are', 'have', 'has'], answer: 1,
      analysis: 'there be 句型的 be 由后面第一个名词决定；two armchairs 是复数，故用 are。there be 表示「存在」，不能和 have（拥有）混用。' },
    { type: 'choice', level: 1, cat: '语法', q: 'Look! The sun ___.', options: ['shines', 'is shining', 'shone', 'shine'], answer: 1,
      analysis: 'Look! / Listen! / now / at the moment 是现在进行时的标志，结构为 be + V-ing，主语 the sun 用 is shining。' },
    { type: 'choice', level: 1, cat: '语法', q: 'He ___ to school by bus every day.', options: ['go', 'goes', 'going', 'went'], answer: 1,
      analysis: 'every day 表示习惯性动作，用一般现在时；主语 He 是第三人称单数，go 以 o 结尾加 -es → goes。' },
    { type: 'choice', level: 1, cat: '词汇', q: 'I have a bad ___. I must see the dentist.', options: ['headache', 'toothache', 'cold', 'flu'], answer: 1,
      analysis: 'see the dentist（看牙医）提示是 toothache 牙痛。headache 头痛、cold 感冒、flu 流感一般看 doctor。' },
    { type: 'choice', level: 1, cat: '语法', q: '___ your passports, please.', options: ['Show', 'Showing', 'Shows', 'To show'], answer: 0,
      analysis: '祈使句省略主语 you，以动词原形开头。加 please 表示礼貌。Showing / To show 不能单独构成祈使句。' },
    { type: 'choice', level: 2, cat: '语法', q: 'I ___ my homework when the telephone rang.', options: ['did', 'was doing', 'have done', 'am doing'], answer: 1,
      analysis: 'when 引导的短动作（rang）用一般过去时，被中断的长动作（做作业）用过去进行时 was/were + V-ing。' },
    { type: 'choice', level: 2, cat: '语法', q: 'Have you ___ been to Paris? — No, never.', options: ['ever', 'yet', 'already', 'since'], answer: 0,
      analysis: '询问「曾经去过吗」用 Have you ever been to ...? ever 用于疑问句；already 多用于肯定句；yet 多用于否定/疑问句句尾；since 后接时间点。' },
    { type: 'choice', level: 2, cat: '语法', q: 'This is the man ___ helped me yesterday.', options: ['which', 'who', 'what', 'whom'], answer: 1,
      analysis: '先行词 the man 指人，定语从句中缺主语，用 who（或 that）。which 指物；what 不能引导定语从句；whom 只作宾语。' },
    { type: 'choice', level: 2, cat: '语法', q: 'If it ___ tomorrow, we will stay at home.', options: ['will rain', 'rains', 'rained', 'is raining'], answer: 1,
      analysis: '「主将从现」：主句用 will，if 引导的条件从句要用一般现在时表将来，主语 it 后动词加 -s → rains。' },
    { type: 'choice', level: 2, cat: '语法', q: 'The room ___ every morning.', options: ['cleans', 'is cleaned', 'is cleaning', 'cleaned'], answer: 1,
      analysis: '房间是「被打扫」的对象，用被动语态 be + 过去分词。every morning 表示一般现在时，故为 is cleaned。' },
    { type: 'choice', level: 2, cat: '语法', q: 'You ___ be forty! You look so young.', options: ['mustn\'t', 'can\'t', 'needn\'t', 'may not'], answer: 1,
      analysis: '否定推测用 can\'t be（不可能）。mustn\'t 表示「禁止」，needn\'t 表示「不必」，都不表示推测。' },
    { type: 'choice', level: 2, cat: '词汇', q: 'He suggested ___ by train.', options: ['to go', 'going', 'go', 'went'], answer: 1,
      analysis: 'suggest 后固定接动名词（suggest doing sth.），不接不定式。同类还有 enjoy / finish / avoid / mind / practise。' },
    { type: 'choice', level: 2, cat: '语法', q: 'The train ___ when we arrived at the station.', options: ['left', 'has left', 'had left', 'was leaving'], answer: 2,
      analysis: '「到达」发生在过去，「火车开走」比它更早，是「过去的过去」，用过去完成时 had + 过去分词。' },
    { type: 'choice', level: 2, cat: '语法', q: 'That\'s ___ advice. Thank you.', options: ['a good', 'a piece of good', 'good advices', 'some good advices'], answer: 1,
      analysis: 'advice 不可数，不能加 a/an 或 -s。要数必须借助量词 a piece of advice（一条建议）。' },
    { type: 'choice', level: 2, cat: '语法', q: 'He said that he ___ tired.', options: ['is', 'was', 'will be', 'has been'], answer: 1,
      analysis: '间接引语中主句 said 是过去时，从句时态要后退一步：一般现在时 is → 一般过去时 was。' },
    { type: 'choice', level: 2, cat: '语法', q: 'I used to ___ by air, but now I don\'t.', options: ['travelling', 'travel', 'travelled', 'travels'], answer: 1,
      analysis: 'used to + 动词原形，表示过去常常做而现在不再做。注意与 be used to doing（习惯于做）区分。' },
    { type: 'choice', level: 2, cat: '词汇', q: '「请再说一遍」最地道的说法是：', options: ['Sorry?', 'Pardon?', 'Excuse me?', 'Thank you?'], answer: 1,
      analysis: 'Pardon?（语调上扬）用于没听清请对方重复。Excuse me 用于打扰之前，Sorry 用于道歉之后，使用场景不同。' },
    { type: 'choice', level: 2, cat: '语法', q: 'There isn\'t ___ in the box.', options: ['something', 'anything', 'nothing', 'everything'], answer: 1,
      analysis: '否定句用 anything。nothing 本身含否定，与 isn\'t 连用会造成双重否定；something 多用于肯定句。' },

    { type: 'translate', level: 1, cat: '词汇', direction: 'cn2en', q: '打扰一下，这是您的手提包吗？', answers: ['excuse me is this your handbag', 'is this your handbag'],
      analysis: '标准译文：Excuse me! Is this your handbag? 要点：① 打扰别人之前用 Excuse me（不是 Sorry）；② 一般疑问句把 is 提前；③ handbag 指女式手提包。' },
    { type: 'translate', level: 1, cat: '句型', direction: 'cn2en', q: '很高兴认识你。', answers: ['nice to meet you', 'glad to meet you', 'pleased to meet you'],
      analysis: '标准译文：Nice to meet you. 用于初次见面；回应时也说 Nice to meet you, too. 熟人之间用 How are you? 而不是这句。' },
    { type: 'translate', level: 1, cat: '词汇', direction: 'en2cn', q: 'Thank you very much.', answers: ['非常感谢', '十分感谢', '多谢'],
      analysis: '标准译文：非常感谢。very much 加强感谢语气，比 Thank you 更礼貌。回应可说 You are welcome. / Not at all.' },
    { type: 'translate', level: 1, cat: '句型', direction: 'cn2en', q: '你今天好吗？', answers: ['how are you today', 'how are you'],
      analysis: '标准译文：How are you today? 回答常用 I am very well, thank you. 注意 well 指身体状况，不说 I am very good。' },
    { type: 'translate', level: 1, cat: '句型', direction: 'cn2en', q: '这是谁的箱子？', answers: ['whose case is this', 'whose is this case', 'whose case is it'],
      analysis: '标准译文：Whose case is this? whose 询问所属关系，后可直接跟名词。回答 It is mine. 或 It belongs to me.' },
    { type: 'translate', level: 2, cat: '句型', direction: 'cn2en', q: '请把窗户打开。', answers: ['please open the window', 'open the window please'],
      analysis: '标准译文：Open the window, please. 祈使句用动词原形开头，please 可放句首或句尾（放句尾时前面加逗号）。' },
    { type: 'translate', level: 2, cat: '句型', direction: 'cn2en', q: '我已经吃过午饭了。', answers: ['i have already had lunch', 'i have had lunch already', 'i have just had lunch'],
      analysis: '标准译文：I have already had lunch. 现在完成时 have + 过去分词（have 的过去分词是 had，此处第一个 have 是助动词）。already 常放在助动词与实义动词之间。' },
    { type: 'translate', level: 2, cat: '词汇', direction: 'en2cn', q: 'It\'s none of your business.', answers: ['不关你的事', '与你无关', '这不关你的事'],
      analysis: '标准译文：这不关你的事。第二册 Lesson 1 的固定表达。none of your business 中 business 意为「事务」，不是「生意」。' },
    { type: 'translate', level: 2, cat: '句型', direction: 'cn2en', q: '如果明天下雨，我们就待在家里。', answers: ['if it rains tomorrow we will stay at home', 'if it rains tomorrow we will stay home', 'we will stay at home if it rains tomorrow'],
      analysis: '标准译文：If it rains tomorrow, we will stay at home. 要点：「主将从现」，if 从句用一般现在时 rains，主句用 will stay；从句在前时加逗号。' },
    { type: 'translate', level: 2, cat: '词汇', direction: 'en2cn', q: 'A blessing in disguise.', answers: ['因祸得福', '塞翁失马', '祸中有福'],
      analysis: '标准译文：因祸得福（塞翁失马）。第二册 Lesson 58 标题。blessing 福气，disguise 伪装，字面义「伪装起来的福气」。' },

    { type: 'rewrite', level: 1, cat: '句型', q: 'This is my handbag.', task: '改为一般疑问句并作肯定回答', answers: ['is this your handbag yes it is', 'is this your handbag yes it is'],
      analysis: '答案：Is this your handbag? — Yes, it is. 步骤：① 把 is 提到句首；② 第一人称 my 改为第二人称 your；③ 回答用 it 指代 this，且简略回答用完整形式 it is，不缩写。' },
    { type: 'rewrite', level: 1, cat: '句型', q: 'There is a book on the desk.', task: '改为复数句（两本书）', answers: ['there are two books on the desk', 'there are some books on the desk'],
      analysis: '答案：There are two books on the desk. 步骤：① is → are；② a book → two books（名词加 -s）；③ 其余地点状语不变。there be 的 be 与后面第一个名词保持一致。' },
    { type: 'rewrite', level: 1, cat: '句型', q: 'He is a teacher.', task: '改为否定句', answers: ['he is not a teacher', 'he isn t a teacher', 'he isn\'t a teacher'],
      analysis: '答案：He is not (isn\'t) a teacher. be 动词的否定直接在后面加 not，不需要助动词 do。注意与实义动词句（He doesn\'t like...）区别。' },
    { type: 'rewrite', level: 2, cat: '句型', q: 'She likes coffee.', task: '改为一般疑问句', answers: ['does she like coffee', 'does she like coffee'],
      analysis: '答案：Does she like coffee? 主语第三人称单数用 does，其后的实义动词必须还原为原形 like（不能写 likes）。肯定回答 Yes, she does.' },
    { type: 'rewrite', level: 2, cat: '句型', q: 'I bought a case yesterday.', task: '对划线部分提问（yesterday）', answers: ['when did you buy a case', 'when did you buy the case'],
      analysis: '答案：When did you buy a case? 对时间状语提问用 when；一般过去时借助 did，其后动词还原为原形 buy；第一人称 I 通常改为 you。' },
    { type: 'rewrite', level: 2, cat: '句型', q: 'The room is cleaned every day.', task: '改为主动语态', answers: ['someone cleans the room every day', 'we clean the room every day', 'they clean the room every day'],
      analysis: '答案：We / Someone clean(s) the room every day. 被动句未指出动作发出者，改主动时需补一个泛指主语；be + 过去分词还原为一般现在时动词，主语为复数时用 clean。' },
    { type: 'rewrite', level: 2, cat: '句型', q: '"I am tired," he said.', task: '改为间接引语', answers: ['he said that he was tired', 'he said he was tired'],
      analysis: '答案：He said (that) he was tired. 步骤：① 去掉引号、加 that（可省略）；② 人称 I → he；③ 主句 said 为过去时，am → was（时态后退）。' },
    { type: 'rewrite', level: 2, cat: '句型', q: 'The dress is too small.', task: '用 enough 改写（保持否定含义）', answers: ['the dress is not big enough', 'the dress isn t big enough', 'the dress isn\'t big enough'],
      analysis: '答案：The dress is not big enough. too small 相当于 not big enough。注意 enough 必须放在形容词后面，且要用反义形容词 big。' },

    { type: 'listening', level: 1, cat: '听力', audio: 'Excuse me, is this your handbag?', q: '听到的句子在问什么？', options: ['这是谁的手提包', '手提包是什么颜色', '手提包多少钱', '手提包在哪里'], answer: 0,
      analysis: '原文：Excuse me, is this your handbag?（打扰一下，这是您的手提包吗？）Is this your ...? 询问物品归属，故选「这是谁的手提包」。注意听 Is this 与 your handbag 两个关键信息。' },
    { type: 'listening', level: 1, cat: '听力', audio: 'The sun is shining. It is a fine day.', q: '今天的天气怎么样？', options: ['下雨', '晴天', '下雪', '有雾'], answer: 1,
      analysis: '原文：The sun is shining. It is a fine day.（阳光明媚，是个好天。）shining 与 fine day 都指向晴天。第一册 Lesson 33 A fine day 的核心表达。' },
    { type: 'listening', level: 1, cat: '听力', audio: 'There are two books on the shelf.', q: '书架上有几本书？', options: ['一本', '两本', '三本', '没有'], answer: 1,
      analysis: '原文：There are two books on the shelf.（书架上有两本书。）抓数字 two，并注意 there are + 复数名词的结构。' },
    { type: 'listening', level: 1, cat: '听力', audio: 'I have got a bad cold. I must see the doctor.', q: '说话人怎么了？', options: ['牙痛', '感冒', '头痛', '发烧'], answer: 1,
      analysis: '原文：I have got a bad cold. I must see the doctor.（我得了重感冒，得去看医生。）have got a cold 是「感冒」的固定说法。' },
    { type: 'listening', level: 2, cat: '听力', audio: 'We were having breakfast when the telephone rang.', q: '电话响的时候他们在做什么？', options: ['正在吃早饭', '正在睡觉', '刚出门', '在看电视'], answer: 0,
      analysis: '原文：We were having breakfast when the telephone rang.（我们正吃早饭时电话响了。）were having 是过去进行时，表示被打断的长动作。' },
    { type: 'listening', level: 2, cat: '听力', audio: 'If it rains tomorrow, we will stay at home.', q: '如果明天下雨，他们打算怎么做？', options: ['去公园', '待在家里', '去看电影', '坐火车出门'], answer: 1,
      analysis: '原文：If it rains tomorrow, we will stay at home.（如果明天下雨，我们就待在家里。）抓主句 will stay at home；if 从句用一般现在时 rains 表将来。' },
    { type: 'listening', level: 2, cat: '听力', audio: 'He said that he had already finished the work.', q: '关于那项工作，说话人说了什么？', options: ['还没开始', '已经完成了', '打算明天做', '需要帮忙'], answer: 1,
      analysis: '原文：He said that he had already finished the work.（他说他已经完成那项工作了。）had finished 是过去完成时，already 提示动作已完成。' },
    { type: 'listening', level: 2, cat: '听力', audio: 'This is the most expensive model in the shop.', q: '关于这个型号，哪句话正确？', options: ['它最便宜', '它最贵', '它最旧', '它最小'], answer: 1,
      analysis: '原文：This is the most expensive model in the shop.（这是店里最贵的型号。）the most expensive 是最高级，in the shop 给出比较范围。' }
  ];

  window.NCE_CURRICULUM = {
    words: parseWords(W1_RAW, 1).concat(parseWords(W2_RAW, 2)),
    patterns: PATTERNS,
    grammar: GRAMMAR,
    questions: QUESTIONS,
    scenes: function () {
      var s = {}; this.words.forEach(function (w) { s[w.scene] = (s[w.scene] || 0) + 1; }); return s;
    },
    notice: '词条为教材高频核心词的结构化整理（英式 RP 音标、词性、释义、例句、记忆提示）；例句与讲解为教学自编，非教材原文。'
  };
})();
