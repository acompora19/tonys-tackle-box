// tackle-core.js: the lure list and the picking rules behind Tony's Tackle Box.
// Pure functions only: no page, no network. Checked by `node tests/core.test.mjs`.
// The picks follow common pike and walleye rules of thumb. They are a starting point, not a promise.
import { HOUR, DAY, sunTimes, isStorm, boatLevel } from "./weather-core.js";

/* ---------- the tackle ---------- */
// One entry per lure or group of lures, in the box it lives in.
// sp: p pike, w walleye. m: t troll, c cast, j jig. col: bright, natural, flash, dark, white, any.
// sz 1 small to 4 huge. d: top, shallow, mid, deep, any. wl weedless. loud 0 to 2. slow: fished slowly. tool: not a lure.
export const BOXES=[
  {id:'p1',name:'Pike 1',sub:'Spoons and long minnows',lid:1,photos:['p1']},
  {id:'p2',name:'Pike 2',sub:'Bucktails, spinnerbaits, long minnows',lid:1,photos:['p2']},
  {id:'big',name:'Big baits',sub:'Trophy pike trolling',photos:['biga','bigb']},
  {id:'w1',name:'Walleye 1',sub:'Jigs, rigging, hooks',lid:1,photos:['w1']},
  {id:'w2',name:'Walleye 2',sub:'Cranks',lid:1,photos:['w2']},
  {id:'soft',name:'Soft plastics',sub:'Go on the jig heads'},
  {id:'bag',name:'Rig bag',sub:'Harnesses, weights, leaders',photos:['bagrigs','bagleaders','bagswivels']}
];
/* sp: p pike, w walleye. m: t troll, c cast, j jig. col: bright, natural, flash, dark, white.
   sz 1 small to 4 huge. d: top, shallow, mid, deep, any. wl weedless. loud 0 to 2. slow: fished slowly. */
