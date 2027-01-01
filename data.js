// All text is [English, 中文]. {me} and {her} are replaced by the names typed on the title screen.
// ---------- Mandarin, from zero. id: [hanzi, pinyin (one syllable per character), meaning, tip] ----------
const WORDS={
ma1:['妈','mā','mum',['High and flat. Hold it like a long tone.','高平。像吹长音。']],
ma2:['麻','má','numb, hemp',['Rises, like a scoop up into the note.','上扬。像滑进一个音。']],
ma3:['马','mǎ','horse',['Dips low, then may come up. Push the bar, let it return.','先降再起。像把摇把压下再松开。']],
ma4:['骂','mà','to scold',['Falls fast. A dive.','快速下降。像俯冲。']],
nihao:['你好','nǐ hǎo','hello',['Two third tones in a row: the first is spoken rising, ní hǎo.','两个三声相连，第一个读成二声。']],
xiexie:['谢谢','xiè xie','thank you',['The second syllable is light, a ghost note.','第二个字读轻声，像鬼音。']],
laoshi:['老师','lǎo shī','teacher',['What your students call you.','学生这样叫你。']],
wojiao:['我叫','wǒ jiào','my name is…',['Put your name straight after it.','后面直接接名字。']],
woyao:['我要','wǒ yào','I want, I’ll have',['Point at the menu afterwards. It works.','说完指菜单就行。']],
zhege:['这个','zhè ge','this one',['The most useful word in any shop.','买东西最好用的词。']],
jiaozi:['饺子','jiǎo zi','dumplings',['zi is light, no tone.','“子”是轻声。']],
haochi:['好吃','hǎo chī','delicious',['Literally “good eat”.','字面是“好”加“吃”。']],
buyao:['不要','bú yào','don’t want, no thanks',['bù turns into bú before a fourth tone.','“不”在四声前读二声。']],
tang:['糖','táng','candy, sugar',['Careful: tāng, first tone, is soup.','注意：一声的“汤”是另一个东西。']],
duibuqi:['对不起','duì bu qǐ','I’m sorry',['For something you really did wrong.','真的做错事时说。']],
meiguanxi:['没关系','méi guān xi','it’s all right',['The usual answer to 对不起.','回应“对不起”。']],
ayi:['阿姨','ā yí','auntie',['Polite for a friend’s mother, or a girlfriend’s.','称呼朋友或女友的妈妈。']],
huanying:['欢迎','huān yíng','welcome',['For someone who has just arrived.','欢迎刚到的人。']],
hecha:['喝茶','hē chá','drink tea',['Offer it to a guest first.','先请客人喝。']],
xihuan:['喜欢','xǐ huan','to like',['我喜欢 = I like','我喜欢……']],
women:['我们','wǒ men','we, us',['我 I + 们 plural','“我”加“们”']],
yiqi:['一起','yì qǐ','together',['yī becomes yì before a third tone.','“一”在三声前读四声。']],
huijia:['回家','huí jiā','go home',['','']],
jiehun:['结婚','jié hūn','to get married',['','']],
woaini:['我爱你','wǒ ài nǐ','I love you',['','']],
yuanyi:['愿意','yuàn yì','to be willing: “I do”',['','']]};

const LESSONS=[[['Four tones are four bends','四个声调就是四种推弦'],['ma1','ma2','ma3','ma4']],[['Meeting people','认识人'],['nihao','wojiao','laoshi','xiexie']],[['Eating well','好好吃饭'],['woyao','zhege','jiaozi','haochi','buyao','tang']],[['Being kind','待人好'],['duibuqi','meiguanxi','huanying','ayi','hecha']],[['For {her}','说给{her}'],['xihuan','women','yiqi','huijia','woaini','jiehun','yuanyi']]];

