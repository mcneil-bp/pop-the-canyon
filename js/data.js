// ================= GAME DATA =================
// Shared tiers; each area scales values (vm) and costs (cm) and renames tools/helpers.
const BASE={
  pop:{val:[4,12,30,80,220,650,2000,6000],cost:[0,150,1200,9000,60000,400000,2.5e6,15e6],range:[14,14,16,18,24,30,40,50]},
  kpc:{names:['Bare hands','Corn gloves','Shucking claws','Golden gloves','Corn whisperer','Kernel magnet','Cob crusher'],val:[15,30,60,120,240,500,1000],cost:[0,50,500,4000,30000,250000,2e6]},
  rad:{names:['One cob at a time','Scythe','Rake of many','Corn vacuum','Combine backpack','Corn tornado'],val:[0,2.5,5,8,12,25],cost:[0,300,5000,50000,400000,3e6]},
  bag:{names:['Pockets','Bucket','Wheelbarrow','Grain sack','Silo backpack','Truck bed','Pocket dimension','Black hole bag'],val:[60,200,600,2000,6000,20000,80000,300000],cost:[0,80,700,6000,45000,350000,2.5e6,15e6]},
  // rides: the go-kart is fast; the hover tractor and rocket scooter can float out over the canyon
  boots:{names:['Sneakers','Butter boots','Popcorn go-kart','Hover tractor','Rocket scooter'],val:[6,8,12,15,20],cost:[0,500,20000,600000,1.5e7],ride:[0,0,'kart','hover','rocket']},
  price:{names:['Plain','Salted','Butter','Caramel','Cheddar','Kettle corn','Truffle'],val:[1,1.5,2.5,4,6,9,14],cost:[0,800,8000,70000,500000,3.5e6,20e6]},
  help:[{c:100,r:2},{c:1400,r:12},{c:18000,r:90},{c:250000,r:700},{c:3e6,r:5000}],
  hupCost:[25,400,6000],hupAt:[5,15,30],hupNames:['Overtime','Double shift','Gold plated'],
  // helpers evolve on their own when you own enough of them: new look and 1.5× output each time
  evoAt:[10,20,30,40],evoNames:['Shiny','Turbo','Golden','Cosmic'],evoMul:1.5
};
const AREAS=[
  {id:'gulch',name:'Sunset Gulch',zN:64,zS:-62,Z:10,enterMsg:'',stand:{text:'POP SHOP',bg:'#ffd23a',fg:'#b8241a',stripe:'#e2362a',main:0xe2362a},goal:2e9,goalTxt:'2,000,000,000',vm:1,cm:1,gk:25,
   bands:[0xb8482c,0xd4663a,0xe98d55,0xc85436,0xf3b27a,0xae3f28,0xdc7a46],rimA:0x5a8a30,rimB:0x8f9a48,sand:0xd9a06a,floor:0x9a5a34,cob:0xffcf3a,husk:0x9cc25a,
   tools:['Magnifying glass','Hair dryer','Heat lamp','Microwave ray gun','Kettle cannon','Lava hose','Orbital laser','Pocket sun'],toolModel:[0,1,2,3,4,5,6,7],
   helpers:[['Popcorn cart','Pops away on the rim'],['Corn robot','Harvests and pops by itself'],['Crop duster','Bombs the canyon from above'],['Volcano vent','Erupts pure popcorn'],['Popcorn blimp','Rains popcorn from the sky']],helperModel:['cart','robot','duster','volcano','blimp'],
   projects:[['Popcorn union contract','Every helper works 50% harder',1e9,{help:1.5}],['Hype megaphone','Max Hype goes from ×2 to ×2.5',1.8e9,{hype:2.5}],['Butter pipeline','Popcorn sells for 40% more',2.8e9,{price:1.4}],
     ['Helper training camp','Every helper works 60% harder',4e9,{help:1.6}],['Stadium speakers','Max Hype goes to ×3',5.5e9,{hype:3}],['Golden kernel mine','Every helper works 80% harder',7.5e9,{help:1.8}]],
   finds:{kind:'Souvenir',verb:'Pick up',hold:0,gk:3,items:['Lost camera','Flip-flop','Sunglasses','Tour map','Selfie stick','Snow globe','Rubber duck','Foam finger']},
   miles:[{p:.03,t:'The river is buttered',s:'Nobody will ever swim there again.'},{p:.14,t:'Tour bus: lost',s:'It was a lovely tour.'},{p:.25,t:'Knee deep for a giant',s:'Keep going.'},
     {p:.37,t:'The balloon escaped!',s:'Popcorn reached the basket. It panicked.',fx:'balloon'},{p:.5,t:'Halfway up the walls',s:'The whole state smells like a movie theater.'},
     {p:.64,t:'Goodbye, giant cactus',s:'It died doing what it loved: standing there.'},{p:.76,t:'Canyon Lodge: snowed in',s:'Well, popcorned in.'},
     {p:.89,t:'The arch is buried',s:'The rim is in sight!'},{p:.96,t:'Almost overflowing',s:'One last push.'}]},
  {id:'badlands',name:'Dinosaur Badlands',zN:-62,zS:-190,Z:-126,rideTheme:1,toolK:.3,welcome:2e5,enterMsg:'The rockslide is clearing. The Dinosaur Badlands are open. Follow the rim south.',stand:{text:'DINO POPS',bg:'#ffd23a',fg:'#2f6a3a',stripe:'#3f8a5a',main:0x3f8a5a},grassTint:0xe8d890,goal:1e11,goalTxt:'100,000,000,000',vm:40,cm:120,gk:40,
   bands:[0x8f7f8a,0xb8a38f,0x6f6574,0xd9c2a2,0x9e8070,0x5f5868,0xc4b0a0],rimA:0x8f9a52,rimB:0xb3a866,sand:0xcbb08a,floor:0x6a5a5a,cob:0xb46ae0,husk:0x7aa850,
   tools:['Flint and steel','Tar pit torch','Dino breath bellows','Lava lamp blaster','Meteor chunk','Geyser cannon','Volcano in a jar','Extinction button'],toolModel:[8,9,10,11,12,13,14,15],
   helpers:[['Popcorn raptor','Sprints to the edge and kicks popcorn in'],['Pterodactyl bomber','Dive-bombs the canyon'],['T-rex stomper','Stomps popcorn into the canyon. When it gets hungry, walk up with kernels in your bag to feed it for a giant stomp!'],['Brachiosaurus','Sneezes popcorn across the canyon'],['Meteor shower','Hot rocks pop everything they hit']],helperModel:['raptor','ptero','trex','brachio','meteor'],
   projects:[['Raptor union contract','Every helper works 50% harder',5e10,{help:1.5}],['Roar amplifier','Max Hype goes from ×2 to ×2.5',9e10,{hype:2.5}],['Tar-to-butter refinery','Popcorn sells for 40% more',1.4e11,{price:1.4}],
     ['Dino boot camp','Every helper works 60% harder',2e11,{help:1.6}],['Meteor-powered speakers','Max Hype goes to ×3',2.75e11,{hype:3}],['Amber kernel mine','Every helper works 80% harder',3.75e11,{help:1.8}]],
   finds:{kind:'Fossil',verb:'Dig up',hold:1.4,gk:4,items:['Raptor claw','Trilobite','Ammonite','T-rex tooth','Pterodactyl wing','Dino egg shard','Triceratops horn','Stegosaurus plate','Fossil fern','Mystery skull']},
   miles:[{p:.03,t:'Tar pit: sealed',s:'The mammoth inside says thanks.'},{p:.16,t:'The giant egg is buried',s:'Hope it was not about to hatch.'},{p:.3,t:'Ankle deep for a T-rex',s:'It would not have been able to reach anyway.'},
     {p:.43,t:'T-rex: re-extinct',s:'Gone again. Delicious this time.'},{p:.55,t:'Past halfway',s:'Paleontologists are furious.'},{p:.68,t:'The great ribcage is gone',s:'Something very big ate something very big.'},
     {p:.85,t:'Fossil cliffs buried',s:'Future paleontologists will be very confused.'},{p:.96,t:'Almost to the rim',s:'One last push.'}]},
  {id:'frozen',name:'Frozen Night',PX:37,Z:-199,rideTheme:2,grassK:0,goal:5e13,goalTxt:'50,000,000,000,000',vm:1600,cm:9600,gk:60,night:1,toolK:.3,welcome:1e8,
   enterMsg:'The avalanche is melting. Frozen Night is open. Head south around the bend.',
   stand:{text:'COCOA CORN',bg:'#e8f6ff',fg:'#2a5ab8',stripe:'#5a8ad8',main:0x4a7ad8},grassTint:0xdff0ff,field:0xc8d4e4,
   bands:[0x7a8fb8,0x9fb3d8,0x5f6f9a,0xc8d8f0,0x8a9cc8,0x4f5f8a,0xb0c4e8],rimA:0xf2f6ff,rimB:0xd6e2f2,sand:0xe6eef8,floor:0x4a5a8a,cob:0x7ad8ff,husk:0xd8f0ff,
   tools:['Hand warmer','Hot cocoa mug','Campfire on a stick','Space heater','Reverse snowblower','Dragon puppet','Aurora wand','Sun in a snow globe'],toolModel:[16,17,18,19,20,21,22,23],
   helpers:[['Penguin crew','Waddles over and flings popcorn in'],['Snowplow truck','Plows the rim and dumps popcorn over the edge'],['Yeti snowball crew','Rolls giant popcorn snowballs to the edge. Run into one to kick it in for a bonus!'],['Corn combine','Harvests frost corn and pops it on the spot'],['Aurora cannon','Charges up and blasts the northern lights into the canyon. Stand next to one to supercharge it!']],helperModel:['penguin','plow','yeti','combine','aurora'],
   projects:[['Penguin union contract','Every helper works 20% harder',2.4e9,{help:1.2}],['Hot cocoa breaks','Every helper works 30% harder',7.8e9,{help:1.3}],['Igloo concert hall','Max Hype goes from ×2 to ×2.5',3e10,{hype:2.5}],['Hot butter pipeline','Popcorn sells for 25% more',1.2e11,{price:1.25}],
     ['Snow day training','Every helper works 35% harder',3.9e11,{help:1.35}],['Northern lights show','Max Hype goes to ×3',1.5e12,{hype:3}],['Frost kernel mine','Every helper works 40% harder',4.8e12,{help:1.4}],['Polar popcorn export','Popcorn sells for 25% more',1.44e13,{price:1.25}]],
   finds:{kind:'Frozen treasure',verb:'Chip out',hold:1.2,gk:5,items:['Frozen mitten','Lost snowboard','Ice skate','Penguin egg','Frozen fish','Yeti footprint','Tiny sled','Ice crown','Mammoth tusk','Snowman carrot']},
   miles:[{p:.03,t:'The river froze. Then got buttered.',s:'Ice skating is cancelled.'},{p:.08,t:'First snowball fight: lost',s:'The popcorn always wins.'},{p:.13,t:'Igloo village: evacuated',s:'Everyone moved to the snack bar.'},{p:.19,t:'The penguins approve',s:'The highest honor in the Frozen Night.'},
     {p:.25,t:'Waist deep for a yeti',s:'He seems pretty happy about it.'},{p:.31,t:'The icicles are dripping butter',s:'Nobody can explain this.'},{p:.37,t:'The skating rink is gone',s:'Figure eights in popcorn now.'},{p:.44,t:'Snow day declared',s:'School is cancelled. Forever.'},
     {p:.5,t:'Halfway up the ice walls',s:'The northern lights are reflecting off butter.'},{p:.56,t:'The yeti went home',s:'He took a souvenir bucket.'},{p:.62,t:'The frozen mammoth is buried',s:'Out of the ice, into the popcorn.'},{p:.68,t:'Hot cocoa river',s:'Somebody had to try it.'},
     {p:.75,t:'Giant snowman: buried to the nose',s:'His carrot is the last thing above the popcorn.'},{p:.81,t:'The pines are next',s:'Snow on top, popcorn below.'},{p:.88,t:'The frozen falls are covered',s:'A popcorn waterfall, finally.'},{p:.96,t:'Almost overflowing',s:'One last push.'}]},
  {id:'jungle',name:'Jungle Falls',mir:1,Z:-96,goal:1.2e15,goalTxt:'1,200,000,000,000,000',vm:64000,cm:250000,gk:90,jungle:1,toolK:.3,welcome:2.6e9,rideTheme:3,
   enterMsg:'The vines are parting. Jungle Falls is open. Head north up the far side of the canyon.',
   stand:{text:'TIKI POPS',bg:'#2f9a45',fg:'#ffe066',stripe:'#e2762a',main:0x2f9a45},grassTint:0xb8f07a,field:0x6a4a2a,
   bands:[0x4a6a34,0x5f5a40,0x3a5a2e,0x6a7a44,0x4f4a36,0x5a7a3a,0x3f5030],rimA:0x3a8a30,rimB:0x2a6a28,sand:0x3f8030,floor:0x2a5a46,cob:0xff9a3a,husk:0x9ad84a,
   tools:['Coconut cracker','Tiki torch','Firefly jar','Banana blaster','Parrot squawker','Lava orchid','Thunder drum','Sunbeam through the canopy'],toolModel:[24,25,26,27,28,29,30,31],
   helpers:[['Monkey crew','Swing through the trees tossing popcorn in. Sometimes they toss you a golden banana bunch: catch it for a bonus!'],['Toucan squadron','Flies over the canyon dropping beakfuls of popcorn'],['Waterfall wheel','A water wheel by the falls. Step on its lever to open the floodgate and make it spin like crazy!'],['Elephant shower','Sucks up kernels and sprays popcorn out of its trunk'],['Temple idol','An ancient stone head that breathes popcorn fire']],helperModel:['monkey','toucan','wwheel','elephant','idol'],
   projects:[['Banana break room','Every helper works 20% harder',6.25e10,{help:1.2}],['Treehouse village','Every helper works 30% harder',2.03e11,{help:1.3}],['Drum circle stage','Max Hype goes from \u00d72 to \u00d72.5',7.8e11,{hype:2.5}],['Coconut butter press','Popcorn sells for 25% more',3.1e12,{price:1.25}],
     ['Vine zipline network','Every helper works 35% harder',1.01e13,{help:1.35}],['Temple festival','Max Hype goes to \u00d73',3.9e13,{hype:3}],['Waterfall power plant','Every helper works 40% harder',1.25e14,{help:1.4}],['Tropical popcorn export','Popcorn sells for 25% more',3.75e14,{price:1.25}]],
   finds:{kind:'Lost relic',verb:'Dig up',hold:1.2,gk:6,items:['Golden banana','Jade monkey','Parrot feather','Temple key','Old compass','Explorer hat','Coconut radio','Stone mask','Ruby beetle','Map fragment']},
   miles:[{p:.03,t:'The river is buttered',s:'The fish are confused but happy.'},{p:.08,t:'The rope bridge is safe',s:'Popcorn makes a great net.'},{p:.13,t:'The monkeys approve',s:'They are already stealing some.'},{p:.19,t:'The crocodiles moved out',s:'They left a forwarding address.'},
     {p:.25,t:'A quarter up the vines',s:'Vines love butter, apparently.'},{p:.31,t:'The giant flowers are blooming popcorn',s:'Smells amazing in here.'},{p:.37,t:'The lower falls are buried',s:'The water goes on top now.'},{p:.44,t:'Toucan nesting season',s:'They nest in popcorn now.'},
     {p:.5,t:'Halfway up the jungle',s:'You can hear the parrots cheering.'},{p:.56,t:'The rope bridge is underwater',s:'Under-popcorn, technically.'},{p:.62,t:'The temple steps are covered',s:'The idol is thrilled.'},{p:.68,t:'Hot steamy popcorn',s:'The jungle humidity makes it fluffier.'},
     {p:.75,t:'The middle falls are buried',s:'The mist smells like butter.'},{p:.81,t:'Tree tops in sight',s:'The monkeys can almost touch it.'},{p:.88,t:'The upper falls go quiet',s:'A popcorn waterfall, jungle style.'},{p:.96,t:'Almost overflowing',s:'One last push.'}]},
  {id:'candy',name:'Candy Canyon',mir:1,Z:0,goal:1e18,goalTxt:'1,000,000,000,000,000,000',vm:2.56e6,cm:1e7,gk:120,candy:1,toolK:.3,welcome:1e11,rideTheme:4,
   enterMsg:'The gumdrop wall melted. Candy Canyon is open. Keep heading north up the far side.',
   stand:{text:'SUGAR POPS',bg:'#ff7ab8',fg:'#fff6c8',stripe:'#7ad8c8',main:0xff7ab8},grassTint:0xb8f4dc,field:0xd8789e,
   bands:[0xf08ab8,0xffd27a,0x7ad0b8,0xc8a0f0,0xffb08a,0x9ad0ff,0xf4b8d4],rimA:0xf09cc4,rimB:0x8ad8c0,sand:0xe8a4c6,floor:0x6a3a22,cob:0xffb040,husk:0xfff4e0,
   tools:['Lollipop zapper','Gumdrop launcher','Candy cane cannon','Bubblegum blaster','Sprinkle shaker','Rock candy wand','Cotton candy machine','Rainbow from the sky'],toolModel:[32,33,34,35,36,37,38,39],
   helpers:[['Gummy bear crew','Wobbly gummy bears that bounce along the rim tossing popcorn in'],['Cupcake copters','Flying cupcakes with cherry propellers that drop frosted popcorn'],['Gumball machine','A giant gumball machine. Step on its coin pad to drop a gumball avalanche and make it pay triple for 15 seconds!'],['Cotton candy cloud','A fluffy pink cloud that rains popcorn into the canyon'],['Licorice express','A candy train that dumps boxcars of popcorn. Sometimes a golden ticket flies out: catch it for a bonus!']],helperModel:['gummy','cupcake','gumball','ccloud','train'],
   projects:[['Sugar shack break room','Every helper works 20% harder',2.5e12,{help:1.2}],['Gingerbread bunkhouse','Every helper works 25% harder',7.75e12,{help:1.25}],['Lollipop light show','Max Hype goes from \u00d72 to \u00d72.5',2.4e13,{hype:2.5}],['Caramel drizzle station','Popcorn sells for 25% more',7.45e13,{price:1.25}],
     ['Chocolate river ferry','Every helper works 30% harder',2.31e14,{help:1.3}],['Candy cane conveyor','Every helper works 30% harder',7.16e14,{help:1.3}],['Sprinkle parade','Max Hype goes to \u00d73',2.22e15,{hype:3}],['Frosting fountain','Popcorn sells for 25% more',6.88e15,{price:1.25}],
     ['Gumdrop power plant','Every helper works 35% harder',2.13e16,{help:1.35}],['Peppermint wind farm','Every helper works 35% harder',6.61e16,{help:1.35}],['Royal candy shop','Popcorn sells for 25% more',2.05e17,{price:1.25}],['Sugar rush reactor','Every helper works 40% harder',6.35e17,{help:1.4}]],
   finds:{kind:'Lost sweet',verb:'Unwrap',hold:1.2,gk:7,items:['Golden lollipop','Chocolate coin','Jawbreaker','Candy crown','Gummy worm','Rainbow swirl','Mint compass','Marshmallow mouse','Licorice key','Toffee star']},
   miles:[{p:.03,t:'The chocolate river is buttered',s:'Butter and chocolate. Bold choice.'},{p:.08,t:'The gummy bears approve',s:'They wobble with joy.'},{p:.13,t:'Sweet and salty',s:'The best of both worlds.'},{p:.19,t:'The candy canes are knee deep',s:'Minty fresh popcorn.'},
     {p:.25,t:'A quarter up the frosting',s:'Sprinkles everywhere.'},{p:.31,t:'The lollipop forest is buried',s:'Still licking distance.'},{p:.37,t:'Gumdrop hills disappear',s:'They were squishy anyway.'},{p:.44,t:'The cupcakes are taking off',s:'Cherry propellers at full spin.'},
     {p:.5,t:'Halfway to the sugar line',s:'A dentist somewhere just shivered.'},{p:.56,t:'The candy bridge is buried',s:'Under-popcorn, deliciously.'},{p:.62,t:'Caramel corn season',s:'It caramelized itself. Somehow.'},{p:.68,t:'The licorice tracks are covered',s:'The train runs on popcorn now.'},
     {p:.75,t:'The rock candy cliffs go quiet',s:'They sparkle from underneath.'},{p:.81,t:'Cotton candy clouds in reach',s:'Fluffy meets fluffy.'},{p:.88,t:'The sugar rush is real',s:'Everyone is vibrating.'},{p:.96,t:'Almost overflowing',s:'One last sweet push.'}]}
];
const UPKEYS=['pop','kpc','rad','bag','boots','price'];
const UPCAT={pop:'Tools',kpc:'Harvest',rad:'Harvest',bag:'Harvest',boots:'Harvest',price:'Flavors'};
const PERKS=[
  {id:'hot',n:'Hot hands',d:'+20% popping speed',max:10,base:5},
  {id:'arms',n:'Strong arms',d:'+20% kernels from every cob',max:10,base:5},
  {id:'union',n:'Helper union',d:'+15% helper output',max:10,base:6},
  {id:'pockets',n:'Deep pockets',d:'+30% bag size',max:6,base:4},
  {id:'thumb',n:'Green thumb',d:'Corn regrows 12% faster',max:5,base:3},
  {id:'lucky',n:'Lucky kernel',d:'Events happen 10% more often',max:5,base:4},
  {id:'sneak',n:'Fresh sneakers',d:'+8% run speed',max:3,base:3},
  {id:'head',n:'Head start',d:'Start each new area with spending money',max:5,base:5}
];
const SUF=['','K','M','B','T','Qa','Qi','Sx','Sp','Oc','No','Dc'];
function fmt(n){n=Math.max(0,n);if(n<1000)return n<10&&n%1?n.toFixed(1).replace(/\.0$/,''):Math.floor(n).toLocaleString();let i=0;while(n>=1000&&i<SUF.length-1){n/=1000;i++}return(n<10?n.toFixed(2):n<100?n.toFixed(1):Math.floor(n))+SUF[i]}
const money$=n=>'$'+fmt(n);