export const LURES=[
 {id:'rw-spoon',n:'Red and white spoon',box:'p1',t:'spoon',sp:'p',m:'tc',col:'flash',sz:2,d:'any',c:['#d92b2b','#ffffff'],
  does:'Wide, slow wobble that flashes red then white on every roll.',
  when:'Any day you don\'t know where to start. Works in sun or cloud, in clear or lightly stained water.',
  how:'Cast to a weed edge, count it down, and reel steadily with a pause every few cranks. Troll at 2 to 3 mph.'},
 {id:'ft-spoon',n:'Firetiger spoon',box:'p1',t:'spoon',sp:'p',m:'tc',col:'bright',sz:2,d:'any',c:['#b7e000','#ff7a00'],
  does:'Same wobble as the red and white, in colors fish can see in dim or dirty water.',
  when:'Overcast, chop, stained water, or early and late in the day.',
  how:'Cast and count down, or troll at 2 to 3 mph.'},
 {id:'silver-spoons',n:'Plain silver spoons',box:'p1',t:'spoon',sp:'pw',m:'tc',col:'flash',sz:2,d:'any',c:['#d9dde0','#9aa3a8'],
  does:'Pure flash, like a baitfish turning to run.',
  when:'Bright sun and clear water. Flash carries a long way in strong light.',
  how:'Reel or troll a little faster than feels right. Speed is what makes the flash work.'},
 {id:'weedless',n:'Weedless spoons, black and silver',box:'p1',t:'spoon',sp:'p',m:'c',col:'dark',sz:2,d:'shallow',wl:1,c:['#22262a','#c9ced2'],
  does:'A single hook behind a wire guard, so it slides through weeds and pads without fouling.',
  when:'Pike are buried in cabbage, pads, or reeds. Black at dawn, dusk, or under cloud. Silver in sun.',
  how:'Throw it right into the cover and reel slowly with the rod tip up. A curly tail grub on the hook adds lift and wiggle.'},
 {id:'orange-spoon',n:'Orange and nickel hammered spoon',box:'p1',t:'spoon',sp:'p',m:'t',col:'bright',sz:3,d:'mid',c:['#ff6a1a','#cfd4d8'],
  does:'Long trolling spoon. The hammered side scatters flash and the orange side shows in dark water.',
  when:'Trolling weed edges and points under cloud or in stained water.',
  how:'Troll at 2.5 to 3.5 mph on a long line or behind a snap weight. The plain side has rust spots, so clean it and check the hook before the trip.'},
 {id:'hair-spoons',n:'Hammered silver spoons with white bucktail',box:'p1',t:'spoon',sp:'p',m:'tc',col:'flash',sz:3,d:'mid',c:['#d9dde0','#ffffff'],
  does:'Flash from the spoon plus a bulkier, slower-sinking shape from the hair.',
  when:'Bright days when pike follow a bare spoon but won\'t eat it.',
  how:'Slow, steady retrieve or a slow troll.'},
 {id:'diamond-m',n:'Yellow five of diamonds, medium',box:'p1',t:'spoon',sp:'pw',m:'tc',col:'bright',sz:2,d:'any',c:['#f6c21a','#d92b2b'],
  does:'The classic Canadian pattern. Yellow shows in stained water and the red diamonds give fish a target.',
  when:'Tea-colored water, cloud, or wind. Good for both pike and walleye.',
  how:'Cast, or troll at 2 to 3 mph.'},
 {id:'trout-spoon',n:'Small rainbow spoon',box:'p1',t:'spoon',sp:'pw',m:'c',col:'natural',sz:1,d:'any',slow:1,c:['#5bb8f0','#ff7fb0'],
  does:'Tight, fast flutter from a small bait.',
  when:'After a cold front, or when fish follow big baits and turn away.',
  how:'Cast and let it flutter down on a slack line. Most hits come on the drop.'},
 {id:'bw-spoon',n:'Black and white spoon',box:'p1',t:'spoon',sp:'p',m:'tc',col:'dark',sz:2,d:'any',c:['#1c1c1c','#ffffff'],
  does:'A wobbling spoon with the hardest contrast you own: a black body with a white stripe.',
  when:'Dawn, dusk, and heavy overcast, when fish see outline better than color.',
  how:'Cast and count down, or troll at 2 to 3 mph.'},
 {id:'red-sb',n:'Red glitter spinnerbait',box:'p1',t:'spinnerbait',sp:'p',m:'c',col:'bright',sz:3,d:'shallow',wl:1,loud:2,c:['#e02a3a','#1c1c1c'],
  does:'Two red willow blades give flash and thump, and the single upturned hook comes through weeds.',
  when:'Weedy bays, wind, and stained water.',
  how:'Cast past the cover and bring it over the weed tops. Let it drop at the edge.'},

 {id:'mepps-ft',n:'Mepps Aglia bucktail, firetiger blade',box:'p2',t:'inline',sp:'p',m:'tc',col:'bright',sz:2,d:'shallow',loud:1,proven:1,c:['#9be000','#6b4a2a'],
  does:'A blade that spins at slow speed and a bucktail that hides the hook. A lot of vibration for its size.',
  when:'Your default. This is the bait that has caught most of your pike. Best in cloud, chop, or stained water.',
  how:'Cast and reel just fast enough to feel the blade thump. Troll at 2 to 3 mph on a wire leader. You have #3 and #4 sizes.'},
 {id:'mepps-gold',n:'Mepps Aglia bucktail, gold blade, yellow hair',box:'p2',t:'inline',sp:'p',m:'tc',col:'bright',sz:2,d:'shallow',loud:1,c:['#e0b030','#f5d800'],
  does:'Gold flash is warmer than silver and shows up better in tea-colored water.',
  when:'Stained water in sun, or a mixed sky.',
  how:'Same as the firetiger Aglia. You have three, so this is the one to risk around rocks.'},
 {id:'mepps-silver',n:'Mepps Aglia #3, silver blade, white hair',box:'p2',t:'inline',sp:'pw',m:'tc',col:'white',sz:2,d:'shallow',loud:1,c:['#d9dde0','#ffffff'],
  does:'Clean silver flash ahead of a solid white body.',
  when:'Low light and cloudy days, when white shows up best. Also good in sun when pike are on small silver baitfish.',
  how:'Steady retrieve. Speed up if fish follow without biting.'},
 {id:'squirrel',n:'Mepps Aglia #3, red and white blade, squirrel tail',box:'p2',t:'inline',sp:'pw',m:'c',col:'natural',sz:1,d:'shallow',slow:1,c:['#e0b030','#7a5a3a'],
  does:'A #3 blade that is red and white on the front and gold on the back, with a natural squirrel tail.',
  when:'Calm, clear days and after a front. Walleye eat this one too.',
  how:'Slow retrieve near bottom or along a weed edge.'},
 {id:'big-silver-buck',n:'Dark bucktail spinner, chartreuse beads',box:'p2',t:'inline',sp:'p',m:'tc',col:'dark',sz:3,d:'shallow',loud:2,c:['#d9dde0','#1c1c1c'],
  does:'A large blade moves a lot of water, and dark hair makes a hard outline against the sky.',
  when:'Dawn, dusk, heavy cloud, or waves.',
  how:'Steady retrieve just under the surface, or troll at 2.5 to 3.5 mph.'},
 {id:'wc-sb',n:'White and chartreuse spinnerbaits',box:'p2',t:'spinnerbait',sp:'p',m:'c',col:'white',sz:3,d:'shallow',wl:1,loud:1,c:['#b7e000','#ffffff'],
  does:'Gold willow blades flash, the skirt pulses, and the wire arm guards the hook from weeds.',
  when:'Casting weed beds and wood, especially with wind blowing into them.',
  how:'Reel over the weed tops, then stop and let it flutter down the edge. Find and replace the rusty hook before the trip.'},
 {id:'orange-sb',n:'Orange and chartreuse spinnerbait, glow blade',box:'p2',t:'spinnerbait',sp:'p',m:'c',col:'bright',sz:3,d:'shallow',wl:1,loud:1,c:['#ff6a1a','#d8f08a'],
  does:'The brightest spinnerbait you own, with a blade that glows.',
  when:'Dark water, heavy cloud, first light and last light.',
  how:'Slow, steady retrieve over weeds.'},
 {id:'big-willow',n:'Big willow-blade spinnerbait (in the spinnerbait pile)',box:'p2',t:'spinnerbait',sp:'p',m:'c',col:'flash',sz:3,d:'shallow',wl:1,loud:2,c:['#d9dde0','#ffffff'],
  does:'One oversized blade for maximum flash.',
  when:'Wind, and big fish in the weeds.',
  how:'Check the wire and hook first. It\'s tarnished.'},
 {id:'minnow-nat',n:'Long minnow baits, natural colors',box:'p2',t:'minnow',sp:'pw',m:'tc',col:'natural',sz:3,d:'shallow',c:['#9fc8b8','#56705f'],
  does:'Tight roll and flash, like a cisco or shiner. This covers the silver-green and green-gold ones.',
  when:'Clear water and sun for pike. Also a strong walleye bait at dusk over shallow rock.',
  how:'Troll at 2.5 to 3.5 mph, or cast and jerk, pause, jerk. Add a snap weight to get deeper.'},
 {id:'minnow-bright',n:'Long minnow baits, bright colors',box:'p2',t:'minnow',sp:'pw',m:'tc',col:'bright',sz:3,d:'shallow',c:['#ff5fa2','#b7e000'],
  does:'Same slim roll in firetiger, yellow, and pink.',
  when:'Stained water, cloud, or chop.',
  how:'Troll at 2.5 to 3.5 mph, or cast and jerk, pause, jerk.'},
 {id:'minnow-redhead',n:'White minnow bait, red head',box:'p2',t:'minnow',sp:'p',m:'tc',col:'white',sz:3,d:'shallow',c:['#ffffff','#d92b2b'],
  does:'A white body with a red head that gives fish a spot to aim at.',
  when:'Low light, and any time pike are chasing but missing.',
  how:'Troll, or cast with long pauses.'},
 {id:'topwater',n:'Super Spook Jr and popper (topwater)',box:'w2',t:'topwater',sp:'p',m:'c',col:'white',sz:3,d:'top',c:['#ffffff','#c8e600'],
  does:'They stay on the surface and make a commotion. Optional for this trip.',
  when:'Flat calm water at dawn or dusk over shallow weeds. Leave them in the box if there\'s any chop.',
  how:'Walk or pop it slowly. Wait until you feel the fish before you set the hook.'},

 {id:'squeaky',n:'Livingston Squeaky Pete, 9 inch',box:'big',t:'minnow',sp:'p',m:'t',col:'bright',sz:4,d:'mid',loud:2,c:['#e02a2a','#8a1414'],
  does:'A 9-inch minnow bait with built-in sound. It runs 2 to 12 feet.',
  when:'Trolling for the biggest fish in the lake. Red shows best under cloud or in stained water.',
  how:'Troll at 2.5 to 4 mph on a titanium or heavy steel leader with your strongest snap.'},
 {id:'magnum',n:'Rapala Magnum, firetiger',box:'big',t:'minnow',sp:'p',m:'t',col:'bright',sz:4,d:'deep',c:['#c8e600','#ff7a00'],
  does:'A heavy sinking minnow. It holds its depth at speeds where a floating bait would rise.',
  when:'Faster trolling, wind, and deeper weed edges. Firetiger is for cloud or stain.',
  how:'Troll at 3 to 4 mph. Keep the boat moving, because it sinks and snags when you stop.'},
 {id:'muskykiller',n:'Mepps Musky Killer, firetiger blade',box:'big',t:'inline',sp:'p',m:'tc',col:'bright',sz:3,d:'shallow',loud:2,c:['#9be000','#1c1c1c'],
  does:'The big brother of your best bait: more blade, more hair, more thump.',
  when:'The same days your Aglia works, when you want only the bigger fish.',
  how:'Troll at 3 to 4 mph, or cast it on the heavy rod.'},
 {id:'tandem',n:'Mepps Aglia 5 Tandem',box:'big',t:'inline',sp:'p',m:'tc',col:'bright',sz:4,d:'shallow',loud:2,c:['#9be000','#ffb000'],
  does:'Two blades in line. The most flash and vibration of anything you own.',
  when:'Waves, dark water, and low light, when fish need help finding the bait.',
  how:'Troll at 3 to 4 mph. It pulls hard, so use the heavy rod.'},
 {id:'rw5',n:'Mepps #5, red and white blade, white hair',box:'big',t:'inline',sp:'p',m:'tc',col:'white',sz:3,d:'shallow',loud:2,c:['#d92b2b','#ffffff'],
  does:'A big blade with a white bucktail that shows in any light.',
  when:'Sun or cloud. A good first big bait when you can\'t read the water yet.',
  how:'Troll at 3 to 4 mph, or cast and reel steadily.'},
 {id:'diamond-big',n:'Five of diamonds spoon, 2-1/4 oz',box:'big',t:'spoon',sp:'p',m:'tc',col:'bright',sz:4,d:'deep',c:['#f6c21a','#d92b2b'],
  does:'Heavy enough to cast a long way and to troll deep without added weight.',
  when:'Deep weed edges, wind, and stained water.',
  how:'Troll at 2.5 to 3.5 mph, or cast and count it down.'},

 {id:'flicker',n:'Berkley Flicker Minnow 9D, deep diver',box:'w2',t:'crank',sp:'w',m:'t',col:'flash',sz:2,d:'deep',c:['#e02a2a','#ff8a5a'],
  does:'A slim body with a big lip. It dives deep on its own with a tight, fast wiggle.',
  when:'Midday walleye holding deep on points and humps.',
  how:'Troll at 1.5 to 2.5 mph. Let out more line to go deeper.'},
 {id:'perch-crank',n:'Perch-pattern Rapala diver',box:'w2',t:'crank',sp:'pw',m:'tc',col:'natural',sz:2,d:'mid',c:['#b8b23a','#2f3a1f'],
  does:'A perch look-alike with a medium dive.',
  when:'Clear water where walleye and pike eat perch. A good all-day trolling bait.',
  how:'Troll at 1.5 to 2.5 mph.'},
 {id:'perch-minnow',n:'Small perch floating minnow',box:'w2',t:'minnow',sp:'w',m:'tc',col:'natural',sz:1,d:'shallow',c:['#e0a020','#2f3a1f'],
  does:'Floats at rest and swims just under the surface with a lazy roll.',
  when:'Dawn and dusk, when walleye move shallow.',
  how:'Troll slowly on a long line. Add a split shot or snap weight to fish it deeper in daylight.'},
 {id:'banana',n:'Pink and silver banana plug',box:'w2',t:'crank',sp:'w',m:'t',col:'bright',sz:2,d:'mid',slow:1,c:['#ff5fa2','#d9dde0'],
  does:'A wide, hard side-to-side wobble at very slow speed.',
  when:'Slow trolling for walleye that won\'t chase.',
  how:'Troll at 1 to 1.5 mph. Too fast and it spins out.'},
 {id:'pink-joint',n:'Pink jointed crank',box:'w2',t:'crank',sp:'w',m:'tc',col:'bright',sz:2,d:'mid',loud:1,c:['#ffffff','#ff5fa2'],
  does:'The jointed tail adds extra kick and a knocking sound.',
  when:'Stained water or chop.',
  how:'Troll at 1.5 to 2.5 mph.'},
 {id:'redhead-crank',n:'Silver crank, red head',box:'w2',t:'crank',sp:'w',m:'tc',col:'flash',sz:2,d:'mid',c:['#d9dde0','#d92b2b'],
  does:'A silver flasher with a red head.',
  when:'Sun and clear water.',
  how:'Troll at 1.5 to 2.5 mph, or cast over rock.'},
 {id:'rattle',n:'Blue and silver rattle bait',box:'w2',t:'lipless',sp:'pw',m:'c',col:'flash',sz:2,d:'any',loud:2,c:['#3f7fe0','#d9dde0'],
  does:'No lip. It sinks, vibrates hard, and rattles.',
  when:'Wind, stained water, or fish spread out over a flat. It casts far and covers water.',
  how:'Count it down, then reel steadily or lift and drop it.'},
 {id:'other-cranks',n:'Craw crank and pink-striped crank',box:'w1',t:'crank',sp:'w',m:'tc',col:'natural',sz:2,d:'mid',c:['#b5532a','#ffffff'],
  does:'Two more medium divers in different colors.',
  when:'Backups. Rotate them in when the perch and chartreuse baits stop getting bit.',
  how:'Troll at 1.5 to 2.5 mph.'},

 {id:'jigs',n:'Jig heads, pink and white',box:'w1',t:'jig',sp:'w',m:'cj',col:'bright',sz:1,d:'any',slow:1,c:['#ff5fa2','#c8f000'],
  does:'The most adjustable bait you own. Every soft plastic in the Soft plastics list goes on these heads.',
  when:'Walleye are on one spot: a hump, a point, a current seam. Also the first choice after a cold front.',
  how:'Drop to bottom, lift a foot, and let it fall on a tight line. White in clear water, chartreuse or yellow in stained.'},
 {id:'swimshad',n:'Pre-rigged swim shads',box:'soft',t:'soft',sp:'pw',m:'tc',col:'natural',sz:2,d:'mid',c:['#c9d0d4','#4a5a52'],
  does:'A soft body with a thumping tail and the weight molded in.',
  when:'Either species, any time a steady swim near bottom or along a weed edge fits.',
  how:'Cast, let it sink, and reel slowly. Pike tear them up, so save them for when they\'re working.'},
 {id:'white-shads',n:'White 4-inch shads',box:'soft',t:'soft',sp:'pw',m:'cj',col:'white',sz:2,d:'any',slow:1,c:['#ffffff','#d8dcdc'],
  does:'A slim soft minnow body with a small tail kick.',
  when:'Clear water, or low light when white shows best. Big enough that pike eat it too.',
  how:'Thread it straight on a white or pink jig head. Swim it slowly or hop it along bottom.'},
 {id:'paddle-tails',n:'Paddle tails, mixed colors',box:'soft',t:'soft',sp:'w',m:'cj',col:'any',sz:1,d:'any',slow:1,c:['#b7e000','#ff7a5a'],
  does:'A ribbed body with a paddle that thumps on a slow retrieve. You have chartreuse, green, orange-pink, black, and green flake.',
  when:'Walleye want a steady swimming bait. Bright colors in stained water, black or green flake in clear.',
  how:'Jig head, slow steady swim just off bottom.'},
 {id:'yellow-grubs',n:'Yellow grubs',box:'soft',t:'soft',sp:'w',m:'cj',col:'bright',sz:1,d:'any',slow:1,c:['#f6d21a','#e0b000'],
  does:'A small curly tail that flutters on the drop.',
  when:'Stained water, cloud, or fussy walleye that want a small bait.',
  how:'Light jig head. Lift, drop, pause.'},
 {id:'curly-tails',n:'Chartreuse curly tails',box:'soft',t:'soft',sp:'pw',m:'cj',col:'bright',sz:2,d:'any',slow:1,c:['#c8f000','#ffffff'],
  does:'A bigger curly tail with a lot of swimming action.',
  when:'Stained water and low light. Also the trailer to add to a weedless spoon.',
  how:'Jig head for walleye, or thread one on the weedless spoon hook for pike.'},
 {id:'glider',n:'Winged glider jig',box:'w1',t:'jig',sp:'w',m:'j',col:'natural',sz:1,d:'any',slow:1,c:['#2aa0b8','#f04a3a'],
  does:'Swims out to the side on the lift and circles back on the drop.',
  when:'You\'re sitting right over walleye on a hump or drop-off.',
  how:'Lift two feet, drop on a slack line, pause. Tip the hook with a piece of crawler or a small plastic.'},
 {id:'shadspin',n:'Shad-body spinner',box:'w1',t:'inline',sp:'pw',m:'c',col:'natural',sz:1,d:'shallow',slow:1,c:['#d9dde0','#7f8c92'],
  does:'A small blade ahead of a soft shad body.',
  when:'Calm days near shore for walleye and small pike.',
  how:'Slow, steady retrieve.'},

 {id:'splitshot',n:'Split shot',box:'w1',t:'weight',tool:1,c:['#8f989d','#5b6770'],
  does:'Small pinch-on weights.',
  when:'A floating minnow or a light jig needs to run a few feet deeper.',
  how:'Pinch one or two on the line about 18 inches ahead of the bait.'},
 {id:'hooks',n:'Spare hooks',box:'w1',t:'leader',tool:1,c:['#8f989d','#1c1c1c'],
  does:'Baitholder hooks in #1 and 1/0, plus the loose hooks under the packs.',
  when:'Retying a harness, rigging a crawler, or replacing a rusty hook.',
  how:'These move into the printed hook box once it\'s made.'},
 {id:'harness',n:'Crawler harnesses',box:'bag',t:'harness',sp:'w',m:'t',col:'any',sz:1,d:'deep',slow:1,c:['#d9dde0','#ff5a3a'],
  does:'A spinner blade and beads ahead of two hooks holding a nightcrawler. The flash draws them in and the crawler closes the deal. The Dovesun pack has seven: 40 inches long, 16 lb line, #2 hooks, #4 Colorado blades.',
  when:'The steadiest all-day walleye producer in summer, and the first thing to try after a cold front.',
  how:'Troll at 0.8 to 1.5 mph near bottom behind a snap weight. Silver blade in sun, gold or colored blade in cloud or stain.'},
 {id:'quickdeath',niche:1,n:'Quick Death rig',box:'bag',t:'harness',sp:'w',m:'t',col:'natural',sz:1,d:'deep',slow:1,c:['#d92b2b','#ffffff'],
  does:'A bent hook that makes the crawler corkscrew through the water.',
  when:'Walleye are short-biting a regular harness.',
  how:'The same slow troll. Thread the crawler on so it spins.'},
 {id:'floatrig',niche:1,n:'Float rig',box:'bag',t:'harness',sp:'w',m:'t',col:'bright',sz:1,d:'deep',slow:1,c:['#e2f000','#ff5a3a'],
  does:'A small float lifts the bait just off bottom.',
  when:'Snaggy rock or weeds where a regular harness keeps hanging up.',
  how:'Slow troll or drift with a crawler.'},
 {id:'wirerig',niche:1,n:'Lucky Strike wire spinner rig',box:'bag',t:'harness',sp:'pw',m:'t',col:'flash',sz:1,d:'deep',slow:1,c:['#d9dde0','#c0202a'],
  does:'A spinner rig tied on wire, so teeth don\'t cut it.',
  when:'Pike keep biting off your harnesses.',
  how:'Fish it like a harness with a crawler.'},
 {id:'snapweights',n:'Snap weights',box:'bag',t:'weight',tool:1,c:['#8f989d','#ff5fa2'],
  does:'Clip-on lead that takes any bait deeper without changing the bait.',
  when:'Any time fish are deeper than your lure runs on its own.',
  how:'Let out 50 feet of line, clip the weight on, then let out 50 more. Unclip it as you reel in a fish.'},
 {id:'leaders',n:'Steel leaders, 36 inch',box:'bag',t:'leader',tool:1,c:['#8f989d','#1c1c1c'],
  does:'Two bags of long steel leaders. The bags show no pound rating.',
  when:'Trolling for pike, where a long leader protects the line from teeth and from the fish rolling.',
  how:'Check for kinks after every fish. A kinked leader breaks.'},
 {id:'leaders12',n:'Black wire leaders, 12 inch, 45 lb',box:'bag',t:'leader',tool:1,c:['#1c1c1c','#8f989d'],
  does:'Six short black leaders rated 45 lb, each with a swivel and snap.',
  when:'Casting for pike. Short leaders cast better than the 36-inch ones.',
  how:'Use them on spoons, bucktails, and spinnerbaits. For the heaviest big baits, check that the snap closes firmly first.'},
 {id:'swivels',n:'Ball bearing swivels with snaps',box:'bag',t:'leader',tool:1,c:['#1c1c1c','#8f989d'],
  does:'One pack of size 3 with interlock snaps and two packs of size 8 with coastlock snaps.',
  when:'Any spinning or wobbling bait, to stop line twist.',
  how:'Size 8 coastlocks for the big baits. Size 3 for walleye cranks and harnesses.'}
];
export const TYPE_NAME={spoon:'Spoon',inline:'Inline spinner',spinnerbait:'Spinnerbait',minnow:'Minnow bait',crank:'Crankbait',lipless:'Rattle bait',topwater:'Topwater',jig:'Jig',soft:'Soft bait',harness:'Crawler rig',weight:'Weight',leader:'Leader'};
export const DEPTH_NAME={top:'Surface',shallow:'Shallow',mid:'Mid depth',deep:'Deep',any:'Any depth'};
export const SKY = { sunny: "Sunny", mixed: "Sun and cloud", overcast: "Overcast", rain: "Rain" };
export const WIND = { calm: "Calm", light: "Light wind", breezy: "Breezy", strong: "Strong wind" };
export const TREND = { steady: "Steady weather", falling: "Pressure falling", rising: "Pressure rising" };
export const lureById = (id) => LURES.find((l) => l.id === id) || null;