// ---------- Scales. s = semitones from the root ----------
const NOTE=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],DEG=['1','♭2','2','♭3','3','4','♯4','5','♯5','6','♭7','7'];
const SCALES={
ion:{n:['Major','大调'],s:[0,2,4,5,7,9,11],c:'#ffffff',fx:'plain',e:['A polite nudge','礼貌地推一下'],d:['Where everyone starts. The Tonality Police have no objection.','所有人的起点。调性警察没有意见。']},
lyda:{n:['Lydian augmented','利底亚增五'],s:[0,2,4,6,8,9,11],c:'#8fe3d4',fx:'lift',e:['Targets float','让目标飘起来'],d:['Third mode of melodic minor. Put an E triad over C and you have most of it: ♯4 and ♯5 lift the chord off the floor.','旋律小调的第三调式。在 C 上弹 E 大三和弦就有了大半：♯4 和 ♯5 把和弦抬离地面。']},
dim:{n:['Half-whole diminished','半全减音阶'],s:[0,1,3,4,6,7,9,10],c:'#ff8a5c',fx:'hop',e:['Targets hop in minor thirds','让目标按小三度蹦跳'],d:['Repeats every minor third, so only three exist. Any fingering you find works in four places. Messiaen called this family mode 2.','每小三度重复一次，所以只有三个。任何指型都能搬到四个位置。梅西安把它归入第二调式。']},
harm:{n:['Harmonic major','和声大调'],s:[0,2,4,5,7,8,11],c:'#f7b3cf',fx:'slow',e:['Targets slow down and feel things','让目标慢下来，百感交集'],d:['A major scale with one ♭6. A smile with a crack in it.','大调里只降一个六音。一个有裂缝的微笑。']},
aug:{n:['Augmented hexatonic','增六声音阶'],s:[0,3,4,7,8,11],c:'#ffd84a',fx:'triple',e:['Fires three notes at once','一次射出三个音'],d:['Two augmented triads a semitone apart. It holds major triads on C, E and A♭, the same major-third symmetry behind Coltrane’s Giant Steps.','两个相差半音的增三和弦。里面藏着 C、E、A♭ 三个大三和弦，正是 Coltrane《Giant Steps》背后的大三度对称。']},
frey:{n:['Freygish','Freygish（弗里吉亚属）'],s:[0,1,4,5,7,8,10],c:'#ffb35c',fx:'hop',e:['Targets start a wedding dance','让目标跳起婚礼舞'],d:['Fifth mode of harmonic minor, a home key of klezmer, where it is also called Ahava Rabbah. The step from ♭2 to 3 is wide enough to sigh in.','和声小调的第五调式，克莱兹默音乐的常用调式，也叫 Ahava Rabbah。♭2 到 3 的那一步很宽，够叹一口气。']},
alt:{n:['Altered','变化音阶'],s:[0,1,3,4,6,8,10],c:'#ff5a4a',fx:'blast',e:['Knocks targets far away','把目标轰出很远'],d:['Seventh mode of melodic minor. Every tension a dominant chord can carry, all asking to resolve.','旋律小调的第七调式。属和弦能背的紧张音全在这里，个个都想解决。']},
mes3:{n:['Messiaen mode 3','梅西安第三调式'],s:[0,2,3,4,6,7,8,10,11],c:'#b9a2ff',fx:'grow',e:['Targets change size and colour','让目标变大变小变色'],d:['Nine notes: tone, semitone, semitone, three times over. Only four transpositions. Messiaen saw colours in his modes.','九个音：全、半、半，重复三次。只有四种移调。梅西安说他在这些调式里看见颜色。']},
slon:{n:['Slonimsky ditone pattern','斯洛尼姆斯基双全音音型'],s:[0,1,4,5,8,9],c:'#7fb4ff',fx:'triple',e:['Three notes, cut from an octave in thirds','八度切三份，射出三个音'],d:['Divide the octave into major thirds, then add a semitone above each. From the world of Slonimsky’s Thesaurus (1947), a book Coltrane practised from.','把八度切成三个大三度，每个上方加半音。出自斯洛尼姆斯基《音阶与旋律型宝典》（1947）的思路，Coltrane 练过这本书。']},
own:{n:['Your own scale','你自己的音阶'],s:[0,1,4,6,7,10],c:'#c6ff6b',fx:'rand',e:['Unpredictable','效果随机'],d:['Built in the scale lab.','在音阶实验室里拼出来的。']}};
const KNOWN=[[[0,2,4,5,7,9,11],['a mode of the major scale','大调音阶的某个调式']],[[0,2,3,5,7,9,11],['a mode of melodic minor','旋律小调的某个调式']],[[0,2,3,5,7,8,11],['a mode of harmonic minor','和声小调的某个调式']],[[0,2,4,5,7,8,11],['a mode of harmonic major','和声大调的某个调式']],[[0,1,4,5,7,8,11],['a mode of double harmonic major','双和声大调的某个调式']],[[0,1,3,4,6,7,9,10],['the diminished scale (Messiaen mode 2)','减音阶（梅西安第二调式）']],[[0,2,4,6,8,10],['the whole-tone scale (Messiaen mode 1)','全音阶（梅西安第一调式）']],[[0,3,4,7,8,11],['the augmented hexatonic','增六声音阶']],[[0,2,3,4,6,7,8,10,11],['Messiaen mode 3','梅西安第三调式']],[[0,2,4,7,9],['a mode of the major pentatonic','五声音阶的某个调式']],[[0,1,4,6,7,10],['the tritone scale (C and G♭ triads)','三全音音阶（C 与 G♭ 两个三和弦）']],[[0,2,4,6,9,10],['the Prometheus scale, after Scriabin','普罗米修斯音阶（斯克里亚宾）']],[[0,2,4,5,7,9,10,11],['a bebop scale (dominant or a mode of it)','比波普音阶（属型或其调式）']],[[0,2,4,5,7,8,9,11],['a bebop scale (major sixth or a mode of it)','比波普音阶（大六型或其调式）']],[[0,1,2,3,4,5,6,7,8,9,10,11],['everything','所有的音']]];

