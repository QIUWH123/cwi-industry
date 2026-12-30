// Guide copy only. Keep site IDs and machine values in the original data.
function chineseGuide({sites,regions,regionGuides,milestones,equipment,gases}){
 const copy=new Map();
 function lines(pairs){
   for(const row of pairs.trim().split('\n')){
     const [english,chinese]=row.split('|');
     if(!chinese)throw Error('Incomplete translation '+english);
     copy.set(english,chinese);
   }
 }
 lines(`
Cinema|影院
CWI Cinema|CWI 影院
7 films|7 部短片
Watch trailer|观看预告片
Trailer|预告片
Long Roads|漫漫长路
Field Notes|荒野手记
Play film|播放短片
Previous film|上一部
Next film|下一部
The film couldn’t load.|视频加载失败。
Try again|重试
Open video|打开视频
What Survived|幸存之物
Bread for the Road|留给过路人的面包
The Last Torch|最后一支火把
Night Freight|夜行货列
One Tank Short|还差一个储罐
The Bell Below|地底钟声
The Fourth Piece|第四块陶片
Seven cave carrots. Six to eat, one to plant. Outside the bunker, even the soil is dead.|七根洞穴胡萝卜。六根充饥，一根留着种。可走出地堡才发现，连土都死了。
A stranger left bread by the road. Can I grow enough wheat in the ash to leave a loaf for the next traveller?|陌生人在路边给我留了面包。灰烬里能长出足够的小麦，让我也给下一个过路人留一条吗？
A steel bridge will get me across the ravine. Then I draw the night shift.|有了钢桥，我就能穿过峡谷了。偏偏这时轮到我上夜班。
Eight buckets of biodiesel, a dark lighthouse and one last train across the bay.|八桶生物柴油，一座熄灭的灯塔，还有最后一班穿越海湾的列车。
The fuel line needs a tank. All I have is one cracked block of glass and one cloudy one.|供油管线上还差一个储罐。手里只有两块玻璃，一块开裂，一块浑浊。
A bell rings underground. I follow it down, keeping the torches on my right.|钟声从地底传来。我循声往下走，沿途把火把插在右手边。
A pickaxe, a sheaf of wheat and a map. The last piece of the pot is still buried in Kiln Court.|一把镐、一捆小麦和一张地图。最后一块陶片还埋在窑炉大院。
`);
 // These are guide titles. Keep the machine-readable IDs and shared URLs stable.
 const packName='机械动力：废土工业';
 const titles={
   "cold-rinse":"冷水浴场",
   "red-ticket":"红色取样单",
   "freight-row":"货运街区",
   "kiln-court":"窑炉大院",
   "dry-mile":"旱途水塔",
   "shift-change":"交班岗亭",
   "dead-weight":"重载地磅",
   "white-lung":"白肺集尘塔",
   'last-lift':'最后一次吊装',railhead:'余烬货运站',ironworks:'双栈桥工厂',mill:'钢梁磨坊',
   foundry:'落灰铸造厂',basin:'积水厂房',scrapyard:'炉渣堆场',depot:'警示岗',
   pipeworks:'管道交汇站',brickworks:'蓝砖工场',barrels:'油桶驿站',plateyard:'钢板工场',
   frame:'钢架基座',cement:'水泥墩',pinion:'孤零的小齿轮','oil-stand':'供油台',
   handwheel:'手轮控制站',stockpile:'传动杆储藏点','alloy-shed':'合金库房','gear-train':'齿轮组',
   'two-drums':'双桶堆场',manifold:'管道沟',timber:'木料装卸区',kiln:'余烬磨坊',
   drive:'白石传动台',char:'焦木货架',cinders:'灰砖基脚',scaffold:'脚手架尽头',
   switch:'断轨斜坡',canisters:'储罐架',washhouse:'灰烬洗选场'
 };
 const names=new Map([['Create Wasteland Industry',packName],['Forsaken Land','遗弃之地'],['Smoldering Barren','余烬荒原']]);
 for(const site of sites)if(titles[site.id])names.set(site.name,titles[site.id]);
 // The hero has a fixed line break between the two halves of the wordmark.
 copy.set('Create Wasteland','机械动力');
 copy.set('Industry','废土工业');
 const ruins={
   "cold-rinse":["工人浴室", "工人把沾满灰尘的装备留在蓝色雨棚下，洗净后从白门离开。排水沟上方还悬着四根钢管。", "从蓝色雨棚下进去，沿着一排挂钩走过木篮，绕到储物柜后面就能进入冲洗区。", "透过破损的天窗找一找工具箱。沿地面的排水格栅走，就能回到白门一侧的出口。"],
   "red-ticket":["矿石化验室", "一袋袋矿石送到红色雨棚下。工人把矿样从小窗递到里间，交给同伴研磨、焙烧。", "从破损的收料窗口出发，沿柜台走过砂轮，就能看到两座已经熄火的炉膛。", "工具箱就在样品台后面。沿着当年运送矿袋的通道就能走出化验室。"],
   "freight-row":["货运区", "门房前的黄线一直延伸到汽车衡。地磅后方，理货室和修理车间之间还架着一条断开的运料廊。", "从折断的栏杆旁进场，沿黄线上坡，再登上理货室的楼梯俯瞰道路。", "把可见层数调到五层，找一找运料廊的断口。院子里的缺口通往地磅下方。"],
   "kiln-court":["窑炉区", "窑炉旁立着一排浅色过滤塔。料斗破裂后，物料洒满了筛分车间外的院子。", "沿中央通道穿过过滤塔下方。可以走左侧楼梯，也可以绕过窑炉前往另一端的出口。", "从上方观察粉尘从窑室通往集尘器的路径。最高的几座塔只剩空壳。"],
   "dry-mile":["水塔", "高架水箱曾靠重力给路边的水槽供水。如今水箱已经干涸，断裂的立管悬在下方。", "沿磨损的道路经过水槽，站在残梯旁，透过桁架向上看。", "逐层降低高度，露出水箱底板。阀壳还在，这里却已无水可取。"],
   "shift-change":["门房", "断裂的栏杆旁有一间蓝砖小屋，工人们曾在这里打卡。", "从栏杆断口走过，旁边另有一扇门通往玻璃后的值班室。", "两块并排的活板门是柜门。留意靠墙的木桶。在货运街区的入口也能见到这座岗亭。"],
   "dead-weight":["汽车衡", "货运街区的地磅下藏着一套齿轮机构，表面铺着铁板。", "沿斜坡登上格栅。秤台旁的缺口通往两格高的检修通道。", "剖开秤台就能看到三只钢齿轮。地磅只随货运街区一同生成。"],
   "white-lung":["集尘器", "窑炉大院的检修通道上方矗立着一排白色空心塔。透过外壳的缺口可以看到锈迹。", "从集尘器下方穿过。楼梯通向工具桶，对面的缺口通向材料库。", "把剖面降到白色外壳下方，查看里面生锈的机械外壳。这组集尘塔只在窑炉大院生成。"],
   "last-lift":["维修车间", "工人曾从带警示条纹的装卸口运入磨损的传动杆。机器早已不见，吊具还悬在空荡荡的机座上方。", "从两块警示牌之间进入。越过铁链望向西墙，灯笼照亮了两只钢齿轮的轮齿。", "货运街区里有一间较小的维修车间。要放置完整版，请在开发版中进入已开启作弊的测试世界，运行以下指令。"],
 railhead:['铁路侧线','两条短轨沿坡道通向钢制站台。边缘的铁柱涂着醒目的条纹，隔着飞灰也能辨认。','顺着铁轨上坡，转动模型看看条纹立柱后方。从这里能看出装卸平台的地板已经所剩无几。','钢板和矿渣砖垫高了路基。切到俯视，沿着焦黑地面上的残轨看过去。'],
 ironworks:['工业场地','两条铁制栈道将遍布碎矿渣砖的场地分隔开来。中间的空地曾用来搬运重物。','从宽阔的泥地出发，沿着钢梁走到栈道楼梯，再绕过较高的残墙，就能找到另一处作业区。','从上方看，小型机械紧靠钢架，而传动杆和管道则一堆堆散落在场地各处。'],
 mill:['磨坊','高耸的梁柱下，石磨和损坏的传动装置还在原处。边缘的蓝砖让这座小磨坊格外显眼。','找到贴砖的墙，沿头顶的横梁望去。把视角降到栈道下方，就能看到地面的钢齿轮和管道。','齿轮的位置标出了当年的动力传递路线。观察它们之间的空隙，想象传动杆是怎样把磨坊连起来的。'],
 foundry:['铸造场','覆满灰烬的地基上散落着混凝土、矿渣砖和一长排倒塌的机械。旧厂几乎占满了整片空地。','先沿外围走一圈。浅色的闪长岩和混凝土在深色地面上很醒目。转向栈道楼梯，就能看到工位之间的空隙。','顺着残留的钢管弯头回到机架旁。废墟里还有工作盆和石磨，旁边堆着传动杆。'],
 basin:['机械基座','旧机座里积满了水。锈蚀的机壳和结构钢仍支撑着破损地板的边缘。','从铁板地面望向对岸的高架栈道遗迹。从敞开的一侧看，栈道下的梁柱更清楚。','留意水面与栈道的高度差，再沿着水流看向栈道下方。游戏中水流的走向会随周围地形改变。'],
 scrapyard:['废料场','弯曲的栏杆和煤渣砖的白边勾勒出旧废料分拣场的轮廓。烧焦的木料横倒在砖地上。','从残存的台阶转向断梁，对比高架栈道和下方的分拣区。','调低可见层数，查看原来的地基。大型机械的残骸旁散落着几小堆零件。'],
 depot:['零件仓库','从远处看，只有一座矮龙门架和一张褪色的警示标贴能让人认出这块小小的仓储区。','沿正面的横梁走，脚下的贫瘠泥土逐渐换成了钢板。这里曾是工人搬运大件的地方。','机壳背后露出一只大型钢齿轮的轮廓。警示牌可以用来认路，容器里的物品却未必与标记有关。'],
 pipeworks:['管道站','一条尚存的钢管从几座机架间穿过，两端是浅色混凝土。周围的建筑几乎都已坍塌。','沿着裸露的管道进入。从上方看，管道的转弯处一目了然，不会被钢筋挡住。','这条管线还固定在地面上。可以把这些弯头与大厂区里散放的管道堆作个比较。'],
 brickworks:['加工区','灰烬覆盖的地面上露出一道褪色的蓝砖。矿渣砖台阶和烧焦的原木标出了场地边界。','从蓝砖墙角绕入，沿残存的地板边缘走向低矮的金属框架。','从上方能看清砖地与灰烬的交界。周围的零件中还嵌着一个工作盆。'],
 barrels:['物资回收点','四只油桶、一处带警示条纹的墙角和一截断栏杆，组成了这个路边小站。','从开阔的一侧能看到油桶紧挨着支架摆放。这里没有室内空间，绕一圈就能看完。','和Ashfall Foundry比起来，这里只有六格宽，一道警示条纹就足以充当地标。'],
 plateyard:['维修平台','泥土下露出几块钢板，标出了旧工作台面的位置。','从裸露的钢筋旁出发，沿高低不平的边缘走到钢板与铁板交接的地方。','俯视时能看清零散的金属铺板。其间还能看到一只桶和一堆管道。'],
 frame:['钢制支架','几座钢架仍横跨在一排浅色石块上。','留意斜撑和砖墙边那捆传动杆。','转向支架敞开的一侧。透过空隙就能看出原来的支撑结构还剩多少。'],
 cement:['梁柱支座','一根短钢柱立在坚实的水泥墩边缘。','从锈蚀的钢筋旁靠近，转向较高的梁柱，查看水泥墩顶部。','从地面很容易错过那堆传动杆。俯视时，水泥的浅色背景能衬出它们的轮廓。'],
 pinion:['传动装置残骸','一只钢齿轮靠着一排断裂的矿渣砖。','绕过石化木，直到能看清整只齿轮的正面。','齿轮上方露出几根生锈的钢筋头。沿着原来的传动方向只剩下几块台阶。'],
 'oil-stand':['燃料站','一只红油桶立在钢栏杆和风化横梁之间的空隙里。','顺着梁柱向下找到钢板边缘，检查油桶两侧。','从上方看，传动杆堆的圆形端面与旁边的方形框架形成鲜明对比。'],
 handwheel:['控制台','风化的金属架下留着一只巨大的曲柄轮。','绕着横梁走，直到能看见轮辐。机壳之间还有一枚褪色的警示标志。','沿着穿过手轮的轮轴望去。损坏的机械旁散落着传动杆和钢管。'],
 stockpile:['堆料平台','一大捆传动杆搁在开裂的砖石和废料之间。','从浅色混凝土的转角开始，检查裸露钢筋后方的凹处。','调低可见层数，就能看到旧地板的边缘。地基内还有一小块可疑的泥土。'],
 'alloy-shed':['仓库','浅色工业机壳和深色铁架勾勒出一间小仓库。','沿着明亮的面板绕过拐角，走向断木。框架间还留着一个木篮。','透过交叉斜撑，可以看到旧机壳旁的废料。'],
 'gear-train':['齿轮传动组','两只大钢齿轮占据了这座仅六格宽的机座。','转动模型，让一只齿轮侧对你，另一只正对你。两者之间还有一只小齿轮。','余下的传动杆散落成堆。沿着轮毂的方向看，就能推测原来的传动路线。'],
 'two-drums':['储存场','两只桶夹在铸铁支架和浅色工业面板之间。','找到短短的栈道楼梯，沿着那排支架走向桶边。','从上方看，机壳之间的铺板和混凝土仍勾勒出旧储存区的轮廓。'],
 manifold:['检修沟','一条钢管沿着下沉的结构钢槽铺设。','沿砾石边缘靠近，朝两条厚重金属构件之间看下去。','顺着管道的弯折处往前看。低处有两堆传动杆和一片翻动过的泥土。'],
 timber:['装卸区','石化原木和低矮的铸铁框架梁围着残存的装卸平台。','绕过外露的木料，就能看到紧靠深色金属的箱子。','沿台阶边缘寻找两小堆传动杆的端面。断木的端面纹理更暗。'],
 kiln:['加工场','烧焦的原木和残缺的钢架下铺着大片矿渣砖。','从蓝砖处出发，沿抬高的金属板走向残存的机械。','找找工作盆和两种尺寸的钢齿轮。机架间的空隙暗示了传动装置曾从哪里穿过。'],
 drive:['传动支架','一只大型钢齿轮竖立在浅色混凝土块旁。','绕到混凝土一侧，直到能从钢架之间看到齿轮。','看看齿轮的中心。轮毂标出了缺失的传动杆曾经高出砖面多少。'],
 char:['储物架','一堆烧焦的原木两旁，分别是一个小篮子和一段钢脚手架。','从木料一侧走近，越过焦黑的端面望向篮子。','原木间还能看到一小堆钢管。转动模型，换个角度区分这两种材料。'],
 cinders:['砖砌基脚','深色砖块和烧焦的木头上还压着几块浅色煤渣砖。','沿交错的砖台阶绕到外露的钢筋旁。','对比木料的端面。这一小片遗迹里同时保留着烧焦的原木和石化原木。'],
 scaffold:['检修踏板','一排断裂的矿渣砖上方还留着一级钢制踏板。','从低矮的台阶靠近，透过脚手架顶部往里看。','踏板上放着一小捆传动杆。支架下颜色较深的地方还有一堆废料。'],
 switch:['铁路路基','两段短轨沿着焦木垫成的路基向上延伸。','站在坡脚，沿着铁轨找到最后一根完好的枕木。','从侧面能看出木料是怎样撑起斜坡的。坡顶附近还有一小堆传动杆。'],
 canisters:['物资架','杂乱的钢架和破损的机械外壳之间还放着两个储罐。','沿着外露的铁板边缘走，看看最高的那摞支架背后。','这里的成捆物资中既有传动杆，也有管道。数零件前，先比较一下它们的端面。'],
 washhouse:['工作盆平台','浅色混凝土和几块蓝砖标出了露天加工区的四角。','找到最高的混凝土块，沿着钢筋向下找到工作盆和篮子。','从上方沿储罐旁破损的地板望向覆灰的边缘，留意翻动过的灰烬。']
 };
 for(const site of sites){
   const local=ruins[site.id];
   if(local)['kind','intro','route','find'].forEach((field,i)=>copy.set(site[field],local[i]));
 }
 lines(`
Blocks & Components|方块与零件
Blocks & Components. Arrow keys rotate, plus and minus zoom, Home resets.|方块与零件。按方向键旋转，加减键缩放，Home 键复位。
Block family|方块类别
Frames & trusses|框架与桁架
Gearboxes|齿轮箱
Gearbox type|齿轮箱类型
Horizontal gearbox|十字齿轮箱
Vertical gearbox|竖直齿轮箱
Six-way gearbox|六向齿轮箱
Casing|机壳
No casing|无机壳
Andesite casing|安山机壳
Brass casing|黄铜机壳
Industrial casing|工业外壳
Stainless steel casing|不锈钢机壳
Previous option|上一个选项
Next option|下一个选项
Ores|矿石
Ore|矿石种类
Host rock|围岩
Sample type|样本类型
Ores in rock|岩层矿石
Mineral deposits|矿床
Mineral deposit|矿床
Mineral|矿物
Deposit|矿床
Stone|石头
Deepslate|深板岩
Granite|花岗岩
Diorite|闪长岩
Andesite|安山岩
Tuff|凝灰岩
Basalt|玄武岩
Claystone|黏土岩
Schist|片岩
Gneiss|片麻岩
Shale|页岩
Gypsum|石膏
Limestone|石灰石
Siltstone|粉砂岩
Sulfur ore|硫磺矿石
Quartz ore|石英矿石
Copper ore|铜矿石
Coal ore|煤矿石
Iron ore|铁矿石
Fluorite ore|氟石矿石
Redstone ore|红石矿石
Silver ore|银矿石
Tin ore|锡矿石
Gold ore|金矿石
Diamond ore|钻石矿石
Emerald ore|绿宝石矿石
Lapis lazuli ore|青金石矿石
Zinc ore|锌矿石
Lead ore|铅矿石
Nickel ore|镍矿石
Lithium ore|锂矿石
Cassiterite|锡石
Cooperite|硫铂矿
Chalcocite|辉铜矿
Magnesite|菱镁矿
Magnetite|磁铁矿
Halite|岩盐
Chromite|铬铁矿
Pentlandite|镍黄铁矿
Sphalerite|闪锌矿
Rutile|金红石
Hematite|赤铁矿
Azurite|蓝铜矿
Malachite|孔雀石
Petzite|碲金银矿
Lignite|褐煤
Sulfur|硫磺
Bauxite|铝土矿
Galena|方铅矿
The casing stays still as the wheel turns. Watch the teeth through the gap between the two halves.|齿轮转动时，机壳保持静止。透过上下两半机壳之间的空隙就能看到轮齿。
Four shaft ends sit in the same horizontal plane. Rotate the gearbox to see the solid top and bottom.|四个传动杆端口位于同一水平面。转动模型，可以看到封闭的顶面和底面。
The top and bottom shafts connect to a pair of horizontal shafts. Use this layout to carry rotation between floors.|顶部和底部的传动杆与一对水平传动杆相连，适合在楼层之间传递动力。
Each face has a shaft. Turn the model to follow the drive along all three axes.|六个面都有传动杆。转动模型，查看动力如何沿三个轴向传递。
Look for a mineral core framed by dark stone. This rim distinguishes a deposit from ore scattered through rock.|矿床中心露出矿物，四周包着一圈深色岩石。普通矿石的矿物则零散地分布在岩石中。
Keep the ore selected and change the host rock to compare the color and grain around it.|选定一种矿石，切换围岩，对比矿物周围岩石的颜色和纹理。
Cogwheels|齿轮
Chains|锁链
Frame|框架
Truss|桁架
Frame panel|框架板
Frame beam|框架梁
Small cogwheel|小齿轮
Large cogwheel|大齿轮
Small shaftless cogwheel|无轴小齿轮
Large shaftless cogwheel|无轴大齿轮
Chain drive|链传动
Steel|钢
Cast iron|铸铁
Lead|铅
Brass|黄铜
Nickel|镍
Copper|铜
Constantan|康铜
Zinc|锌
Aluminum|铝
Wood|木材
Andesite alloy|安山合金
Industrial iron|工业铁
Stainless steel|不锈钢
Iron|铁
Shape|形状
Cogwheel type|齿轮类型
Material|材质
Cogwheel limit|齿轮转速上限
Chain limit|锁链转速上限
Look through the openings on each face. The diagonal braces form an X.|透过框架的各个侧面，可以看到两根斜撑交叉成 X 形。
Follow one rail from end to end. Turn the truss to run the rails along a wall or stand them upright.|沿着一根纵梁看向另一端。转动桁架，可让纵梁沿墙横放或竖直立起。
View it edge-on. The panel covers the bottom three pixels of a block.|从侧面看，框架板只占方块底部的三格像素。
A beam fits along one of the twelve edges of a block. Compare its profile with the flat frame panel.|框架梁可沿方块的十二条棱之一放置。试着从侧面对比框架梁和框架板。
Both cogwheels turn at the same speed. In your build, the cogwheels may have a lower speed limit than the chain.|两个齿轮的转速相同。实际搭建时，齿轮的转速上限可能低于锁链的上限。
Look at the hub from the side. No shaft extends beyond the face of this wheel.|从侧面观察轮毂。这个齿轮的两侧都没有传动杆伸出。
The shaft passes through the hub and turns with the wheel. Choose a shaftless wheel to compare the center.|传动杆穿过轮毂，与齿轮一同转动。切换到无轴齿轮，对比轮毂的形状。
Sample terrain|示例地形
Sample terrain shows where the foundation meets the ground. The surrounding landscape varies in each world.|示例地形展示了地基与地面的衔接。实际地貌因世界而异。
Pipes & pumps|管道与泵
Fluid pipe|流体管道
Glass pipe|玻璃流体管道
Smart pipe|智能流体管道
Mechanical pump|动力泵
Pipe fitting|管道组件
The rims mark the two open ends. In a connected run, straight sections share a narrow joint.|管口的凸缘标出了两端。连成直线的管段之间只有一道窄接缝。
Use a wrench on a straight pipe to add a window. Rotate the model to see the opening between the two rims.|用扳手点击直管即可加装观察窗。转动模型，看看两端凸缘之间的窗口。
The filter sits on the side of the pipe. Turn the model to trace the flow path between the two ends.|过滤器位于管道侧面。转动模型，沿着两端的管口查看流体的通路。
The middle gear turns around the pipe. Watch the end housings stay in place as the gear spins.|中间的齿轮绕管道旋转。注意观察，齿轮转动时两端的泵壳保持不动。
Weathered glass|风化玻璃
Steel trusses|钢桁架
Rusted casings|锈蚀的机壳
Ash dirt|灰烬泥土
Ladder|梯子
Barrel|木桶
Petrified planks|石化木板
Cast iron frame beams|铸铁框架梁
Structural steel|结构钢
District detail|街区局部
Inside this district|街区内的建筑
View the district|查看所在街区
Detail|局部
Steel cogwheels|钢齿轮
Shafts|传动杆
Steel pipes|钢管
Rail|铁轨
Oil barrels|油桶
Cast iron pipes|铸铁管
Millstone|石磨
Basins|工作盆
Steel cogwheel|钢齿轮
Steel plates|钢板
Basin|工作盆
Steel frame|钢框架
Iron plating|铁板
Scrap|废料
Rebar|钢筋
Weathered girder|风化梁柱
Cement|水泥
Slag bricks|矿渣砖
Petrified timber|石化木
Oil barrel|油桶
Steel bars|钢栏杆
Large crank wheel|大型曲柄轮
Concrete|混凝土
Aluminum casings|铝机壳
Wooden basket|木篮
Valve handle|阀门手柄
Grindstone|砂轮
Tool chest|工具箱
Cast iron frames|铸铁框架
Steel pipe|钢管
Barrels|桶
Catwalk stairs|栈道楼梯
Iron plates|铁板
Steel frames|钢框架
Sticky basket|黏性篮子
Steel scaffolding|钢脚手架
Cinder blocks|煤渣砖
Rails|铁轨
Burnt logs|烧焦的原木
Canisters|储罐
Canister|储罐
`);
 const areas=[
  ['远山下，浅色岩层横穿山坡。','沿裸露的岩层一路下到谷底。','远看，钢柱很像一棵光秃的树。仔细看树干之间有没有交叉斜撑，或是笔直延伸的栈道。','谷底铺着贫瘠泥土。走出成片的灰烬树林，就能看到倒木、散落的卵石和露出地面的灰烬石。','选一丛树当路标。沿空地边缘走，越过倒木观察前方。走到第一根钢梁时回头看一眼，记住回去的路。','Girder Mill 的蓝砖是个醒目的路标。沿支架向下找到石磨，再看看附近地面上有没有散落的传动杆。','Girder Mill 的 3D 模型'],
  ['阳光照在起伏的灰烬、焦木和带条纹的立柱上。','从焦土上露出的轮廓寻找遗迹。','一截截焦黑的树干从灰烬中冒出。从山脊上望去，你最先发现的可能是两道铁轨，或是一排混凝土。','深色地面上间或露出灰烬贫瘠泥土和波纹状的积灰。寻找烧焦的木料、枯灌木和棱角分明的矿渣砖。','先从高处扫视地面，再沿铁轨走到尽头。穿过废墟之前，先绕裸露的地基走一圈。','在Cinder Railhead，沿斜坡上的轨道走向带条纹的钢柱。从侧面更容易看清残破的站台。','Cinder Railhead 的 3D 模型']
 ];
 areas.forEach((row,i)=>['alt','subtitle','intro','terrain','route','landmark','caption'].forEach((k,j)=>copy.set(regionGuides[i+1][k],row[j])));
 const stages=[
  ['记住回家的路','你在地堡里醒来，只剩下零碎的记忆。清点物资，读完第一份野外笔记，走进废土前别忘了标记入口。'],
  ['凑齐第一套零件','在遗迹里寻找传动杆、齿轮和管道。也许只需跑一趟，就能凑齐第一间车间缺少的零件。'],
  ['让生产线持续运转','先用传动杆带动搅拌机，再着手建造高炉。开始下一炉前，先为熔融金属、炉渣和废气安排好去处。'],
  ['重建星门','旧星门只剩残骸。从回收的记录中拼出它的设计图，再让工厂生产重建星门所需的精密部件。']
 ];
 stages.forEach((row,i)=>row.forEach((v,j)=>copy.set(milestones[i][j],v)));
 lines(`
Skip to content|跳到正文
CWI home|CWI 首页
Field guide|废土指南
Wasteland field guide|废土生存指南
Wasteland Field Guide · Create Wasteland Industry|废土生存指南 · Create Wasteland Industry
Overview|概览
Regions|区域
Systems|系统
Progression|游戏进程
Structures|建筑
About|关于
Search|搜索
Search the field guide|搜索废土指南
Language|语言
Show navigation|打开导航
Close navigation|关闭导航
Cross the ash fields, rebuild your industry and piece together the Stargate.|穿越灰烬覆盖的荒原，重建工业，组装星门。
Get 0.5.0 Beta Fix|下载 0.5.0 Beta 修复版
Getting started|安装指南
Regions & Biomes|区域与生物群系
Region 01|区域 01
Region 02|区域 02
Pale seams of rock cut through the hills. Down in the valleys, look for the straight lines of steel walkways between the ash trees.|浅色岩层穿过起伏的山坡。走进谷地，留意灰烬树林间笔直的钢制栈道。
Charred trunks rise from rippled ash. A striped pillar or a section of rail can mark the edge of a buried factory yard.|焦黑的树干从波纹状的积灰中探出。带条纹的立柱或一截铁轨，可能就是尘封厂区的边界。
Browse sites|查看建筑
On the horizon|远处的地标
Underfoot|地表特征
Finding a route|探索路线
In the field|实地观察
Explore in 3D|查看 3D 模型
Regional structures|区域建筑
Browse this region|查看本区全部建筑
Gas & pollution|气体与污染
Special machines|特殊机器
Heat & metallurgy|热量与冶金
Progression milestones|游戏进程里程碑
Awaken in the Bunker|在地堡中醒来
Scavenge the Wastes|搜寻废土物资
Rebuild Industry|重建工业
Construct the Stargate|建造星门
Find a ruin|寻找遗迹
Project notes|项目笔记
Back to field guide|返回指南
Structure archive|建筑图鉴
Filter structures by region|按区域筛选建筑
All sites|全部区域
All structures|全部建筑
Terrain and weathering change how these ruins look in the world. The full Last Lift workshop is available by command only.|地形和风化会改变遗迹在世界中的外观。完整版的「最后一次吊装」维修车间只能通过指令放置。
About CWI|关于 CWI
Build a working factory among the remains of the last one.|在旧厂的废墟上，让工厂重新运转。
Create Wasteland Industry is a Minecraft modpack built around Create. Recover parts from industrial sites, route fluids and connect machines into a production line.|Create Wasteland Industry 是一款以 Create 为核心的 Minecraft 整合包。你可以在工业遗迹中回收零件，铺设流体管道，将机器连成生产线。
Join Discord|加入 Discord
CWI modpack source on GitHub|在 GitHub 上查看 CWI 整合包源码
What makes CWI different?|CWI 有什么独特之处？
Machines depend on what you build around them. A blast furnace needs heat and a gas supply, and you have to make room for slag as well as metal. If either output backs up, production can stop.|机器能否持续运转，取决于周围的配套设施。以高炉为例，除了供热和供气，还得为炉渣和金属分别预留空间。任何一处输出堵塞，都可能让生产停下来。
What’s the world like in CWI?|CWI 的世界是什么样的？
Each region has its own terrain and industrial ruins. In Forsaken Land, old mills stand among groves of ash trees and moss covers patches of stonework. In the Smoldering Barren, stretches of rail cross scorched ground and end at broken loading platforms.|每个区域都有独特的地形和工业遗迹。Forsaken Land 的灰烬树林间矗立着旧磨坊，石墙上零星长着苔藓。Smoldering Barren 的铁轨穿过焦土，尽头是破败的装卸平台。
Where can I get the modpack?|在哪里下载整合包？
For this guide, download|本指南对应的版本是
CWI 0.5.0 Beta Fix for Minecraft 1.21.1|适用于 Minecraft 1.21.1 的 CWI 0.5.0 Beta 修复版
. It requires NeoForge and Java 21. For Minecraft 1.20.1, use the|。请使用 NeoForge 和 Java 21。若要玩 Minecraft 1.20.1，请下载
Credits|鸣谢
Back to top|回到顶部
Structure viewer|建筑查看器
Manual placement only|仅限手动放置
Development template|开发版模板
Copy section reference|复制章节标识
Copy link|复制链接
Close|关闭
Show field notes|显示野外笔记
Expand viewer|展开查看器
Rotate left one degree|向左旋转 1°
Rotate right one degree|向右旋转 1°
Start automatic rotation|开始自动旋转
Pause automatic rotation|暂停自动旋转
Zoom out|缩小
Zoom in|放大
Reset camera|重置视角
Loading 3D…|正在加载 3D 模型…
Loading layers…|正在加载分层…
Layer lighting could not load. Select a layer to retry.|分层光照加载失败，请重新选择层数。
Still view|静态预览
3D could not load. Reopen this site to try again.|3D 模型加载失败，请重新打开此建筑。
View|视图
Exterior|外观
Cutaway|剖视
Overhead|俯视
Terrain|地形
Layers|层数
Visible layers|可见层数
Drag to rotate · Shift + arrow keys for 1° steps · Scroll to zoom · Shift-drag to pan|拖动旋转 · Shift + 方向键微调 1° · 滚轮缩放 · 按住 Shift 拖动平移
Drag to rotate · Tap arrows for 1° steps · Pinch to zoom · Use two fingers to pan|拖动旋转 · 点击箭头微调 1° · 双指缩放或平移
Size · X Y Z|尺寸 · X Y Z
Blocks|方块数
On approach|如何靠近
Field notes|野外笔记
Look for|留意这些物资
Previous site|上一处
Next site|下一处
Show the pack’s texture colors without preview lighting|关闭预览光照，查看整合包原始材质颜色
Unlit|无光照
Restore preview lighting|恢复预览光照
Texture could not load. Click to retry.|材质加载失败，点击重试。
Last Lift on sample terrain|示例地形中的 Last Lift
Sample terrain, with the loading bay turned east.|示例地形，装卸区朝东。
Section copied|已复制章节标识
Link copied|已复制链接
Copy the address bar link|请复制地址栏中的链接
Search field guide|搜索废土指南
Search biomes, machines, ruins…|搜索生物群系、机器、遗迹…
Close search|关闭搜索
Guide|指南
Archive|图鉴
System|系统
Region|区域
Special machine|特殊机器
No matches. Try “steel”, “mill” or “steam”.|没有找到匹配项。试试“钢”“磨坊”或“蒸汽”。
The Stargate project|星门计划
Stargate dialing device with a red center button|中央有红色按钮的星门拨号器
The dialing device represents the Stargate project. Check the quest book for the parts you need.|拨号器是星门计划的标志。所需零件请查看任务书。
What would it take to build the Stargate again?|重建星门需要什么？
Recovered knowledge|找回失落的知识
Keep an eye out for old manuals and project records. A drawing can explain how two parts fit together. A damaged log might tell you why they mattered to the people who built them.|留意旧手册和项目记录。一张图纸可以说明两个零件如何装配，一篇残缺的日志或许能告诉你，当年的人们为何如此看重它们。
Reconstruction|重建
Rebuilding the gate is the long-term goal of CWI’s story. It gives your mines, furnaces and production lines a shared purpose.|重建星门是 CWI 故事的长远目标。矿场、熔炉和生产线都将为这一工程服务。
This is a story overview. Check your build’s quest book for playable milestones.|这里介绍的是故事背景。当前版本可完成的目标请以任务书为准。
Back to progression|返回游戏进程
Credits & feedback|鸣谢与反馈
Structures by CWI, with block designs from Minecraft, Create, Create Deco, The Factory Must Grow, Create Diesel Generators, Create Connected, Miner’s Delight and other pack contributors.|建筑由 CWI 团队设计。方块来自 Minecraft、Create、Create Deco、The Factory Must Grow、Create Diesel Generators、Create Connected、Miner’s Delight 及其他整合包贡献者。
The two region photos are in-game screenshots from the CWI CurseForge description. The cover, structures and equipment use block models and textures from the development pack. The bunker entrance is an example build. The Stargate symbol comes from the Milky Way dialing device model in SGJourney Refreshed. The guide animates real texture frames and moving parts. Lighting and machine operation are previews. Site names are guide labels. Terrain and weathering vary in a world.|两个区域的实景截图均来自 CWI 的 CurseForge 介绍页。封面、建筑和设备展示采用开发版的方块模型与材质。地堡入口为示例建筑，星门图标取自 SGJourney Refreshed 的银河系拨号器模型。指南使用实际材质帧和活动部件制作动画。光照和机器运转仅供预览。建筑名称由指南拟定，游戏中的地形和风化效果会有所不同。
Type by the Anton, Barlow and IBM Plex projects.|字体来自 Anton、Barlow 和 IBM Plex 项目。
Report a pack issue|反馈整合包问题
or|或
suggest a guide correction|提交指南勘误
. Include the build you used.|。请注明使用的版本。
CWI 0.5.0 Beta Fix runs on Minecraft 1.21.1 with NeoForge. The 3D previews use the development build, so some structures and textures may differ from this download.|CWI 0.5.0 Beta 修复版适用于 Minecraft 1.21.1 和 NeoForge。3D 预览取自开发版，部分建筑和材质可能与下载版本不同。
Choose your build|选择版本
older Forge beta|旧版 Forge Beta
. For installation help, visit|。安装遇到问题时，请前往
.|。
Start a fresh world|创建新世界
Set the 1.21.1 profile to use Java 21. Launch that profile, select|将 1.21.1 实例的 Java 版本设为 Java 21。启动实例后选择
Singleplayer|单人游戏
, then choose|，再选择
Create New World|创建新的世界
. Keep older saves in their original profiles.|。旧存档请保留在原来的实例中。
`);
 const machineText={
   extractor:['熔岩抽取机','动力输入端位于泵组上方。熔岩抽取机头部紧贴下方的喷发基岩。'],
   engine:['斯特林引擎','加热器位于引擎正下方。将外露的传动杆接入车间的动力网络。'],
   furnace:['高炉','逐层安装加固件，每层先装四角，再装四边。第二层正面要给控制器留出位置。'],
   vessel:['搅拌釜','透过侧面的玻璃，可以看到密封釜内的搅拌头。'],
   incubator:['培养器','两层搁板共放置八个密封培养皿。将视角转到底部，可以看到传动装置旋转。'],
   basin:['敞口工作盆','气体可以从敞开的顶部逸出。试试给同一个工作盆盖上盖子。'],
   covered:['带盖工作盆','调低可见层数，查看盖子下方的工作盆。'],
   tank:['钢储液罐','切换气体，透过密封钢储液罐的视窗观察罐内的变化。'],
   pipes:['钢流体管','气体沿弯管到达开口端。出口堵塞或被液体淹没时，气体会停止逸出。']
 };
 for(const [key,[name,caption]] of Object.entries(machineText)){
   const [, ,en,description]=equipment[key];
   copy.set(en,name);copy.set(description,caption);
   copy.set(en+'. Arrow keys rotate, plus and minus zoom, Home resets.',name+'。方向键旋转，加减键缩放，Home 键重置视角。');
 }
 const gasText={
   steam:['蒸汽','注意盆沿上方。蒸汽会上升到高处的栈道，很快就会散去。','浓密的蒸汽会挤走氧气。气体过滤无法补回玩家失去的氧气。'],
   carbon_dioxide:['二氧化碳','观察盆沿下方和地面。即使生产线已经停机，检修坑内仍可能长时间积聚气体。','二氧化碳会导致虚弱和缓慢。气体过滤无法阻止吸入二氧化碳造成的影响。'],
   ammonia:['氨气','爬上楼前先查看工作盆上方。氨气比蒸汽消散得慢。','氨气会造成伤害，还可能导致失明。气体过滤保护呼吸道，眼部防护保护眼睛。'],
   chlorine:['氯气','观察气体越过盆沿后的流向。这几种气体中，氯气下沉最明显，容易流向低处的作业区。','氯气可能在玩家失明前就已造成伤害。气体过滤保护呼吸道，眼部防护保护眼睛。']
 };
 for(const gas of gases){
   const [name,route,effect]=gasText[gas.id];
   copy.set(gas.name,name);copy.set(gas.route,route);copy.set(gas.effect,effect);
   copy.set('The tank stores '+gas.name.toLowerCase(),'罐内储存的是'+name);
   copy.set(gas.name+(gas.buoyancy>0?' rises':' sinks'),name+(gas.buoyancy>0?'上升':'下沉'));
 }
 lines(`
Machine state|机器状态
Machine|机器
Idle|待机
Working|运行
Drag to rotate|拖动旋转
Visible machine layers|机器可见层数
Choose a gas and compare what happens in a tank, an open or covered basin, and a steel pipe.|选择一种气体，比较它在钢储液罐、敞口或带盖工作盆和钢流体管中的表现。
Choose a machine to check its drive, connections and operating limits.|选择一台机器，查看传动方式、连接位置和运行条件。
Adjust the blast furnace, then lower the visible layers to inspect the heaters and the lining.|调整高炉配置，再调低可见层数，查看加热器和炉衬。
Gas|气体
Gas source|气体来源
Containment|气体密封
A sealed steel tank holds gas until you draw it out. Connect a steel pipe to carry it to another machine.|密封的钢储液罐会一直储存气体，直到你将它抽出。接上钢流体管就能将气体输送至其他机器。
The lid holds the gas|盖子能封住气体
Opening or removing the lid lets gas escape if the space above is clear. Closing it stops new releases while any gas already in the room continues to disperse.|上方没有遮挡时，打开或移走盖子会让气体逸出。盖好后不会再有气体逸出，已经进入房间的气体仍会继续扩散。
The jet shoots out of the open end, then bends upward. Connect the outlet to a tank to collect the gas.|气体从管口喷出，随后向上飘。将出口接到储罐上即可收集气体。
The jet shoots out of the open end, then bends downward. Connect the outlet to a tank to collect the gas.|气体从管口喷出，随后向下沉。将出口接到储罐上即可收集气体。
Airborne gas|空气中的气体
Elapsed|经过时间
Player exposure|对玩家的影响
Release interval|释放间隔
One release|单次释放
Every 5 s|每 5 秒释放一次
Each jump adds the same amount of gas. If the previous cloud is still dispersing, gas builds up.|曲线每次跃升都代表释放了等量的气体。上一次的气体尚未散尽时，再次释放就会造成积聚。
Pause drift|暂停扩散
Play drift|继续扩散
The cloud shows how the gas drifts. The graph tracks how much remains in the air.|气团展示气体漂移的方向，曲线显示空气中剩余的气体量。
Shaft speed|转速
How fast should the incubator run?|培养器需要多高的转速？
Eight independent slots · 64 RPM minimum|8 个独立槽位 · 最低 64 RPM
Each slot tracks its own timer. Replacing a plate resets that slot. Extra speed above the minimum will not shorten its processing time.|每个槽位独立计时。更换培养皿会重置对应槽位的计时。达到最低转速后，继续提速也不会缩短培养时间。
What is under the engine?|引擎下方的热源是什么？
Heater|热源
Passive heater|被动加热器
Kindled burner|加热中的燃烧室
Seething burner|超级加热中的燃烧室
The engine reads the heater directly below it. Check the load on the network before adding another machine.|引擎的输出取决于正下方的热源。接入更多机器前，请先检查动力网络的应力负载。
What makes the vessel different?|搅拌釜有什么特点？
Sealed mixing · 3 tanks of 1,000 mB|密封搅拌 · 3 个 1,000 mB 储罐
The vessel retains gas. Supply items through the four input slots and use pipes for fluid transfers.|搅拌釜能封存气体。物品从四个输入槽加入，流体通过管道输送。
Check the minimum speed for your recipe. The shaft can turn in either direction.|请确认配方要求的最低转速。传动杆可以双向旋转。
How much lava can you extract?|能抽取多少熔岩？
Pump count|泵的数量
Assumes a valid floor and assembly, enough stress capacity and an empty output tank.|计算假定底座和机器组装正确，应力容量充足，且输出储罐为空。
Each pump needs at least 128 RPM to extract lava.|每个泵的转速至少要达到 128 RPM 才能抽取熔岩。
Idle · no lava output|待机 · 无熔岩输出
No lava below 128 RPM|低于 128 RPM，无法抽取熔岩
Total heat|总热量
Reinforcement|加固程度
Furnace height|炉身高度
No heaters installed|尚未安装加热器
Add a passive heater to start warming the furnace.|安装被动加热器，开始预热高炉。
This setup can reach the 1,900 superheat threshold.|当前配置可以达到 1,900 的超级加热阈值。
Increase both heat and reinforcement to reach 1,900.|同时提高热量和加固程度，才能达到 1,900。
Raise the heat input to reach 1,900.|增加供热，使温度达到 1,900。
Add reinforcement to raise the temperature limit to 1,900.|增加加固件，将温度上限提高到 1,900。
Superheated|超级加热
Heated|加热
Warming|预热
Cold|冷却
Lockbox assembly|锁箱压制
Trace the two pressing cycles that can open a recovered lockbox.|查看如何通过两轮压制开启回收的锁箱。
Feed a lockbox into the mechanical press. The sequence runs three presses per cycle and takes two cycles to finish.|将锁箱送入动力冲压机。每轮冲压三次，共需两轮。
Mechanical press|动力冲压机
Previous operation|上一步
Next operation|下一步
After the sixth press|第六次冲压后
The two possible results have equal weight. A package can be collected. An intact lockbox can go back to the start, so keep its return path clear.|两种结果的概率相同。得到包裹就收集起来，得到完整的锁箱就送回起点。记得留出回送通道。
Start with one recovered lockbox. Use the arrows to follow it through the press.|从一个回收的锁箱开始。点击箭头逐步查看冲压过程。
The sequence is complete. Sort the result before sending another box through.|冲压完成。先分拣产物，再送入下一个锁箱。
First cycle complete. Send the cracked lockbox through all three presses again.|第一轮结束。让破损锁箱再经过三次冲压。
`);
 for(const name of regions.slice(1)){
   copy.set('Explore '+name,'探索 '+name);
   copy.set('Browse sites in '+name,'查看 '+name+' 的建筑');
 }
 for(const {name} of sites){
   copy.set('Explore '+name+' in 3D','查看 '+name+' 的 3D 模型');
   copy.set(name+' exterior',name+' 外观');
   copy.set('Rotate '+name+' with the arrow keys. Shift and arrows turn by one degree. Plus and minus zoom. Home resets.',
    '方向键旋转 '+name+'，按住 Shift 可微调 1°。加减键缩放，Home 键重置视角。');
 }
 for(const [original,local] of names)copy.set(original,local);
 // Apply the same glossary to captions, inline references and accessible names.
 for(const [key,value] of copy){
   let localized=value;
   for(const [name,local] of names)if(localized.includes(name))localized=localized.replaceAll(name,local);
   copy.set(key,localized.replace(/([一-龥]) +(?=[一-龥])/g,'$1'));
 }
 const patterns=[
   [/^(\d+) seconds$/,"$1 秒"],
   [/^View all (\d+) structures$/,'查看全部 $1 处建筑'],
   [/^In-game screenshot · (\d+) regional ruins$/,'游戏实景截图 · $1 处遗迹'],
   [/^(\d+) pumps?$/,'$1 个泵'],
   [/^([\d,]+) mB every 40 ticks$/,'每 40 游戏刻抽取 $1 mB'],
   [/^Pump load at this speed is ([\d,]+) SU\.$/,'当前转速下泵的应力负载为 $1 SU。'],
   [/^(Rated output · )?(\d+) RPM · ([\d,]+) SU capacity$/,(_,idle,rpm,su)=>(idle?'额定输出 · ':'')+rpm+' RPM · 应力容量 '+su+' SU'],
   [/^([\d /]+) points$/,'$1 点'],[/^([\d /]+) armor$/,'$1 加固值'],
   [/^(\d+) blocks$/,'$1 格'],[/^4 to 8 courses above the heaters · (\d+) reinforcement positions$/,'热源上方可建 4 至 8 层 · 共 $1 个加固位置'],
   [/^(\d+) cast iron$/,'$1 个铸铁加固件'],[/^(\d+) steel$/,'$1 个钢制加固件'],
   [/^(\d+) passive$/,'$1 个被动加热器'],[/^(\d+) kindled$/,'$1 个加热燃烧室'],[/^(\d+) seething$/,'$1 个超级加热燃烧室'],
   [/^([\d,]+) target$/,'目标温度 $1'],
   [/^Idle preview\. (.+)$/,(_,note)=>'待机预览。'+translate(note)],
   [/^The amount halves every (\d+) seconds\..+$/,'气体量每 $1 秒减半。拖动滑块查看两分钟后还剩多少气体。'],
   [/^([\d.]+) × one release in the air$/,'空气中残留量为单次释放量的 $1 倍'],
   [/^([<\d.]+)% of the original release remains$/,'残留量占初始释放量的 $1%'],
   [/^Cycle (\d)$/,'第 $1 轮'],[/^(\d) of 6 presses$/,'已冲压 $1 / 6 次'],
   [/^The cracked lockbox .+ for (\d+) more press(es)?\.$/,'破损锁箱是中间产物，还需冲压 $1 次。'],
   [/^↑ ↓\s+Navigate$/,'↑ ↓ 选择'],[/^Enter\s+Open$/,'Enter 打开'],[/^Esc\s+Close$/,'Esc 关闭']
 ];
 copy.set('Half-life','半衰期');copy.set('CWI Field Guide','CWI 废土指南');
 function translate(text){
   if(copy.has(text))return copy.get(text);
   for(const [re,replacement] of patterns)if(re.test(text))return text.replace(re,replacement);
   if(text.includes(' · '))return text.split(' · ').map(translate).join(' · ');
   return text;
 }
 return translate;
}