/* ---------- conditions ---------- */
const avg = (xs) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : null);
const windClass = (mph) => (mph < 4 ? "calm" : mph < 10 ? "light" : mph < 16 ? "breezy" : "strong");
const skyClass = (cloud, pop, storm) => (storm || pop >= 60 ? "rain" : cloud >= 70 ? "overcast" : cloud >= 30 ? "mixed" : "sunny");
const lightOf = (sky, edge) => (edge ? "low" : sky === "sunny" ? "bright" : sky === "mixed" ? "mid" : "low");
/** Local midnight (in real milliseconds) of the day a moment falls in, for a forecast whose clock is `off` seconds from UTC. */
export const localMidnight = (t, off) => Math.floor((t + off * 1000) / DAY) * DAY - off * 1000;
/** Pressure trend in inches of mercury over six hours: a fall or rise of 0.06 (about 2 millibars) counts. */
export const trendOf = (d6) => (d6 == null ? "steady" : d6 <= -0.06 ? "falling" : d6 >= 0.06 ? "rising" : "steady");

/**
 * Cut one day of a saved forecast (the pack format from weather-core.js) into five fishing blocks.
 * Each block is {name, from, to (real ms), temp, windMph, cloud, pop, sky, wind, trend, light, edge, storm}.
 * A block the forecast doesn't cover is left out.
 */