// ---------- Looks ----------
const LOOK={
me:{doll:'me',top:'#1b1a20',leg:'#1b1a20',guitar:1},
her:{doll:'her',top:'#b4d6f0',leg:'#b4d6f0'},
mom:{skin:'#eec49c',hair:'#2a2226',top:'#7a3f73',leg:'#2d2a38',cut:'curl',glasses:1},
ray:{skin:'#8a5a38',hair:'#d9d4cc',top:'#e8b32a',leg:'#4b4a52',cut:'short',cap:'#3b3b3b',beard:1},
okafor:{skin:'#6b4028',hair:'#17110f',top:'#2f8f6b',leg:'#1f2a35',cut:'bun',glasses:1,skirt:1},
moss:{skin:'#5b3622',hair:'#e9e6e0',top:'#3b3f63',leg:'#22232e',cut:'short',beard:1,cap:'#7a2f2b',sax:1},
juno:{skin:'#d9a57c',hair:'#e0567d',top:'#26262e',leg:'#5a5f70',cut:'short',apron:'#a9723f'},
sal:{skin:'#e6b28b',hair:'#1c1a1e',top:'#ffffff',leg:'#1c1a1e',cut:'slick',tie:1,beard:1},
zhou:{skin:'#e7b98f',hair:'#1d1a1c',top:'#ffffff',leg:'#40454f',cut:'short',apron:'#ffffff',chef:1},
lin:{skin:'#eec6a0',hair:'#8b8790',top:'#c9354a',leg:'#33303f',cut:'curl',apron:'#efe0b8'},
pal:{doll:'pal',top:'#f3bcc6',leg:'#f3bcc6'},
bro:{doll:'bro',top:'#7a2436',leg:'#1f1d28',bow:1},
dani:{doll:'dani',top:'#ff8a5c',leg:'#fff1de'},
finn:{doll:'finn',top:'#93cdbf',leg:'#33414f'},
ada:{skin:'#c98d5e',hair:'#2a1d1a',top:'#2f6f68',leg:'#26222b',cut:'bob',glasses:1},
wren:{skin:'#f3cdb0',hair:'#b5482e',top:'#ffd84a',leg:'#3a3f55',cut:'bun',cap:'#3f5fa0'},
mendy:{skin:'#efc9a8',hair:'#6a3f28',top:'#22222b',leg:'#1c1c24',cut:'short',beard:1,brim:1,clar:1},
feld:{skin:'#f1cdb0',hair:'#3f5fa0',top:'#7a4f94',leg:'#3a3450',cut:'wrap',apron:'#fff7ea',skirt:1,glasses:1},
vale:{skin:'#7b4a2d',hair:'#c9c4cc',top:'#d08a2e',leg:'#2a2730',cut:'afro',glasses:1},
dez:{skin:'#6b4028',hair:'#17110f',top:'#2f8f6b',leg:'#22232e',cut:'bald',beard:1,cap:'#e9e1d2'},
pawn:{skin:'#c98f64',hair:'#f1efe9',top:'#8a6a45',leg:'#38302a',cut:'wild',glasses:1,beard:1},
serge:{skin:'#efc4a2',hair:'#8a4b26',top:'#2c4a86',leg:'#1f2f55',cut:'short',cap:'#1f2f55',tie:1},
dmitri:{skin:'#f0c8a8',hair:'#6a4a30',top:'#ffffff',leg:'#5c6470',cut:'bald',apron:'#ef4b33',beard:1},
pigeon:{bird:1},
bo:{skin:'#c98d5e',hair:'#1f1715',top:'#2f6fd0',leg:'#3a3f4d',cut:'short',kid:1,cap:'#2f6fd0'},
pippa:{skin:'#f6d0b0',hair:'#d8622c',top:'#f4c53a',leg:'#4d7c6a',cut:'bun',kid:1,skirt:1},
marcus:{skin:'#6b4028',hair:'#17110f',top:'#ff8a5c',leg:'#2d3a55',cut:'afro',kid:1,bowl:1},
ines:{skin:'#dca77c',hair:'#3a2218',top:'#8d6bd1',leg:'#efe6d6',cut:'bob',kid:1,glasses:1},
flat:{skin:'#8d5a36',hair:'#1c1210',top:'#8fe3d4',leg:'#30405e',cut:'afro',kid:1},
sharp:{skin:'#8d5a36',hair:'#1c1210',top:'#ff7f9f',leg:'#30405e',cut:'afro',kid:1},
otis:{skin:'#f3c9a5',hair:'#e9c46a',top:'#a7c7ff',leg:'#a7c7ff',cut:'mop',kid:1},
duoduo:{skin:'#f2cba6',hair:'#17131a',top:'#7ccf6b',leg:'#33405c',cut:'bob',kid:1}};
const NAME={me:'{me}',her:'{her}',mom:['Auntie, {her}’s mum','阿姨（{her}的妈妈）'],ray:['Ray, cab driver','出租车司机 Ray'],okafor:['Principal Okafor','Okafor 校长'],moss:['Moss, tenor sax','次中音萨克斯手 Moss'],juno:['Juno, luthier','制琴师 Juno'],pal:['{pal}, glass artist','玻璃艺术家{pal}'],bro:['{bro}, pianist','钢琴家{bro}'],dani:['{dani}, producer','制作人{dani}'],tam:['{tam}, jazz guitarist','爵士吉他手{tam}'],finn:['{finn}, drummer','鼓手{finn}'],ada:['Ada, game shop','桌游店老板 Ada'],wren:['Wren, arts reporter','文化记者 Wren'],rfe:['The Rule Book','规则书'],mendy:['Mendy, clarinet','单簧管手 Mendy'],feld:['Mrs Feldman, baker','面包师 Feldman 太太'],vale:['Professor Vale','Vale 教授'],dez:['Dez, bass and bar','贝斯手兼酒保 Dez'],fare:['Passenger','乘客'],sal:['Sal, bartender','酒保 Sal'],zhou:['Chef Zhou 周师傅','周师傅'],lin:['Auntie Lin 林阿姨','林阿姨'],pawn:['Professor Pawn','兵教授'],serge:['Sergeant Dominant','属七警长'],dmitri:['Dmitri, hot dogs','热狗摊 Dmitri'],pigeon:['A pigeon','一只鸽子'],bo:'Bo',pippa:'Pippa',marcus:'Marcus',ines:'Ines',flat:['Flat (twin)','降降（双胞胎）'],sharp:['Sharp (twin)','升升（双胞胎）'],otis:'Otis',duoduo:['Duoduo 多多','多多']};

// ---------- Where people stand [x, z, facing] ----------
const SPOT={ray:[580,171,3.1],pal:[565.4,249,3.14],tam:[558.6,171,3.1],finn:[574.2,249,3.14],ada:[334,111.4,0],wren:[276,171,3.1],bro:[518,51,0],dani:[582,111,0],mendy:[578,369,3.14],feld:[562,369,3.14],vale:[98,231,0],dez:[578,111,0],dmitri:[116,171,3.1],pawn:[84,142,1.2],pigeon:[133,163,3],okafor:[76,290,0],moss:[430,188.6,3.1],juno:[158,111,0],sal:[218,111,0],serge:[262,111,0],zhou:[218,309,3.14],lin:[322,309,3.14],her:[561.4,249,3.14],
bo:[80,280,0],pippa:[88,284,1],marcus:[96,280,-1],ines:[103,284,0],flat:[84,273,0],sharp:[86.4,273,0],otis:[104,274,2],duoduo:[95,287,3]};