export function blocksFromPack(pack, dayStart, lat, lon) {
  const sun = sunTimes(dayStart, lat, lon) || { rise: dayStart + 5.5 * HOUR, set: dayStart + 21.5 * HOUR };
  const at = (h) => dayStart + h * HOUR;
  const defs = [
    ["Dawn", sun.rise - 0.5 * HOUR, sun.rise + 1.5 * HOUR, true],
    ["Morning", sun.rise + 1.5 * HOUR, at(11), false],
    ["Midday", at(11), at(15), false],
    ["Afternoon", at(15), sun.set - 2 * HOUR, false],
    ["Evening", sun.set - 2 * HOUR, sun.set + 0.5 * HOUR, true],
  ];
  // Far north in winter the day is short enough to squeeze Morning or Afternoon down to minutes. A block under an hour is
  // folded into the dawn or evening block beside it, and nothing may overlap.
  if (defs[1][2] - defs[1][1] < HOUR) { defs[0][2] = Math.max(defs[0][2], Math.min(defs[1][2], defs[4][1])); defs[1][2] = defs[1][1]; }
  if (defs[3][2] - defs[3][1] < HOUR) { defs[4][1] = Math.max(defs[0][2], Math.min(defs[4][1], defs[3][1])); defs[3][2] = defs[3][1]; }
  defs[2][1] = Math.max(defs[2][1], defs[0][2]); defs[2][2] = Math.min(defs[2][2], defs[4][1]);
  if (defs[2][2] - defs[2][1] < HOUR && defs[2][2] > defs[2][1]) { defs[0][2] = defs[2][2]; defs[2][2] = defs[2][1]; }
  const out = [];
  for (const [name, from, to, edge] of defs) {
    if (to <= from) continue;
    const i0 = Math.max(0, Math.floor((from - pack.start) / HOUR)), i1 = Math.min(pack.n - 1, Math.ceil((to - pack.start) / HOUR) - 1);
    const idx = []; for (let i = i0; i <= i1; i++) if (pack.temp[i] != null) idx.push(i);
    if (!idx.length || from < pack.start - HOUR) continue;
    const col = (k) => avg(idx.map((i) => pack[k][i]).filter((v) => v != null));
    const windMph = col("wind") ?? 0, cloud = col("cloud") ?? 0, pop = col("pop") ?? 0, temp = col("temp");
    const storm = idx.some((i) => isStorm(pack.code[i]));
    const last = idx[idx.length - 1], back = last - 6;
    const d6 = back >= 0 && pack.pres[last] != null && pack.pres[back] != null ? pack.pres[last] - pack.pres[back] : null;
    const sky = skyClass(cloud, pop, storm);
    // Strongest gust, the average direction the wind comes from, and the worst small-boat call (0 easy to 3 stay in) of any hour in it.
    const gust = Math.round(Math.max(0, ...idx.map((i) => pack.gust[i] ?? 0)));
    let sx = 0, sy = 0, nd = 0; for (const i of idx) if (pack.dir[i] != null) { const r = (pack.dir[i] * Math.PI) / 180; sx += Math.sin(r); sy += Math.cos(r); nd++; }
    const dir = nd ? Math.round(((Math.atan2(sx, sy) * 180) / Math.PI + 360) % 360) % 360 : null;
    const boat = Math.max(0, ...idx.map((i) => boatLevel({ wind: pack.wind[i], gust: pack.gust[i], code: pack.code[i] })));
    out.push({ name, from, to, edge, storm, gust, dir, boat, temp: temp == null ? null : Math.round(temp), windMph: Math.round(windMph), cloud: Math.round(cloud), pop: Math.round(pop),
      sky, wind: windClass(windMph), trend: trendOf(d6), light: lightOf(sky, edge) });
  }
  return out;
}
/** The local midnights of the days a saved forecast still covers, starting with today. */
export function dayStarts(pack, now, count = 7) {
  const out = []; let d = localMidnight(now, pack.off);
  for (let k = 0; k < count; k++, d += DAY) { const i = Math.floor((d + 12 * HOUR - pack.start) / HOUR); if (i >= 0 && i < pack.n && pack.temp[i] != null) out.push(d); }
  return out;
}
/** Conditions set by hand, for when there is no forecast or it is wrong. eye: {time, sky, wind, trend}. */
export function eyeBlock(eye) {
  const edge = eye.time !== "day";
  return { name: "Right now", eye: true, edge, temp: null, sky: eye.sky, wind: eye.wind, trend: eye.trend, light: lightOf(eye.sky, edge), storm: false };
}
/** A rough "how good is this window" number used only to mark the best block of a day. Rule of thumb. */
export function activity(c) {
  let s = 0;
  if (c.edge) s += 2;
  if (c.sky === "overcast" || c.sky === "rain") s += 1;
  if (c.wind === "light" || c.wind === "breezy") s += 1;
  if (c.trend === "falling") s += 2;
  if (c.trend === "rising") s -= 2;
  if (c.wind === "strong") s -= 1;
  if (c.light === "bright" && c.wind === "calm") s -= 1;
  if (c.storm) s -= 4;
  return s;
}

/* ---------- which rod, and how to rig it ---------- */
// Tony's two setups for the trip. "light" is the spinning rod, "heavy" is the round baitcaster on the heavy rod.
export const RODS = {
  light: { name: "Fuego", what: "Daiwa Fuego LT3000 spinning reel, 40 lb braid, on the Shakespeare Catch More Fish walleye rod (6 ft 6, medium, rated for 6 to 12 lb line and lures of 1/8 to 1/2 oz)" },
  heavy: { name: "Heavy rod", what: "Abu 4600 baitcaster, 40 lb braid, on the heavy casting rod" },
};
/**
 * Can this rod fish this bait this way? The spinning rod is a medium: it handles everything but the four heaviest baits, and it
 * casts the big-bladed bucktails but shouldn't drag them behind the boat all day. The heavy rod trolls anything and casts the
 * bigger baits, but won't cast a light one. how: troll, cast, jig or any.
 */
export function rodFits(l, rod, how) {
  if (!rod || rod === "any" || l.tool) return true;
  if (rod === "light") return l.sz <= 3 && !bigBucktail(l);
  return l.sz >= 3 || l.m.includes("t");
}
/** "light", "heavy" or "either": the rod a bait belongs on. Tools get null. */
export function rodOf(l) {
  if (l.tool) return null;
  const a = rodFits(l, "light"), b = rodFits(l, "heavy");
  return a && b ? "either" : a ? "light" : "heavy";
}
export const ROD_WORD = { light: "Fuego", heavy: "Heavy rod", either: "Either rod" };

/* ---------- setups: the rod and reel pairs in the boat ---------- */
// A setup is a name (the reel and rod) and a class that says which baits it can fish.
export const CLASSES = { light: "Light spinning", medium: "Medium spinning", mh: "Medium-heavy", heavy: "Heavy rod" };
export const CLASS_NOTE = {
  light: "Jigs, soft plastics, walleye cranks and the smaller spoons and spinners.",
  medium: "Baits up to about half an ounce: everything but the four heaviest and the big-bladed bucktails.",
  mh: "Everything but the four heaviest baits, trolled or cast.",
  heavy: "Trolls anything and casts the bigger baits. Too stiff to cast a light one.",
};
export const DEFAULT_SETUPS = [{ id: "fuego", name: "Fuego + medium rod", cls: "medium" }, { id: "abu", name: "Abu 4600 + heavy rod", cls: "heavy" }];
/** Can a rod of this class fish this bait this way? how: troll, cast, jig or any. */
// The big-bladed bucktails (Musky Killer, Mepps #5, the dark bucktail spinner). A Musky Killer is 3/4 oz; Tony's medium rod is rated to 1/2 oz.
const bigBucktail = (l) => l.sz === 3 && l.t === "inline";
export function classFits(l, cls, how) {
  if (l.tool) return true;
  if (cls === "heavy") return l.sz >= 3 || l.m.includes("t");
  if (cls === "mh") return l.sz <= 3;
  if (cls === "light") return l.sz <= 2;
  return l.sz <= 3 && !bigBucktail(l);
}
/** Setups as read back from the phone: at most six, each with a short id, a name and a known class. Falls back to the two defaults. */
export function cleanSetups(a) {
  const out = [], seen = new Set();
  if (Array.isArray(a)) for (const x of a) {
    if (!x || typeof x !== "object" || typeof x.id !== "string" || !/^[a-z0-9]{1,14}$/.test(x.id) || seen.has(x.id) || !CLASSES[x.cls]) continue;
    const name = typeof x.name === "string" ? x.name.replace(/\s+/g, " ").trim().slice(0, 30) : ""; if (!name) continue;
    seen.add(x.id); out.push({ id: x.id, name, cls: x.cls }); if (out.length >= 6) break;
  }
  return out.length ? out : DEFAULT_SETUPS.map((x) => ({ ...x }));
}
/** The setup, of those given, that suits a bait best for this way of fishing. null when none of them can fish it. */
export function bestSetup(l, setups, how) {
  if (l.tool) return null;
  const troll = how === "troll" || (how !== "cast" && how !== "jig" && !l.m.includes("c") && !l.m.includes("j"));
  const rank = (cls) => (l.sz >= 4 ? 0 : l.sz === 3 ? (troll ? { heavy: 0, mh: 1, medium: 2 } : { mh: 0, medium: 1, heavy: 2 })[cls] ?? 3 : { medium: 0, light: 0, mh: 1, heavy: 2 }[cls]);
  let best = null;
  for (const s of setups || []) if (classFits(l, s.cls, how) && (!best || rank(s.cls) < rank(best.cls))) best = s;
  return best;
}
/** Plain sentences on what to rig a bait on: {rod, leader}. setups: every rod and reel pair owned. Rules of thumb for pike teeth and these bait weights. */
export function rigFor(l, setups = DEFAULT_SETUPS) {
  if (l.tool) return null;
  const pike = l.sp.includes("p"), fit = setups.filter((x) => classFits(l, x.cls, "any")), best = bestSetup(l, setups, "any");
  const others = fit.filter((x) => x !== best).map((x) => x.name);
  const rod = !best ? (l.sz >= 4 ? "None of your setups is heavy enough for it." : "None of your setups is light enough to cast it.")
    : `Best on ${best.name}.` + (others.length ? ` Also works on ${others.join(" and ")}.` : "")
      + (l.sz >= 4 ? " It's too heavy for a spinning rod." : bigBucktail(l) ? " It's over the half ounce a medium spinning rod is rated for, and a blade this big pulls hard, so keep it off the Fuego." : "");
  const leader = l.t === "jig" || l.t === "soft" ? "Tie it straight to the line or to a short fluorocarbon leader. Go to a 12-inch wire leader if pike keep biting you off."
    : l.id === "wirerig" ? "It's tied on wire already. Clip it to a size 3 ball bearing swivel behind a snap weight."
    : l.t === "harness" ? "Clip it to a size 3 ball bearing swivel, with a snap weight ahead of the swivel."
    : l.sz >= 4 ? "Your strongest leader (titanium once you have it) and a size 8 coastlock snap."
    : pike ? (l.m.includes("t") && l.m.includes("c") ? "36-inch steel leader for trolling, 12-inch black leader for casting." : l.m.includes("t") ? "36-inch steel leader." : "12-inch black wire leader.")
    : "Size 3 swivel and snap. Add a 12-inch wire leader if pike are around.";
  return { rod, leader };
}
/** What's marked running low or all gone, and how many were lost, as read back from the phone: {id: {s: "low" | "out" | "", lost}}. */
export function cleanStock(o) {
  const out = {};
  if (o && typeof o === "object") for (const l of LURES) {
    const v = o[l.id]; if (!v || typeof v !== "object") continue;
    const s = v.s === "low" || v.s === "out" ? v.s : "", lost = Number.isInteger(v.lost) && v.lost > 0 && v.lost < 1000 ? v.lost : 0;
    if (s || lost) out[l.id] = { s, lost };
  }
  return out;
}

/* ---------- picking lures ---------- */
const COLOR = {
  "bright-clear": { natural: 3, flash: 3, white: 1, bright: -1, dark: -1 },
  "mid-clear": { natural: 2, flash: 2, white: 2, bright: 1, dark: 0 },
  "low-clear": { white: 3, dark: 2, bright: 2, flash: 1, natural: 0 },
  "bright-stained": { flash: 2, bright: 2, white: 1, natural: 0, dark: -1 },
  "mid-stained": { bright: 3, white: 2, flash: 1, dark: 1, natural: -1 },
  "low-stained": { bright: 3, dark: 3, white: 2, flash: 0, natural: -1 },
};
const COL_WORD = { natural: "natural color", flash: "flash", white: "white", bright: "bright color", dark: "a dark outline" };
/**
 * Score one lure for one set of conditions. opts: {how: troll|cast|jig|any, water: clear|stained, cover: edge|weeds|deep, tally: {id: fish},
 * log: catches, classes: the classes of the setups in the boat (only baits one of them can fish), out: {id: true} for baits that are all gone}.
 * Returns {l, s, why} or null when the lure doesn't fit the species or the method.
 */
export function score(l, c, sp, opts = {}) {
  const how = opts.how || "any", st = opts.water === "stained", cover = opts.cover || "edge", tally = opts.tally || {}, log = opts.log || [];
  if (l.tool || !l.sp.includes(sp)) return null;
  if (opts.out && opts.out[l.id]) return null;           // marked "all gone": nothing left to tie on
  if (!rodFits(l, opts.rod, how)) return null;
  if (opts.classes && !opts.classes.some((k) => classFits(l, k, how))) return null;   // no setup in the boat can fish it
  if (how !== "any" && !l.m.includes(how[0])) return null;
  let s = 0; const why = [];
  const cs = l.col === "any" ? 2 : COLOR[c.light + "-" + (st ? "stained" : "clear")][l.col]; s += cs;
  if (cs >= 2 && l.col !== "any") why.push(COL_WORD[l.col] + " suits " + (c.light === "bright" ? "bright sun" : c.light === "mid" ? "a mixed sky" : "low light") + (st ? " in stained water" : " in clear water"));
  if (l.col === "any") why.push("pick the blade or color to match: silver or white in sun, gold or bright in cloud");
  if (l.loud) {
    if (c.light === "low" && st) { s += l.loud * 1.5; why.push("vibration helps fish find it"); }
    else if (c.light === "low" || st) s += l.loud;
    else if (c.wind === "calm") s -= l.loud;
  }
  if (l.niche) s -= 2;
  if (c.wind === "breezy" || c.wind === "strong") {
    if (l.sz >= 3) s += 1;
    if (l.loud) { s += 1; why.push("wind and chop call for a louder bait"); }
    if (l.t === "topwater") s -= 4;
  }
  if (c.wind === "calm") {
    if (l.sz <= 2) s += 1;
    if (l.t === "topwater" && c.edge) { s += 4; why.push("flat calm at low light is topwater time"); }
    else if (l.t === "topwater") s -= 2;
    if (l.loud === 2 && c.light === "bright") s -= 1;
  } else if (l.t === "topwater" && !c.edge) s -= 2;
  if (c.trend === "falling") {
    if (l.sz >= 3) { s += 2; why.push("fish often feed before a front, so go big"); }
    if (l.loud) s += 1;
    if (l.slow) s -= 1;
  }
  if (c.trend === "rising") {
    if (l.slow) { s += 3; why.push("after a front, slow and small gets bit"); }
    if (l.sz <= 2) { s += 2; if (!l.slow) why.push("downsize after a front"); }
    if (l.sz === 3) s -= 1;
    if (l.sz >= 4) s -= 3;
    if (l.loud === 2) s -= 1;
  }
  if (cover === "weeds") {
    if (l.wl) { s += 3; why.push("comes through weeds clean"); }
    else if (how === "cast" && (l.t === "crank" || l.t === "minnow" || l.t === "lipless")) s -= 2;
  }
  if (cover === "deep") {
    if (l.d === "deep") { s += 2; why.push("gets down to deep fish"); }
    if (l.d === "mid" || l.d === "any") s += 1;
    if (l.d === "shallow" || l.d === "top") s -= 1;
  }
  if (cover === "edge" && (l.d === "mid" || l.d === "any" || l.d === "shallow")) s += 1;
  if (!c.edge && c.light === "bright" && (sp === "w" || (c.temp != null && c.temp >= 75))) {
    if (l.d === "deep") { s += sp === "w" ? 4 : 2; why.unshift(sp === "w" ? "walleye sit deep in bright light" : "hot bright hours push fish deep"); }
    if (l.d === "shallow") s -= 1;
  }
  if (!c.edge && c.light === "mid" && sp === "w" && l.d === "deep") s += 1;
  if (c.edge && sp === "w" && l.d === "shallow" && (l.t === "minnow" || l.t === "crank")) { s += 3; why.push("walleye move shallow at dawn and dusk"); }
  if (c.edge && sp === "p" && l.d === "shallow") s += 1;
  if (sp === "w" && !c.edge && l.id === "harness") { s += 2; why.push("steady daytime walleye producer"); }
  if (sp === "p" && how === "troll" && l.sz >= 3) s += 1;
  if (sp === "w" && how !== "cast" && (l.t === "spoon" || l.t === "inline")) s -= 3;
  if (l.proven) { s += 1; why.push("your proven pike catcher"); }
  const n = tally[l.id] || 0;
  // Catches made in the same light and water color count extra, so the picks learn what works when.
  const like = n ? Math.min(n, log.filter((e) => e.id === l.id && e.light === c.light && e.water === (st ? "stained" : "clear")).length) : 0;
  if (n) { s += Math.min(2, n * 0.5) + Math.min(2, like * 0.75); why.unshift("has caught " + n + " fish for you" + (like ? ", " + like + " in conditions like these" : "")); }
  return { l, s, why: why.slice(0, 2) };
}
/** The top n lures for a species in these conditions, at most one of each lure type so the list is a real choice. */
export function picks(c, sp, n, opts = {}) {
  const all = LURES.map((l) => score(l, c, sp, opts)).filter(Boolean).sort((a, b) => b.s - a.s || a.l.id.localeCompare(b.l.id));
  const out = [], seen = new Set();
  for (const p of all) { if (seen.has(p.l.t)) continue; seen.add(p.l.t); out.push(p); if (out.length >= n) break; }
  return out;
}
const FAMILY = { bright: "bright", natural: "natural", flash: "natural", white: "white", dark: "dark", any: "any" };
/**
 * Picks for two trolling lines that don't repeat each other. Line 1 is the top pick. Line 2 is the best bait of a different type and
 * a different color family (and a different running depth when one scores close), so the two lines ask the fish two questions.
 * The rest of the list follows as usual. Each of the first two carries line: 1 or 2.
 */
export function spreadPicks(c, sp, n, opts = {}) {
  const all = LURES.map((l) => score(l, c, sp, { ...opts, how: "troll" })).filter(Boolean).sort((a, b) => b.s - a.s || a.l.id.localeCompare(b.l.id));
  const a = all[0]; if (!a) return [];
  const differs = (p) => p.l.t !== a.l.t && FAMILY[p.l.col] !== FAMILY[a.l.col] && p.s >= a.s - 4;
  const look = all.find((p) => differs(p) && p.l.d !== a.l.d) || all.find(differs);
  const b = look || all.find((p) => p.l.t !== a.l.t);   // nothing in another color scores close: at least run a different kind of bait
  if (!b) return picks(c, sp, n, { ...opts, how: "troll" });
  const out = [{ ...a, line: 1 }, { ...b, line: 2, why: [look ? "a different look from line 1" : "a different action from line 1", ...b.why].slice(0, 2) }], seen = new Set([a.l.t, b.l.t]);
  for (const p of all) { if (out.length >= n) break; if (seen.has(p.l.t)) continue; seen.add(p.l.t); out.push(p); }
  return out;
}
/** One plain sentence on how to fish this block. */
export function planLine(c, sp, opts = {}) {
  const how = opts.how || "any";
  if (c.storm) return "Thunderstorms in this window. Stay off the water.";
  if (sp === "p") {
    if (how === "troll" || how === "any") return c.trend === "rising" ? "Troll slower than usual, 2 to 2.5 mph, and tighter to the weed edge." : c.trend === "falling" ? "Troll fast, 3 to 4 mph, and cover water." : "Troll weed edges and points at 2.5 to 3.5 mph.";
    if (how === "cast") return c.wind === "calm" ? "Cast quietly to weed pockets and edges." : "Cast the windy side of weed beds and points.";
    return "Pike aren't usually a jigging fish. A soft bait on a jig head is your best shot here. Otherwise troll or cast for them.";
  }
  if (how === "troll" || how === "any") return c.edge ? "Troll shallow rock and weed tops with small minnow baits." : c.light === "bright" ? "Troll deep, near bottom, with harnesses or deep divers behind snap weights." : "Troll points and humps at mid depth.";
  if (how === "cast") return c.edge ? "Cast shallow rock points as the light goes." : "Cast jigs or cranks to the deep side of points.";
  return "Sit over humps and drop-offs and work a jig straight down.";
}
/** Fish counts come back out of the phone's storage, so keep only whole numbers for lures that exist. */
export function cleanTally(o) {
  const out = {};
  if (o && typeof o === "object") for (const l of LURES) { const v = o[l.id]; if (Number.isInteger(v) && v > 0 && v < 10000) out[l.id] = v; }
  return out;
}