// ---------- Talk. g = greeting, t = [question, answer lines…] ----------
const TALK={
pal:{g:['Don’t touch the orange ones. They’re not orange because they’re pretty.','橙色的别碰。它们橙不是因为好看。'],t:[
[['Is glassblowing like playing a horn?','吹玻璃像吹管乐吗？'],['Exactly like it. You never see the breath, only the shape it leaves. Too much support and the wall goes thin. Sax players come in here and understand in one minute; guitarists ask me how fast I am.','一模一样。你看不见气，只看见它留下的形状。用力过头，壁就薄了。萨克斯手来这儿一分钟就懂，吉他手会问我手速多快。']],
[['What are you two making?','你们俩在做什么？'],['Shadow puppets with glass skins. {her} moves them, my glass colours the shadow. The shadow is the actual work. The glass is just the instrument.','玻璃皮的皮影。{her}来操纵，我的玻璃给影子上色。影子才是作品，玻璃只是乐器。']],
[['What’s it like sharing a studio with a fairy?','跟仙子共用工作室是什么感觉？'],['Good light, no ladder needed, glitter in the kiln. I’ve stopped fighting the glitter. It’s in the catalogue now.','光线好，不用梯子，窑里全是闪粉。我不跟闪粉斗了，已经写进作品目录里了。']]]},
bro:{g:['One moment. I’m listening to this note finish.','等一下，我在听这个音结束。'],t:[
[['How do you make a piano sing?','钢琴怎么才能唱歌？'],['By lying. The note starts dying the moment I play it. So I place the next one exactly inside its fading, and you hear a line. You do it with hammer-ons, I do it with timing.','靠骗。音一弹出来就开始消失，所以我把下一个音正好放进它的余音里，你就听见一条线。你靠击弦，我靠时机。']],
[['What does Bach say about chords?','巴赫怎么看和弦？'],['That there aren’t any. There are four people walking, and sometimes they’re in the same room. I think your Holdsworth would nod.','他会说没有和弦。只有四个人在走路，偶尔同处一室。我觉得你的 Holdsworth 会点头。']],
[['What was it like sharing a room with my guitar?','跟我的吉他住一个房间是什么感觉？'],['You practised the same two notes for a whole winter. I hated it. Then I noticed the second one kept getting quieter without getting smaller. I’ve been trying to do that on a piano ever since.','有一整个冬天你都在练同样两个音。我烦死了。后来我发现第二个音越来越轻，却没有变小。从那以后，我一直想在钢琴上做到这一点。']]]},
mendy:{g:['A guitar without a hole! Where does it keep its sorrow?','没有洞的吉他！它的忧愁放在哪儿？'],t:[
[['How does the clarinet cry like that?','单簧管怎么会那样哭？'],['The krekhts. A little sob at the end of the note: you close the throat, the pitch jumps and vanishes. It comes from the cantor’s voice, not from the instrument. On guitar, flick a finger up and choke it at once.','那叫 krekhts，音尾的一声小抽泣。喉咙一收，音高一跳就没了。它来自领唱者的嗓子，不是来自乐器。吉他上，手指往上一弹马上闷住。']],
[['Is freygish outside?','freygish 算调外吗？'],['Outside of what? Outside of your C major, maybe. Inside my grandfather’s kitchen it was the ceiling and the floor.','在什么外面？在你的 C 大调外面，也许吧。在我祖父的厨房里，它就是天花板和地板。']]]},
feld:{g:['Challah is Friday. Today you get rye and an opinion.','哈拉面包周五才有。今天有黑麦面包和我的意见。'],t:[
[['What can bread teach a musician?','面包能教音乐家什么？'],['To leave it alone. Beginners keep opening the oven. You play a phrase, now let it rise. Those two bars of nothing, that’s the yeast.','教他别去碰。新手老开烤箱看。你弹完一句，就让它发一会儿。那两小节的空白就是酵母。']],
[['Does the band play in the shop?','乐队在店里演奏吗？'],['Every morning, whether I like it or not. Mendy warms up on my flour sacks. The dough likes low notes.','每天早上都演，不管我愿不愿意。Mendy 坐在我的面粉袋上热身。面团喜欢低音。']]]},
vale:{g:['Office hours are whenever someone is confused in an interesting way.','只要有人困惑得有意思，就是我的答疑时间。'],t:[
[['Why did Holdsworth sound so unlike a guitarist?','为什么 Holdsworth 听着不像吉他手？'],['He removed the evidence. Little picking, so no attack. Distortion, so no decay. Wide stretches, so no box shapes. What is left is a line with no hands in it. Horn players recognise it immediately.','他把证据都清掉了。很少拨弦，所以没有起音。加失真，所以没有衰减。手指大跨度，所以没有固定把位。剩下的是一条看不见手的线，管乐手一听就认得。']],
[['What should I practise this week?','这周我该练什么？'],['One scale. Take any four of its notes as a chord, move each note up one step in the scale, and again, until you’re home. You’ll meet harmonies with no names. Write to me about the third one.','就一个音阶。从里面随便拿四个音当和弦，每个音沿音阶往上走一步，一直走到回家。你会遇到没有名字的和声。把第三个写信告诉我。']],
[['Is it too late to be original?','现在想要原创，会不会太晚？'],['He wanted a saxophone and got a guitar. Originality is often just a refusal to give the first wish back.','他想要萨克斯，到手的是吉他。原创往往只是不肯把最初的愿望退回去。']]]},
dez:{g:['Mind your head. It’s in the name.','小心头，店名写着呢。'],t:[
[['What does the bass player want from you?','贝斯手希望你怎么弹？'],['Land somewhere. You can go as far outside as you like, I’ve got the rope. Just tug it now and then so I know you’re alive.','找地方落脚。往外走多远都行，绳子在我手上。时不时拽一下，让我知道你还活着。']],
[['Brooklyn or Manhattan?','布鲁克林还是曼哈顿？'],['In Manhattan they listen with their arms folded. Here they listen with their coats on, because there’s no heating. I prefer the coats.','曼哈顿的人抱着胳膊听。这儿的人穿着大衣听，因为没暖气。我更喜欢大衣。']]]},
ray:{g:['Kid. Meter’s off. Talk to me.','小伙子，没打表，聊吧。'],t:[
[['How is driving like voice leading?','开车跟声部进行有什么关系？'],['Four lanes, four voices. Nobody jumps three lanes. Everyone slides over one and suddenly it’s a different chord.','四条车道，四个声部。谁也别横跨三条道，每人挪一格，和弦就变了。'],['Your man Holdsworth never saw chords as shapes, right? He saw a scale and let the four fingers drift through it. That’s traffic, kid.','你喜欢的 Holdsworth 不把和弦当成固定指型吧？他看见的是一整个音阶，四根手指在里面漂。这就是车流。']],
[['Why do my solos sound like a guitar?','为什么我的独奏听着还是吉他？'],['You brake at every string. Listen to a tenor cross the break: the good ones make you forget there’s machinery.','你每换一根弦就踩一次刹车。听次中音跨音区，厉害的人让你忘了那底下有机械。'],['Same trick as Second Avenue. Look three lights ahead and roll through.','跟开第二大道一样：眼睛看三个红绿灯以后，匀速滑过去。']],
[['Any relationship advice?','有恋爱建议吗？'],['Thirty-one years married. When she talks, I turn the radio down. Not off. Down. She notices.','结婚三十一年。她一说话我就把收音机调小。不用关，调小就行。她看得见。']]]},
dmitri:{g:['Mustard, onion, or existential question?','要芥末、洋葱，还是要聊人生？'],t:[
[['Can a hot dog stand teach phrasing?','热狗摊能教乐句吗？'],['Lunch rush: no pause, no profit. A saxophonist must breathe, so every sentence has an end. You guitarists never have to stop. This is your illness.','午高峰也得喘口气。萨克斯手必须换气，所以每句话都有结尾。你们吉他手不用停，这就是病根。'],['Sing the line while you play. When your air is gone, your phrase is gone. Eat something.','边弹边唱。气没了，乐句就该没了。吃点东西吧。']],
[['What about circular breathing?','那循环呼吸呢？'],['Rahsaan Roland Kirk, Evan Parker: they breathe in while they blow out. They worked years to earn the endless line you got for free. So make it cost something.','Rahsaan Roland Kirk、Evan Parker，边吹边吸。他们苦练多年才换来不断的长句，你白白就有。所以你得让它有点分量。']]]},
pawn:{g:['Sit. White to move, B♭ to resolve.','坐。白棋先走，降 B 待解决。'],t:[
[['How many scales are there, really?','音阶到底有多少个？'],['Fix the root and each of the other eleven notes is in or out. Two to the eleventh: 2,048. Seven-note ones: 462.','固定根音，其余十一个音各有“要”和“不要”。二的十一次方，2048 个。七声的有 462 个。'],['Holdsworth worked through them like this, by permutation, and threw out anything with more than four semitones in a row. The survivors he learned over the whole neck. Open your phone. The lab does the sums.','Holdsworth 就是这么排列组合推出来的，连续半音超过四个的扔掉，剩下的在整个指板上学。打开手机里的实验室，它替你算。']],
[['Does he name them Dorian, Phrygian…?','他用多利亚、弗里吉亚这些名字吗？'],['He preferred his own symbols. The mode names insist on a starting note. A scale has no first note, only a family, as a chessboard has no first square.','他更爱用自己的符号。调式名总强调从哪个音开始。可音阶没有第一个音，只有一家子，就像棋盘没有第一格。']],
[['What is a limited transposition?','什么叫有限移调？'],['Move a rook four squares and find yourself where you began. The diminished scale has three versions; Messiaen’s mode 3 has four. Symmetry means your fingers learn once and arrive many times.','车走四格又回到原处。减音阶只有三个版本，梅西安第三调式有四个。对称就是手指学一次，到处都能落地。']]]},
pigeon:{g:['Coo. I have been told I am a guitar player’s idea of a bird.','咕。有人说我是吉他手想象出来的鸟。'],t:[
[['How do you play without attack?','怎么弹才能没有起音？'],['I land with the volume down, then I arrive. He did it with a pedal: strike the chord in silence, swell it in, let several delays smear the edges.','我落地时先把音量关掉，再慢慢出现。他用音量踏板：无声中拨下和弦，再推起来，让几路延迟把边缘抹开。'],['No attack, no guitar. People look up and ask who brought the strings. It is only me.','没有起音，就没有吉他。人们抬头问谁带了弦乐队。只有我。']],
[['Do you miss anything?','你有遗憾吗？'],['Twelve of my cousins are loose in this city, one for each pitch. Walk into them gently. They like being named.','我有十二个表亲散落在城里，一个音高一只。轻轻走过去就好，它们喜欢被叫出名字。']]]},
okafor:{g:['Good morning, Mr {me}. The trombone is stuck in the ceiling again.','早上好，{me}老师。长号又卡在天花板里了。'],t:[
[['Can kids understand strange scales?','孩子能听懂怪音阶吗？'],['They have not learned that it is strange. Play them Lydian augmented and they say “space”. Adults say “wrong”.','没人告诉过他们那是怪的。你弹利底亚增五，他们说“太空”。大人说“弹错了”。']],
[['How do I hold their attention?','怎么抓住他们的注意力？'],['Like a horn section: give everyone a breath mark and a job. A child with a job stays on the ground. Literally, in our case.','像管乐声部一样：给每个人一个换气记号和一个任务。有任务的孩子不会飘走。在我们学校，这是字面意思。']]]},
moss:{g:['Bridge is free, the echo is good, nobody complains but the gulls.','桥上不要钱，回声好，只有海鸥抱怨。'],t:[
[['Why practise on a bridge?','为什么在桥上练？'],['Sonny Rollins did, on the Williamsburg, 1959 to ’61. Stepped away from the stage to get better. Imagine that: already great, and still going outside.','Sonny Rollins 就在威廉斯堡大桥上练过，1959 到 61 年。为了更好，他离开舞台。想想看，已经那么厉害了，还往外走。']],
[['What does a guitarist steal from a tenor?','吉他手该从次中音偷什么？'],['The tongue. We tongue a few notes and slur the rest. So pick one note, then hammer the others from nowhere. Holdsworth is known for avoiding pull-offs: he disliked the little “meow” they make.','偷舌头。我们只吐几个音，其余全连。所以你拨一个音，剩下的凭空敲出来。Holdsworth 出了名地避开勾弦，他不喜欢那声小小的“喵”。'],['And steal the lungs. He first wanted a saxophone, you know. The guitar was what he got.','还要偷肺。你知道吗，他最早想要的是萨克斯，到手的却是吉他。']],
[['What are sheets of sound?','“音瀑”是什么？'],['What Ira Gitler called Coltrane’s playing in ’58. He’d fit whole scales into a chord, in fives and sevens, so the bar line had to run to keep up.','1958 年 Ira Gitler 这样形容 Coltrane。他把整个音阶塞进一个和弦，五个一组、七个一组，小节线得跑着才追得上。'],['Try it on four notes per string. The odd groups stop sounding like an exercise.','每弦四音试试。奇数分组一出来，就不像练习曲了。']]]},
juno:{g:['Mind the glue. And the theremin. It’s in a mood.','小心胶水。还有特雷门琴，它今天心情不好。'],t:[
[['Can a guitar have lungs?','吉他能长肺吗？'],['The SynthAxe came close. Fretboard, trigger strings, no sound of its own, and Holdsworth fed it a breath tube so his air shaped the note. Atavachron, 1986, is a good door in.','SynthAxe 差不多做到了。有指板，有触发弦，自己不发声。Holdsworth 给它接了吹管，用气息塑造每个音。可以从 1986 年的《Atavachron》听起。']],
[['How should I set mine up for legato?','连奏该怎么调琴？'],['Light strings, low action, straight neck. You want a finger landing to be enough. Then use your right hand as a mute, not an engine.','细弦、低弦距、直琴颈。让手指落下就够响。右手负责消音，别当发动机。']],
[['Same note, different string?','同一个音，换根弦弹？'],['That’s your alternate fingering. A tenor player can play one pitch two ways and rock between them so it talks. You’ve got up to five places for one pitch. Use the colours.','这就是你的替代指法。次中音手用两种指法吹同一个音，来回晃，音就会说话。你一个音能有五个位置，用它们的颜色。']]]},
sal:{g:['Welcome to The Wrong Note. The police never come in here. They can’t stand the changes.','欢迎来到“错音”。警察从不进来，他们受不了这里的和弦。'],t:[
[['What makes an outside line land?','调外的句子怎样才落得住？'],['Conviction, and a way home. Leave by a semitone, keep the shape, come back on a strong beat. A drunk and a dancer both stagger. One of them knows where the floor is.','要坚定，还要有回家的路。移半音离开，保持形状，在强拍回来。醉汉和舞者都会踉跄，其中一个知道地板在哪。']],
[['Coltrane changes, in one glass?','用一杯酒讲讲 Coltrane 进行？'],['Three keys, a major third apart: B, G, E♭. An octave poured into three equal glasses. You get back to where you began, only dizzier.','三个调，相隔大三度：B、G、降 E。一个八度平分成三杯。喝完你回到原点，只是更晕。']]]},
serge:{g:['Tonality Police. I am a G7. I have been unresolved since 1983.','调性警察。我是 G7。从 1983 年起一直没有解决。'],t:[
[['What exactly is illegal?','到底什么违法？'],['Loud notes, dented taxis, and playing a ♯4 with intent. Play too many notes in the street and I must turn on the lights.','大声的音、撞瘪的出租车，以及蓄意弹 ♯4。在街上弹太多音，我就得拉警灯。']],
[['Have you tried not resolving?','你试过不解决吗？'],['My therapist says the same. In Debussy a dominant seventh may simply stand by the water and be a colour. I would like that.','我的心理医生也这么说。在德彪西那里，属七和弦可以只是站在水边，当一种颜色。我挺想那样。']]]},
zhou:{g:['Eat first, theory second.','先吃，再谈理论。'],t:[
[['Are dumplings a kind of scale?','饺子算一种音阶吗？'],['Eighteen folds, one skin, no gaps. When I started I pressed each fold hard. Pok, pok, pok. Now one hand flows and you cannot see where a fold begins. This is your legato, yes?','十八个褶，一张皮，没有缝。刚学的时候我一个一个用力捏，啪、啪、啪。现在一只手流过去，看不出哪里开始。这就是你的连奏吧？']],
[['What do you listen to back there?','您在后厨听什么？'],['The boil. When the pot goes quiet, somebody forgot it. Sal says a band is the same: the pause tells you who is paying attention.','听水开。锅一安静，就是有人把它忘了。Sal 说乐队也一样：停下来的时候，才知道谁在听。']]]},
lin:{g:['You are {her}’s guitar boy. Too thin. Sit.','你就是{her}的那个吉他小子。太瘦。坐。'],t:[
[['Are the four tones like bends?','四声像推弦吗？'],['Like your saxophone friend. First tone, he holds. Second, he scoops up. Third, he leans down and comes back. Fourth, he drops it. You already have the ear. You are only scared of the words.','像你那个吹萨克斯的朋友。一声他吹住，二声他滑上去，三声他沉下去再回来，四声他扔下来。你耳朵早就有了，你只是怕字。']],
[['What should I bring to meet her mother?','见她妈妈该带什么？'],['Fruit. And your two hands, for the dishes. Do not bring a solo.','带水果。再带两只手，洗碗。别带独奏。']]]},
her:{g:['You came! Sorry about the glitter. It gets in everything.','你来啦！不好意思到处是闪粉，翅膀一动就掉。'],t:[
[['How’s the puppet today?','今天的皮影怎么样？'],['The monkey’s elbow works. When I tilt the rod the whole arm follows, no jerk at all. You’d call it legato.','猴子的胳膊肘通了。我斜一下杆子，整条手臂就跟着走，一点不顿。你会说这叫连奏。']],
[['Do my scales bore you?','我讲音阶你会烦吗？'],['Not when you play me one and ask what I see. Yesterday’s was a staircase in fog. It’s the forty-minute lecture on why it isn’t Phrygian that I could live without.','你弹给我听，再问我看到什么，我就不烦。昨天那个是雾里的楼梯。至于花四十分钟论证它为什么不是弗里吉亚，那可以省。']],
[['What do my solos look like from up there?','从天上看，我的独奏是什么样子？'],['Everyone else’s notes go up like bubbles and pop. Yours lean on each other, so I can stand on them. That’s the no-attack thing, isn’t it? No edges to trip on.','别人的音像泡泡，飘上来就破。你的音一个靠着一个，我可以踩在上面。这就是你说的没有起音吧？没有会绊脚的边。'],['Horn players are similar. Moss’s long tones are practically a runway.','吹管乐的也这样。Moss 的长音简直是条跑道。']],
[['Are you tired?','你累吗？'],['A little. Thank you for asking before telling me about the diminished thing.','有一点。谢谢你先问我，再讲减音阶那事。']]]},
bo:{g:['I’m the L train. Stand clear.','我是 L 线地铁。请勿靠近车门。'],t:[[['What scale does the train play?','地铁弹什么音阶？'],['It goes eeeeEEEE and it never stops for breath. Mister, does the train have a saxophone in it?','它“咿咿咿——”一直叫，从来不换气。老师，地铁里面是不是有萨克斯？']]]},
pippa:{g:['My recorder sneezed.','我的竖笛打喷嚏了。'],t:[[['What came out?','喷出什么了？'],['A bubble with a B flat in it. I’m keeping it for winter.','一个泡泡，里面有个降 B。我要留到冬天。']]]},
marcus:{g:['You’ll have to speak to my manager.','有事请找我的经纪人。'],t:[[['The goldfish?','这条金鱼？'],['He says you rush. He says a phrase is one lap of the bowl, then you turn round.','他说你赶拍子。他说一句就是绕鱼缸一圈，然后转身。']]]},
ines:{g:['Is it a question if I already know?','我已经知道的事还算问题吗？'],t:[[['Why does this chord sound like outer space?','这个和弦为什么像太空？'],['Because nobody told it which way is down?','是因为没人告诉它哪边是下面吗？']]]},
flat:{g:['We’re a semitone apart.','我们俩差半个音。'],t:[[['Can you two sing together?','你们能一起唱吗？'],['If we stand very close it buzzes. That’s our favourite.','靠得很近的时候会嗡嗡响。那是我们最喜欢的。']]]},
sharp:{g:['I’m older by one fret.','我比她大一品。'],t:[[['Who taught you half-whole?','谁教你们半全音阶的？'],['Little step, big step, little step, big step. It’s just how we walk to school.','小步，大步，小步，大步。我们上学就这么走。']]]},
otis:{g:['Zzz… is it naptime in 7/8…','呼……是八七拍的午睡吗……'],t:[[['Otis, you’re floating.','Otis，你飘起来了。'],['That’s okay. I’m tied to my shoe.','没事，我跟鞋绑在一起。']]]},
duoduo:{g:['I can whistle and hum at once. It makes a third note nobody invited.','我能一边吹口哨一边哼，会冒出第三个没人请来的音。'],t:[[['Teach me something?','教我一句？'],['Sing the wrong note again, but on purpose. Then everyone thinks you’re the boss of it.','把错的音再唱一遍，这次故意唱。大家就以为它归你管。']]]},
mom:{g:['Have you eaten? That is how I say hello.','吃了吗？'],t:[[['What do you listen for?','您听音乐听什么？'],['Whether the person is showing off or telling me something. The slow one you played me: that one told me something.','听这个人是在显摆，还是在跟我说话。你弹给我听的那首慢的，它跟我说话了。']]]}};