/** The catch log: one entry per fish, with the conditions it was caught in and anything added later (length in inches, who, a note). Newest last, at most 500 kept. */
export function cleanLog(a) {
  const ids = new Set(LURES.map((l) => l.id)), ok = (v, set) => (set.includes(v) ? v : null), txt = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");
  if (!Array.isArray(a)) return [];
  return a.filter((e) => e && typeof e === "object" && ids.has(e.id) && Number.isFinite(e.t)).slice(-500).map((e) => ({
    id: e.id, t: e.t, sp: ok(e.sp, ["p", "w"]), light: ok(e.light, ["bright", "mid", "low"]), water: ok(e.water, ["clear", "stained"]),
    sky: ok(e.sky, ["sunny", "mixed", "overcast", "rain"]), wind: ok(e.wind, ["calm", "light", "breezy", "strong"]), trend: ok(e.trend, ["steady", "falling", "rising"]),
    lake: txt(e.lake, 60), len: Number.isFinite(e.len) && e.len > 0 && e.len < 100 ? Math.round(e.len * 4) / 4 : null, who: txt(e.who, 20), note: txt(e.note, 100),
    at: cleanAt(e.at), acc: Number.isFinite(e.acc) && e.acc >= 0 && e.acc < 100000 ? Math.round(e.acc) : null }));
}
/** A position as [lat, lon] to five decimals (about a yard), or null. */
export function cleanAt(a) {
  if (!Array.isArray(a) || a.length !== 2 || !a.every((v) => typeof v === "number" && Number.isFinite(v)) || Math.abs(a[0]) > 90 || Math.abs(a[1]) > 180) return null;
  return [Math.round(a[0] * 1e5) / 1e5, Math.round(a[1] * 1e5) / 1e5];
}
/** A new log entry for a fish caught on a lure in conditions c (a block), or with no conditions known. */
export function logEntry(id, t, c, water, sp, lake) {
  return cleanLog([{ id, t, sp, light: c && c.light, water, sky: c && c.sky, wind: c && c.wind, trend: c && c.trend, lake }])[0] || null;
}
/**
 * What the log adds up to: {total, pike, walleye, biggest (entry with the longest length), baits: [{id, n}] most fish first,
 * lakes: [{lake, n, baits: [{id, n}], sky}] busiest first, where sky is the sky most of that lake's fish came under}.
 */
export function catchSummary(log) {
  const count = (list, key) => { const m = new Map(); for (const e of list) { const k = key(e); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))); };
  const lakes = count(log, (e) => e.lake || "No lake picked").map(([lake, n]) => {
    const mine = log.filter((e) => (e.lake || "No lake picked") === lake), sky = count(mine, (e) => e.sky)[0];
    return { lake, n, baits: count(mine, (e) => e.id).slice(0, 3).map(([id, k]) => ({ id, n: k })), sky: sky ? sky[0] : null };
  });
  const sized = log.filter((e) => e.len != null);
  return { total: log.length, pike: log.filter((e) => e.sp === "p").length, walleye: log.filter((e) => e.sp === "w").length,
    biggest: sized.length ? sized.reduce((m, e) => (e.len > m.len ? e : m)) : null, baits: count(log, (e) => e.id).map(([id, n]) => ({ id, n })), lakes };
}

/**
 * What this lake has given up before, for the lake card: {today: {n, baits}, last: {t, n, baits, sky}} with either part null.
 * "last" is the most recent earlier day with a fish here. dayKey turns a time into a day label (the page passes the phone's own date).
 */
export function lakeHistory(log, lake, now, dayKey = (t) => new Date(t).toISOString().slice(0, 10)) {
  const mine = log.filter((e) => e.lake && e.lake === lake); if (!mine.length) return { today: null, last: null };
  const top = (list) => { const m = new Map(); for (const e of list) m.set(e.id, (m.get(e.id) || 0) + 1); return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 3).map(([id, n]) => ({ id, n })); };
  const day = dayKey(now), todays = mine.filter((e) => dayKey(e.t) === day), before = mine.filter((e) => dayKey(e.t) !== day && e.t < now);
  let last = null;
  if (before.length) {
    const t = Math.max(...before.map((e) => e.t)), that = before.filter((e) => dayKey(e.t) === dayKey(t)), skies = new Map();
    for (const e of that) if (e.sky) skies.set(e.sky, (skies.get(e.sky) || 0) + 1);
    last = { t, n: that.length, baits: top(that), sky: skies.size ? [...skies.entries()].sort((a, b) => b[1] - a[1])[0][0] : null };
  }
  return { today: todays.length ? { n: todays.length, baits: top(todays) } : null, last };
}

/* ---------- where the fish came from ---------- */
const RAD = Math.PI / 180, EARTH_M = 6371000;
/** From one [lat, lon] to another: {m: metres, deg: compass bearing to head on, 0 = north}. */
export function wayTo(from, to) {
  const a = cleanAt(from), b = cleanAt(to); if (!a || !b) return null;
  const p1 = a[0] * RAD, p2 = b[0] * RAD, dl = (b[1] - a[1]) * RAD, h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  const deg = Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / RAD;
  return { m: 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h))), deg: (deg + 360) % 360 };
}
/** A distance in plain words: feet when close, yards out to a fifth of a mile, then miles. */
export function distWords(m) {
  const ft = m * 3.28084;
  if (ft < 30) return "right here";
  if (ft < 300) return Math.round(ft / 10) * 10 + " ft";
  if (m < 322) return Math.round(m * 1.09361 / 10) * 10 + " yd";
  const mi = m / 1609.344; return (mi < 10 ? Math.round(mi * 10) / 10 : Math.round(mi)) + " mi";
}
export const COMPASS8 = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
export const compass8 = (deg) => COMPASS8[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
const BARS = [[15.24, "50 ft"], [30.48, "100 ft"], [76.2, "250 ft"], [152.4, "500 ft"], [304.8, "1,000 ft"], [402.336, "1/4 mi"], [804.672, "1/2 mi"], [1609.344, "1 mi"], [3218.688, "2 mi"], [8046.72, "5 mi"], [16093.44, "10 mi"]];
/**
 * Lay positions out as a north-up picture w by h with pad round the edge. No map tiles, so it works with no signal.
 * pts: [[lat, lon], ...]. Returns {xy: [[x, y], ...] in the same order, mPerPx, bar: {px, label}}. One point, or points
 * very close together, still get at least 150 metres of view so the picture isn't one dot blown up.
 */
export function plotSpots(pts, w = 320, h = 240, pad = 26) {
  const ok = pts.map(cleanAt); if (!ok.length || ok.some((p) => !p)) return null;
  const lat0 = ok.reduce((a, p) => a + p[0], 0) / ok.length, lon0 = ok.reduce((a, p) => a + p[1], 0) / ok.length, kx = Math.cos(lat0 * RAD) * EARTH_M * RAD, ky = EARTH_M * RAD;
  const m = ok.map((p) => [(p[1] - lon0) * kx, (p[0] - lat0) * ky]);
  const minX = Math.min(...m.map((q) => q[0])), maxX = Math.max(...m.map((q) => q[0])), minY = Math.min(...m.map((q) => q[1])), maxY = Math.max(...m.map((q) => q[1]));
  const mPerPx = Math.max((maxX - minX) / (w - 2 * pad), (maxY - minY) / (h - 2 * pad), 150 / (Math.min(w, h) - 2 * pad));
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const bar = [...BARS].reverse().find(([len]) => len / mPerPx <= w * 0.4) || BARS[0];
  return { xy: m.map((q) => [Math.round((w / 2 + (q[0] - cx) / mPerPx) * 10) / 10, Math.round((h / 2 - (q[1] - cy) / mPerPx) * 10) / 10]), mPerPx, bar: { px: Math.round(bar[0] / mPerPx * 10) / 10, label: bar[1] } };
}
/** Whether "you are here" belongs in the picture: only when it wouldn't squash the fish into one corner. */
export function hereInView(pts, here) {
  const a = cleanAt(here), ok = pts.map(cleanAt).filter(Boolean); if (!a || !ok.length) return false;
  const c = [ok.reduce((s, p) => s + p[0], 0) / ok.length, ok.reduce((s, p) => s + p[1], 0) / ok.length];
  const span = Math.max(...ok.map((p) => wayTo(c, p).m));
  return wayTo(c, a).m <= Math.max(1200, span * 4);
}

/* ---------- short names ---------- */
// What a bait is called where room is tight (a pick, a log row). The full name stays on the bait's own page and in the boxes.
const BRIEF = { weedless: "Weedless spoons", "orange-spoon": "Orange hammered spoon", "hair-spoons": "Silver hair spoons", "diamond-m": "Yellow five of diamonds", "red-sb": "Red spinnerbait",
  "mepps-ft": "Mepps Aglia, firetiger", "mepps-gold": "Mepps Aglia, gold", "mepps-silver": "Mepps #3, silver", squirrel: "Mepps #3, squirrel tail", "big-silver-buck": "Dark bucktail spinner",
  "wc-sb": "White spinnerbaits", "orange-sb": "Orange spinnerbait", "big-willow": "Big willow spinnerbait", "minnow-nat": "Long minnows, natural", "minnow-bright": "Long minnows, bright",
  "minnow-redhead": "Red-head minnow", topwater: "Spook Jr and popper", squeaky: "Squeaky Pete, 9 inch", magnum: "Rapala Magnum", muskykiller: "Musky Killer", rw5: "Mepps #5, red and white",
  "diamond-big": "Big five of diamonds", flicker: "Flicker Minnow 9D", "perch-crank": "Perch Rapala diver", "perch-minnow": "Small perch minnow", banana: "Banana plug", rattle: "Rattle bait",
  "other-cranks": "Craw and pink cranks", jigs: "Jig heads", "paddle-tails": "Paddle tails", wirerig: "Wire spinner rig", leaders12: "Black wire leaders, 12 in", swivels: "Ball bearing swivels" };
export const brief = (l) => (l ? BRIEF[l.id] || l.n : "");

/* ---------- named spots and trolling speed ---------- */
/** Spots Tony names himself (a launch, a weed edge): [{id, name, at, lake, t}], up to 60. Anything malformed is dropped. */
export function cleanMarks(list) {
  if (!Array.isArray(list)) return [];
  const seen = new Set(), out = [];
  for (const m of list) {
    if (!m || typeof m !== "object" || typeof m.id !== "string" || !/^[a-z0-9]{1,14}$/.test(m.id) || seen.has(m.id)) continue;
    const at = cleanAt(m.at), name = typeof m.name === "string" ? m.name.replace(/\s+/g, " ").trim().slice(0, 24) : ""; if (!at || !name) continue;
    seen.add(m.id); out.push({ id: m.id, name, at, lake: typeof m.lake === "string" ? m.lake.replace(/\s+/g, " ").trim().slice(0, 60) : "", t: Number.isFinite(m.t) ? m.t : 0 });
    if (out.length === 60) break;
  }
  return out;
}
/** The trolling speed a bait's own notes call for, as [low, high] mph, or null when it isn't trolled. */
// Baits whose notes give no number take the range of the baits they fish like. Rules of thumb, the same as the rest.
const TROLL_LIKE = { "silver-spoons": [2.5, 3.5], "hair-spoons": [1.5, 2.5], "mepps-gold": [2, 3], "mepps-silver": [2, 3], "minnow-redhead": [2.5, 3.5], "perch-minnow": [1.5, 2.5], swimshad: [1.5, 2.5], quickdeath: [0.8, 1.5], floatrig: [0.8, 1.5], wirerig: [0.8, 1.5] };
export function trollMph(l) {
  if (!l || l.tool || !String(l.m).includes("t")) return null;
  const m = /[Tt]roll at (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?) mph/.exec(String(l.how || ""));
  return m ? [Number(m[1]), Number(m[2])] : TROLL_LIKE[l.id] || null;
}
/**
 * Boat speed in mph from the phone's recent position fixes: [{t, at, speed}] with speed in metres a second when the phone gives one.
 * Averages the last 6 seconds so the number doesn't jump about. With no speed from the phone it uses distance over time, which needs
 * fixes at least 3 seconds apart. Returns null when there is nothing fresh enough to go on.
 */
export function speedMph(samples, now) {
  const recent = (samples || []).filter((x) => x && Number.isFinite(x.t) && now - x.t <= 6000 && now - x.t >= -1000);
  if (!recent.length) return null;
  const given = recent.filter((x) => Number.isFinite(x.speed) && x.speed >= 0).map((x) => x.speed);
  let ms;
  if (given.length) ms = given.reduce((a, b) => a + b, 0) / given.length;
  else {
    const pts = recent.filter((x) => cleanAt(x.at)); if (pts.length < 2) return null;
    const a = pts[0], b = pts[pts.length - 1], dt = (b.t - a.t) / 1000; if (dt < 3) return null;
    ms = wayTo(a.at, b.at).m / dt;
  }
  const mph = ms * 2.236936;
  return mph < 0.3 ? 0 : Math.round(mph * 10) / 10;
}
/** Where a speed sits against a bait's range: "slow", "ok" or "fast". A tenth either side still counts as ok, since phone GPS wobbles that much. */
export const speedFit = (mph, range) => (!range || mph == null ? null : mph < range[0] - 0.1 ? "slow" : mph > range[1] + 0.1 ? "fast" : "ok");

/* ---------- how much line out ---------- */
// Rules of thumb, not measurements of these baits. Where they come from is in the README. The page says so wherever it shows them.
export const LINE_ANGLE = [[45, 0.7], [30, 0.5], [15, 0.25]];
export const SNAP_3OZ = [[1, "28 to 30 ft"], [1.5, "24 to 28 ft"], [2, "20 to 24 ft"]];
const LIP_RUNS = { top: "on top", shallow: "roughly 3 to 6 ft down", mid: "roughly 6 to 12 ft down", deep: "roughly 10 to 20 ft down", any: "roughly 6 to 12 ft down" };
const LIP_LEAD = { top: "60 to 80 ft", shallow: "80 to 120 ft", mid: "100 to 120 ft", deep: "100 to 150 ft", any: "100 to 120 ft" };
/**
 * How much line to let out when trolling a bait: {kind: "lip" | "nolip" | "rig", lead, runs, deeper, short} or null for a bait
 * that isn't trolled. short is one line for a pick; the rest is for the bait's page.
 */
export function lineOut(l) {
  if (!l || l.tool || !String(l.m).includes("t")) return null;
  if (l.t === "harness") return { kind: "rig", lead: "About one and a half times the depth, with the line running back at about 45°.", runs: "Right along the bottom.", deeper: "Add weight until it ticks bottom now and then, then stop. With snap weights, 50 ft out, clip the weight on, then 50 more: a 3 oz weight runs about 28 to 30 ft down at 1 mph.", short: "Weight it to tick bottom · line at 45°" };
  if (l.t === "crank" || l.t === "minnow") {
    const d = LIP_RUNS[l.d] ? l.d : "mid";
    return { kind: "lip", lead: LIP_LEAD[d] + ".", runs: cap1(LIP_RUNS[d]) + " on its own. It gets most of that in the first 75 ft of line; more line only adds a few feet. The depth printed on its package is the better number.", deeper: "For about a third more depth, clip a 1 oz snap weight on 20 ft ahead of it.", short: `Line out ${LIP_LEAD[d]} · ${LIP_RUNS[d].replace("roughly ", "")}` };
  }
  const heavy = l.sz >= 3;
  if (heavy && l.d === "deep") return { kind: "nolip", lead: "80 to 100 ft.", runs: "Deeper than your other baits without a lip, because it sinks. Slower and more line take it down; watch the line angle.", deeper: "Slow down first. Past that, use a snap weight: 50 ft out, clip the weight on, then 50 more.", short: "Line out 80 to 100 ft · sinks" };
  return { kind: "nolip", lead: "80 to 100 ft.", runs: heavy ? "Shallow, though deeper than your lighter baits. It has no lip, so its own weight and your speed set the depth: slower and more line run it deeper." : "Roughly the top few feet at trolling speed. It has no lip, so it won't dive on its own.",
    deeper: "Use a snap weight: 50 ft out, clip the weight on, then 50 more. A 3 oz weight runs about 20 to 24 ft down at 2 mph. A lighter weight or a faster boat runs shallower.", short: heavy ? "Line out 80 to 100 ft · runs shallow" : "Line out 80 to 100 ft · top few feet" };
}
const cap1 = (t) => t.charAt(0).toUpperCase() + t.slice(1);

/* ---------- backup file ---------- */
/** Everything worth keeping, as one object to save as a file. Forecasts are left out: they are fetched again. */
export function packBackup(d, now) {
  return { app: "tonys-tackle-box", v: 1, made: now, tally: cleanTally(d.tally), log: cleanLog(d.log), stock: cleanStock(d.stock), prep: cleanPrep(d.prep),
    setups: cleanSetups(d.setups), spots: Array.isArray(d.spots) ? d.spots.slice(0, 8) : [], lakeNotes: d.lakeNotes || {}, lakeWater: d.lakeWater || {}, marks: cleanMarks(d.marks) };
}
/** A backup file's text, checked. Returns the same shape as packBackup or null when it isn't one of ours. Treated as untrusted. */
export function readBackup(text) {
  let o; try { o = JSON.parse(String(text).slice(0, 2e6)); } catch { return null; }
  if (!o || typeof o !== "object" || o.app !== "tonys-tackle-box" || o.v !== 1) return null;
  const str = (m, n) => (m && typeof m === "object" ? Object.fromEntries(Object.entries(m).filter(([k, v]) => /^-?\d{1,3}\.\d\d,-?\d{1,3}\.\d\d$/.test(k) && typeof v === "string").slice(0, 8).map(([k, v]) => [k, v.slice(0, n)])) : {});
  return { made: Number.isFinite(o.made) ? o.made : 0, tally: cleanTally(o.tally), log: cleanLog(o.log), stock: cleanStock(o.stock), prep: cleanPrep(o.prep),
    setups: Array.isArray(o.setups) ? cleanSetups(o.setups) : null, spots: Array.isArray(o.spots) ? o.spots.slice(0, 8) : [], lakeNotes: str(o.lakeNotes, 800), lakeWater: str(o.lakeWater, 8), marks: cleanMarks(o.marks) };
}
/**
 * Fold a backup into what's on the phone without losing anything: fish in the backup that aren't here are added (matched by bait and time),
 * each bait's count becomes the larger of the two (or the log's count, if that's bigger), and stock marks and ticks are filled in where this phone has none.
 */
export function mergeCatches(cur, bak) {
  const key = (e) => e.id + "@" + e.t, have = new Set(cur.log.map(key));
  const log = cleanLog([...cur.log, ...bak.log.filter((e) => !have.has(key(e)))].sort((a, b) => a.t - b.t));
  const tally = {}; for (const l of LURES) { const n = Math.max(cur.tally[l.id] || 0, bak.tally[l.id] || 0, log.filter((e) => e.id === l.id).length); if (n) tally[l.id] = n; }
  const stock = { ...bak.stock, ...cur.stock };
  const mineIds = new Set(cur.prep.mine.map((m) => m.t.toLowerCase())), prep = { done: { ...bak.prep.done, ...cur.prep.done }, mine: [...cur.prep.mine, ...bak.prep.mine.filter((m) => !mineIds.has(m.t.toLowerCase()))].slice(0, 40) };
  const myMarks = cleanMarks(cur.marks), marks = cleanMarks([...myMarks, ...cleanMarks(bak.marks).filter((m) => !myMarks.some((x) => x.id === m.id))]);
  return { log, tally, stock: cleanStock(stock), prep: cleanPrep(prep), marks, added: log.length - cur.log.length, addedMarks: marks.length - myMarks.length };
}

/* ---------- Tony's lakes ---------- */
// The Wawa, Ontario area. A forecast covers a few miles around its point, so one spot serves the lakes close to it.
// Coordinates: the town of Wawa; the Obatanga Provincial Park entrance on Highway 17 (Knife Lake and Obatanga Lake are in the park);
// Wabatongushi Lake. Other lakes are added in the app by town name, by latitude and longitude, or from the phone's location.
export const LAKES = [
  { name: "Wawa area", near: "Wawa Lake, Magpie", lat: 47.99, lon: -84.77, tz: "America/Toronto" },
  { name: "Obatanga Park", near: "Knife Lake, Obatanga Lake", lat: 48.34, lon: -85.05, tz: "America/Toronto" },
  { name: "Wabatongushi Lake", near: "", lat: 48.44, lon: -84.21, tz: "America/Toronto" },
];

/** Miles between two points on the map. */
export function milesBetween(a, b) {
  const R = 3958.8, r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
/** The saved lake closest to where the phone is: {spot, miles}, or null with no lakes saved. */
export function nearestSpot(spots, here) {
  let best = null;
  for (const s of spots || []) { const m = milesBetween(here, s); if (!best || m < best.miles) best = { spot: s, miles: m }; }
  return best;
}
/**
 * A place pasted from a maps app: "48.44, -84.21", "48.4417° N, 84.2083° W", or a map link that carries the numbers
 * (ll=, coordinate=, q=, center=, or @lat,lon). Returns {lat, lon} or null. A link with no numbers in it can't be read.
 */
export function parsePlace(text) {
  const t = String(text || "").trim().slice(0, 600); if (!t) return null;
  const ok = (lat, lon) => (Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0) ? { lat, lon } : null);
  const N = "(-?\\d{1,3}(?:\\.\\d+)?)";
  let m = new RegExp("^" + N + "\\s*°?\\s*([NS])?[\\s,;]+" + N + "\\s*°?\\s*([EW])?$", "i").exec(t);
  if (m) { let lat = parseFloat(m[1]), lon = parseFloat(m[3]); if (m[2] && m[2].toUpperCase() === "S") lat = -Math.abs(lat); if (m[4] && m[4].toUpperCase() === "W") lon = -Math.abs(lon); return ok(lat, lon); }
  let u = t; try { u = decodeURIComponent(t); } catch {}
  m = new RegExp("(?:[?&](?:ll|sll|coordinate|q|query|center|daddr|destination)=|@|/place/|loc:)\\s*" + N + "\\s*,\\s*" + N, "i").exec(u);
  return m ? ok(parseFloat(m[1]), parseFloat(m[2])) : null;
}
/** The last local day a saved forecast covers, as a time in that day. */
export const coversTo = (pack) => pack.start + (pack.n - 1) * HOUR;

/* ---------- before the trip ---------- */
// g: fix (gear that needs work, from the lure notes), buy, pack, phone. lure: the lure the job is about, if any.
export const PREP_GROUPS = [["fix", "Fix before you go"], ["buy", "Still to buy"], ["pack", "Pack"], ["know", "Know before you go"], ["phone", "On the phone"]];
export const PREP = [
  { id: "fix-wc-hook", g: "fix", t: "Replace the rusty hook on the white and chartreuse spinnerbait.", lure: "wc-sb" },
  { id: "fix-orange-spoon", g: "fix", t: "Clean the rust off the plain side of the orange and nickel spoon and check its hook.", lure: "orange-spoon" },
  { id: "fix-big-willow", g: "fix", t: "Check the wire and the hook on the big willow-blade spinnerbait. It's tarnished.", lure: "big-willow" },
  { id: "fix-snaps", g: "fix", t: "Close every snap on the 12-inch leaders. Set aside any that don't close firmly.", lure: "leaders12" },
  { id: "fix-linemark", g: "fix", t: "Mark the line on both reels at 50 and 100 feet with a permanent marker, so you know how much is out when trolling." },
  { id: "fix-kinks", g: "fix", t: "Run your fingers down each 36-inch steel leader. Throw out any with a kink.", lure: "leaders" },
  { id: "fix-hookbox", g: "fix", t: "Print the hook box and move the spare hooks into it.", lure: "hooks" },
  { id: "buy-titanium", g: "buy", t: "Titanium leaders, heavier than the steel ones." },
  { id: "buy-line", g: "buy", t: "Line." },
  { id: "buy-rod", g: "buy", t: "The heavy rod for the big baits." },
  { id: "buy-grandma", g: "buy", t: "Grandma 9-inch (optional)." },
  { id: "pack-boxes", g: "pack", t: "Pike 1, Pike 2, Walleye 1 and Walleye 2." },
  { id: "pack-big", g: "pack", t: "The big baits and the soft plastics." },
  { id: "pack-bag", g: "pack", t: "The rig bag: harnesses, snap weights, both kinds of leaders, swivels." },
  { id: "pack-ball", g: "pack", t: "The measuring ball for Liar's Ruler." },
  { id: "pack-crawlers", g: "pack", t: "Nightcrawlers for the harnesses. Buy them near the lake." },
  { id: "know-rules", g: "know", t: "Read the Ontario fishing rules for your zone, including the bait and hook rules." },
  { id: "know-leaders", g: "know", t: "The 36-inch steel leaders show no pound rating. Test one by hand, or keep them off the biggest baits.", lure: "leaders" },
  { id: "phone-home", g: "phone", t: "Add this app to the Home Screen and open it from there once with signal." },
  { id: "phone-forecast", g: "phone", t: "In town, before you lose signal, tap Save everything now at the top of this list." },
  { id: "phone-airplane", g: "phone", t: "Turn on airplane mode and open the app once, to prove it works with no signal." },
];
/** What's ticked off and any items added by hand, as read back from the phone. */
export function cleanPrep(o) {
  const ids = new Set(PREP.map((p) => p.id)), out = { done: {}, mine: [] };
  if (!o || typeof o !== "object") return out;
  if (Array.isArray(o.mine)) for (const m of o.mine.slice(0, 40)) if (m && typeof m.t === "string" && m.t.trim() && /^m\d{1,15}$/.test(m.id)) { out.mine.push({ id: m.id, t: m.t.replace(/\s+/g, " ").trim().slice(0, 120) }); ids.add(m.id); }
  if (o.done && typeof o.done === "object") for (const k of Object.keys(o.done)) if (ids.has(k) && o.done[k] === true) out.done[k] = true;
  return out;
}

/* ---------- a made-up forecast for previews ---------- */
/** Three made-up days in the saved-forecast format: steady weather, a storm coming, and the day after the front. Not real weather. */
export function samplePack(now, off = -14400) {
  const start = localMidnight(now, off), n = 72;
  const sun = (h) => Math.max(0, Math.sin(((h - 6) / 15) * Math.PI));
  const kinds = [
    { cloud: () => 20, wind: (h) => 7 + 3 * Math.sin(((h - 6) / 24) * 6.28), temp: (h) => 56 + 18 * sun(h), pres: () => 30.0, pop: () => 5 },
    { cloud: (h) => Math.min(98, 45 + h * 2.6), wind: (h) => 8 + h * 0.5, temp: (h) => 61 + 9 * sun(h), pres: (h) => 29.92 - h * 0.013, pop: (h) => (h < 13 ? 20 : Math.min(90, 20 + (h - 13) * 9)) },
    { cloud: () => 8, wind: (h) => 13 - 0.15 * h, temp: (h) => 45 + 18 * sun(h), pres: (h) => 29.77 + h * 0.016, pop: () => 0 },
  ];
  const p = { off, tz: "", start, n, sea: true, temp: [], feels: [], pop: [], rain: [], code: [], wind: [], gust: [], dir: [], pres: [], uv: [], cloud: [] };
  for (let i = 0; i < n; i++) {
    const k = kinds[Math.floor(i / 24)], h = i % 24, w = Math.round(k.wind(h));
    p.temp.push(Math.round(k.temp(h))); p.feels.push(Math.round(k.temp(h)) - 2); p.pop.push(Math.round(k.pop(h))); p.rain.push(0); p.code.push(k.cloud(h) > 70 ? 3 : 1);
    p.wind.push(w); p.gust.push(w + 6); p.dir.push(225); p.pres.push(+k.pres(h).toFixed(2)); p.uv.push(0); p.cloud.push(Math.round(k.cloud(h)));
  }
  return p;
}
export const SAMPLE_LABELS = ["Steady weather", "Storm coming", "Day after the front"];