// Anyone on the street: [who, line, a follow-up question, answer]
const STREET=[
[['Dog walker','遛狗的人'],['Six dogs, six leashes. I don’t conduct, I just keep the lines from crossing.','六条狗六根绳。我不指挥，只是别让线缠上。'],['Counterpoint?','这算对位吧？'],['The dachshund is the bass. He’s always late and he’s always right.','腊肠狗是低音。总是晚一点，总是对的。']],
[['Dental nurse','牙科护士'],['Reed players have such interesting teeth. The top ones hold the whole sound up.','吹簧片的人牙齿真有意思。上牙撑着整个声音。'],['What do guitarists have?','那吉他手呢？'],['Clenched jaws. Try playing with your mouth open. Your shoulders drop and the time gets wider.','咬紧的下巴。张着嘴弹试试，肩膀会松，拍子会变宽。']],
[['Bike courier','快递骑手'],['Never stop, never stomp. Momentum is everything.','不停，也不猛踩。全靠惯性。'],['Like hammer-ons?','像击弦？'],['Exactly. One push, then you ride it. If you pedal every note you’ll be dead by 14th Street.','对。推一下，然后滑。每个音都蹬一脚，到十四街你就没命了。']],
[['Structural engineer','结构工程师'],['A chord is a load. Voice it in wide intervals and air gets in.','和弦就是荷载。音程摆开，空气就进来了。'],['So stretch?','所以要大跨度？'],['Stretch gently. Holdsworth’s span was remarkable. Tendons are not replaceable. Warm up.','慢慢来。Holdsworth 的手指跨度很惊人，但肌腱没得换。先热身。']],
[['Birdwatcher','观鸟人'],['A blackbird never plays a scale from the bottom. It enters in the middle, as if you’d just tuned in.','乌鸫从不从最低音开始唱。它从中间进来，好像你刚调到这个台。'],['I always start on the root…','我总从根音开始……'],['Try the sixth. Leave on the ninth. Say nothing about it.','从六音试试。在九音离开。别解释。']],
[['Tired intern','疲惫的实习生'],['My calendar has no rests in it.','我的日程表里没有休止符。'],['A sax player would faint.','萨克斯手会晕过去的。'],['Then I’ll be a sax player. I’m going to stand here for one bar and breathe.','那我就当萨克斯手。我要站在这儿呼吸一小节。']],
[['Tap dancer','踢踏舞者'],['You hear five against four? That’s this subway grate and my left shoe.','你听见五对四了吗？就是这块地铁格栅和我的左脚。'],['How do you stay in time?','你怎么保持拍子？'],['I don’t count the fives. I know where they’ll meet and I enjoy the trip.','我不数五。我知道它们在哪儿碰头，路上享受就行。']],
[['Perfumer','调香师'],['Top note, heart note, base note. The strange one goes in the middle, in a tiny amount.','前调、中调、后调。最怪的那味放中间，只放一点点。'],['Like a ♯5?','像 ♯5？'],['Alone it’s petrol. Inside a major seventh it’s a peach skin.','单闻是汽油。放进大七和弦，是桃子皮。']],
[['Crossword setter','填字游戏作者'],['A good clue is fair but sends you the wrong way first.','好谜面很公平，但先把你带偏。'],['A deceptive cadence!','阻碍终止！'],['Seven letters, “tenor who climbed thirds”. Oh, that’s eight. C-O-L-T-R-A-N-E.','七个字母，“爬三度的次中音”。哦，是八个。COLTRANE。']],
[['Swimmer','游泳的人'],['Breathe every three strokes and both sides get equal work.','每三下换一次气，两边就练得一样多。'],['Phrase in threes over four?','四拍上走三的分组？'],['I don’t know what that is, but my shoulders do.','我不知道那是啥，但我肩膀知道。']],
[['Retired bassoonist','退休的巴松手'],['Everyone forgets the double reeds. We’ve been playing outside since before there was an inside.','大家总忘了双簧管乐器。还没有“调内”的时候，我们就在调外了。'],['Any advice?','有建议吗？'],['Play a whole tone too softly. Then softer. The interesting part is just before it disappears.','把一个长音吹得太轻，再轻一点。快消失之前那一刻最有意思。']],
[['Tourist','游客'],['Is this the way to… sorry, is that one guitar or two?','请问去……等等，这是一把吉他还是两把？'],['Just the one. Thumb and fingers.','就一把，用拇指和手指。'],['Oh! Then you must be very good, or very lost.','哦！那你不是很厉害，就是迷路了。']]];
const OUCH=[['That was a flat nine!','这一下是降九！'],['I was mid-phrase!','我一句还没说完！'],['Resolve that, buddy!','给我解决了，老兄！'],['No attack, you said!','你不是说没有起音吗！'],['My other hip is in 7/8!','我另一边胯是八七拍的！']];
const LEND=[['Take it. I was going nowhere in 4/4 anyway.','开走吧，反正我也只是在四四拍里打转。'],['Bring it back in the same key.','记得原调归还。'],['You look like a man late for second grade. Go.','你看着像小学二年级要迟到的人。去吧。'],['Mind the clutch, it swings.','小心离合，它带摇摆。']];
// Shops and doors on the map
const PLACE={brother:[510,51,['{bro}’s place by the river','{bro}家（河边）'],'N'],bakery:[570,369,['Feldman’s Bakery','Feldman 面包房'],'K'],bar:[570,111,['The Low Ceiling','矮天花板酒吧'],'D'],newschool:[90,231,['The New School','New School'],'V'],gallery:[270,171,['Gallery','画廊'],'G'],shell:[660,303,['Prospect Park bandshell','展望公园露天舞台'],'O'],home:[570,171,['Home','家'],'H'],school:[90,291,['P.S. 88½','88½ 小学'],'S'],studio:[570,249,['Glass & Shadow studio','玻璃与皮影工作室'],'♥'],food:[210,309,['Zhou’s Dumplings','周记饺子'],'Z'],shop:[330,309,['Lin’s Everything','林记杂货'],'L'],luth:[150,111,['Strings & Reeds','弦与簧'],'J'],club:[210,111,['The Wrong Note','错音酒吧'],'W'],police:[270,111,['Tonality Police','调性警察局'],'P'],bridge:[423,187,['The bridge','大桥'],'B'],bus:[30,51,['Bus terminal','客运站'],'T'],hard:[750,231,['Hardware & Moonlight','五金与月光'],'M'],fount:[90,163,['The park','公园'],'F'],office:[330,111,['Ada’s game shop','Ada 桌游店'],'♟'],rank:[30,111,['Taxi rank','出租车站'],'X'],stage:[150,163,['Park stage','公园舞台'],'★']};
