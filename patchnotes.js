// Patch notes shown on the start screen. Newest first.
// To add a release: put a new entry at the top of this list.
const PATCH_NOTES = [
  {
    version: '6.17', date: '19 Dec 2026', title: 'New graphics: sunlight, shadows and real materials',
    changes: [
      'The ground has hills and hollows lit by the sun, with natural grass, worn dirt patches and darker hollows.',
      'The sun shines from the top left: every building, unit, wall and gate casts a shadow down and to the right, shaped like it (round buildings cast round shadows).',
      'Buildings look solid: lit roofs and shaded walls, a low wall round flat roofs, worn concrete with joints, cracks and oil stains under them (packed dirt and gravel for the Ashen camps), gritty roofs, and glass in the windows and skylights.',
      'Walls and Gates are concrete castings with joints and a lamp cap on each post. The Gates have ribbed steel doors on a rail, and red and green signal lamps.',
      'Vehicles are lit by the sun and look worn. Tanks have real steel tracks and round barrels. Buggies, trucks, Artillery and Rocket Launchers have proper tyres and tinted glass. Helicopters have glass canopies and tapered rotor blades that blur when flying.',
      'Every infantry weapon looks different: a rifle for Soldiers, a long scoped rifle for Snipers, a launcher tube for Rocket Soldiers, a flame gun with a pilot light for Flamethrowers, a carbine for Stalkers, and a grenade in hand for Grenadiers (they throw it).',
      'Nothing about how the game plays has changed.',
    ],
  },
  {
    version: '6.16', date: '17 Dec 2026', title: 'Legion 1: the Ashen Extractor stops chasing your Soldiers',
    changes: [
      'Legion 1: the Ashen Extractor no longer drives at Soldiers that shoot it to run them over. It keeps mining instead. It can still run over infantry standing in its way. Everywhere else, the computer\'s Extractors still fight back as before.',
    ],
  },
  {
    version: '6.15', date: '17 Dec 2026', title: 'Legion 4: Extractors on your build list',
    changes: [
      'Legion 4: your War Factory can now build Extractors ($350, needs a Refinery), with no limit. Before, you only had the free one that comes with each Refinery.',
    ],
  },
  {
    version: '6.14', date: '11 Dec 2026', title: 'Legion 4: the Ashen mine their own side first, and hold the bridge',
    changes: [
      'Legion 4: once the ore field by their Gate runs out, the Ashen Extractors move on to the field west of their base, instead of crossing the bridge to the one north of the river. They never knew the west field was there.',
      'Legion 4: the Ashen now hold the high ground over the bridge with 5 Rocket Soldiers and 3 Artillery (it was 2 and 1). The Rocket Soldiers cover the end of the bridge and spot for the Artillery behind them. Losses are replaced. A Radar shows them; Artillery and Snipers are your best answer.',
      'Legion 4: units posted on the Ashen plateau now stay up there. When you shoot one of their buildings from below, the posts no longer run down after you; they fire at whatever comes in range. Their other troops still come out to fight.',
      'Only the computer\'s base area counts as its base: its buildings within 900 of its Headquarters, and never its turrets or SAM Sites. Come near its base area, or attack it, and its whole army comes for you. At an outlying building (like the Cannons by Legion 4\'s bridge, its SAM Site, a far Refinery or an Oil Derrick) a small squad comes instead: a fifth of its army, at least 2 (4 out of 20). In Skirmish too.',
    ],
  },
  {
    version: '6.13', date: '10 Dec 2026', title: 'Rally points',
    changes: [
      'Select a Barracks or War Factory and tap Rally point, then tap the map: units made there walk to that spot. A green flag shows it while the building is selected.',
      'To move it, do the same again. To clear it, tap Rally point and then tap the building itself.',
      'Extractors still come out by the door, and the rally point is kept when you save and continue.',
      'Turrets can no longer go on a building\'s doorstep or in a Refinery\'s unloading bay, the same rule as buildings. In a spectator game the computer put a Missile Turret in its own Refinery\'s bay and its Extractors were stuck.',
    ],
  },
  {
    version: '6.12', date: '10 Dec 2026', title: 'Legion 3 raids; Legion 4\'s Ashen keep mining, on their own side',
    changes: [
      'Legion 4: lose all their Extractors and run out of money, and the Ashen now sell a building to buy a new Extractor and get going again, like the computer in a skirmish. Before, they went broke for good and did nothing for the rest of the mission.',
      'Legion 3: the Ashen now spend their money on raids. From about 6 minutes in, once their posts are filled, they gather a raiding party of Soldiers, Rocket Soldiers, a Flamethrower and a Rocket Bike (twice that with a big bank) and march on your Headquarters, with a radio warning. Before, they just sat on it.',
      'Legion 3: before the raids start, the Ashen send a single unit at your base every 2 minutes from 2:00.',
      'Legion 3: the Ashen Extractor now mines the ore north of their base. It used to drive all the way to the field by your start and get killed.',
      'The computer\'s Extractors no longer drive the long way round to ore that only looks close. On Legion 4 they used to cross the bridge to mine on your side while their own fields were a short drive away.',
    ],
  },
  {
    version: '6.11', date: '10 Dec 2026', title: 'Double-click to pick a whole type; arrow keys, A and B on a laptop',
    changes: [
      'Double-click (or double-tap) one of your units to select every unit of that type on screen: all your Soldiers in view, all your Light Tanks, and so on.',
      'On a laptop the arrow keys look around the map. Hold two at once to go diagonally.',
      'Press B to turn Box select on or off, then drag a box round the units you want.',
      'Press A to select your whole army, the same as the Army button.',
    ],
  },
  {
    version: '6.10', date: '9 Dec 2026', title: 'Room at the Refinery; the computer\'s Engineers build its walls',
    changes: [
      'Nothing can be built right in front of a Refinery\'s unloading bay any more, Walls and Gates included. A building put just below a Refinery could trap Extractors beside it for good, and your money stopped.',
      'The computer\'s walls and Gates are now put up by its Engineers, the same as yours: one walks out and builds each piece, paying as it goes. Kill that Engineer and its walls wait.',
      'In the campaign the enemy keeps only the walls the mission gives it. Legion 4\'s Ashen no longer add walls of their own.',
      'Engineers no longer stand about for ever when they can\'t reach a wall piece: they skip it and carry on. Short of money for a Gate, they put up cheaper wall pieces first. And they can build from a little further away.',
    ],
  },
  {
    version: '6.09', date: '8 Dec 2026', title: 'Engineers build walls; slower Light Tanks, quicker Artillery',
    changes: [
      'Walls and Gates are now built by Engineers, not the HQ. Select an Engineer, pick Wall or Gate, mark where it goes and tap Send Engineer: he walks there and puts each piece up, paying as he goes.',
      'Because an Engineer builds them, they can go anywhere you can see, not just near your base (but not right next to an enemy building). Mark more and he works through them in turn.',
      'Engineers are tougher: 50 health, up from 20.',
      'Light Tanks move slower: speed 60, down from 75 (a fifth slower, a little slower than a Soldier).',
      'Artillery fires every 3.5 seconds instead of every 4. Same damage per shell.',
      'This goes for both sides, in skirmish and the campaign.',
    ],
  },
  {
    version: '6.08', date: '7 Dec 2026', title: 'Legion 4: River Crossing',
    changes: [
      'A new mission, drawn by you: a river across the middle with one bridge, the Ashen up on a big plateau at the bottom right, its one wide ramp closed by a Gate (the long ridge runs right into its cliff, so the only way round is past the ridge\'s far end), with 4 Cannons, and you coming in at the top left.',
      'Your base\'s corner is a big plateau, its cliff curving round from the top edge to the left edge, with two ramps, north-east and south-east: high ground, so Snipers (and everything else) see and shoot further from up there, and attackers shooting up do half damage. The briefing says Snipers will be useful.',
      'You start with a Sniper, 5 Soldiers and $1,500, and 10 Ashen Soldiers are already in your corner. Clear them out and your Settler and 2 Light Tanks drive in; then set up.',
      'A real base fight: for the first time in the campaign the Ashen play as the full computer, on Normal. They mine (with 3 Extractors at most), build, train and send attack waves across the bridge. Their first wave is a small one: 8 units at most and no tanks.',
      'The Ashen use their cliffs: their plateau reaches up to the river, and 2 Rocket Soldiers and an Artillery stand on its top edge over the end of the bridge, with 2 more Rocket Soldiers and an Artillery over the ramp. Lose one and they train another.',
      'They keep it simple here: all their Barracks units, but from the War Factory only Scout Buggies, Rocket Bikes, Light Tanks and Artillery. No Tech Centre, so no Flame Tanks, Veils, Laser Turrets or Napalm Strike.',
      'You can build Power Plants, Refineries, Barracks (Soldiers, Grenadiers, Snipers, Engineers), a War Factory (Scout Buggies, Light Tanks, Artillery), a Radar, a Medbay, Walls, Gates, and Machine Gun Turrets (with an Engineer). Destroy every Ashen unit and building to win.',
      'An Ashen SAM Site stands in the north-east, guarded by 4 Flamethrowers and a Buggy. Destroy it and a Skylift flies in from the east and drops 5 Rocket Soldiers where it stood, 2 Scout Buggies drive in with it, and from then on your Barracks can train them.',
      'Two Stalkers hide in the wood south of your base. Kill them both and 4 Ashen Flamethrowers come in from the west, set the whole wood alight, then head for your base. The radio warns you.',
    ],
  },
  {
    version: '6.07', date: '7 Dec 2026', title: 'Fold away the objectives',
    changes: [
      'In a mission, tap the Objectives heading to fold the box down to one line, showing how many are done (like 1/2). Tap it again to open it.',
      'Your choice is remembered for the next mission. Radio messages sit just under the box either way.',
    ],
  },
  {
    version: '6.06', date: '7 Dec 2026', title: 'Captured buildings make their units',
    changes: [
      "Capture the other faction's Barracks, War Factory or Helipad and it trains their units, for as long as you hold it. A captured Ashen Barracks trains the Ashen list (Soldier, Rocket Soldier, Engineer, Flamethrower) but not your Grenadiers or Snipers: those come only from a Legion Barracks. A captured Legion War Factory makes the Bulwark, Rocket Launcher and Heavy Tank; a captured Legion Helipad gives the Ashen an Attack Helicopter.",
      'They keep their own design, in your colours. A Light Tank or Buggy from a captured War Factory has its design too.',
      'Tech still comes from your own buildings: a Flame Tank from a captured Ashen War Factory needs your own Tech Centre. You still can\'t build their buildings or call their strike.',
      'If the building is destroyed or taken back, those units go from your list. The computer plays by the same rules.',
    ],
  },
  {
    version: '6.05', date: '6 Dec 2026', title: 'Flamethrower: cheaper, wider, smarter',
    changes: [
      'The Flamethrower costs $200 (was $250).',
      'Its jet now scorches everyone within 30 of the target at half damage (was 18), so it burns a whole group of infantry, not just the one in front.',
      'The computer no longer sends its Flamethrowers on attack waves, where Snipers picked them off crossing open ground. One waits hidden in each of its forest posts and the rest guard its base.',
    ],
  },
  {
    version: '6.04', date: '6 Dec 2026', title: 'Legion 2: more time to dig in',
    changes: [
      'Legion 2: the first Rocket Bikes set off 20 seconds later, at 0:26, so they reach the base at about 0:35.',
      'Every attack by boat comes 20 seconds later too: at 0:55 (the Buggies just behind, at 1:02), 2:20 and 4:20.',
      'The radio now warns of the bikes at 0:20, just before they set off; the Skylift message stays at the start.',
      'Fixed: the objective no longer counts the opening bike attack as beaten before the bikes have even set off.',
    ],
  },
  {
    version: '6.03', date: '6 Dec 2026', title: 'Bigger queues and new sounds',
    changes: [
      'No limit on how many units your Barracks, War Factory and Refinery can have queued (a Helipad still looks after one helicopter). The computer keeps its old limits.',
      'Each unit button shows how many are queued, such as "Soldier $100 ×3". Remove, at the front of the row, takes out the last one queued, and all the money already paid for it comes back.',
      'The Soldier\'s rifle sounds like a real gun: a sharp crack, a full bang and a short echo.',
      'A warm rising shimmer when a unit starts healing on your Medbay.',
      'Infantry and vehicles sound different when they\'re ready: marching footsteps for infantry, an engine revving for vehicles and helicopters.',
      'A crunch when a tank or Extractor runs over infantry.',
    ],
  },
  {
    version: '6.02', date: '6 Dec 2026', title: 'Settings (thanks, Chin)',
    changes: [
      'A new Settings screen, from the main menu or the pause menu. Sound and volume have moved there from the pause menu.',
      'Button size: Standard or Large, for bigger buttons in the menus and the game.',
      'Animations: menus slide in gently and buttons press in when tapped. Turn them off and the flashing messages stay still too; they are off by themselves if your phone is set to reduce motion.',
      'Speed button in Skirmish: off unless you turn it on. Then a skirmish you play has the 1×, 2× and 4× speed button, as when spectating. Never in missions.',
      'Delete your saved game from Settings (tap twice).',
      'When an update downloads in the middle of a game, a message says so; the new version is used next time you open the game.',
      'Behind the scenes: the page styles have their own file, offline storage only clears the game\'s own old copies, and the start of a multiplayer command format (not in the game yet). Thanks to Chin (ChinITRepo) for these ideas and the first versions.',
    ],
  },
  {
    version: '6.01', date: '6 Dec 2026', title: 'Phone fixes (thanks, Chin)',
    changes: [
      'Menus scroll when they don\'t fit the screen, rows of buttons wrap on narrow phones, and menus keep clear of the notch and the rounded corners.',
      'If a saved game can\'t be picked up, it is kept instead of deleted, and a message says so.',
      'The screen no longer redraws from scratch when its size hasn\'t really changed.',
    ],
  },
  {
    version: '6.00', date: '6 Dec 2026', title: 'A deeper Heavy Tank',
    changes: [
      'The Heavy Tank\'s twin cannon sounds much deeper and heavier, with a longer rumble.',
    ],
  },
  {
    version: '5.99', date: '6 Dec 2026', title: 'Sound',
    changes: [
      'The game has sound effects: rifles, machine guns, tank cannons (deeper for the Heavy Tank), rockets, grenades, flamethrowers, Artillery, the Laser Turret and SAM Site, explosions, collapsing buildings and the Napalm Strike.',
      'You hear a fight only where you can see it, loudest on screen and fading out just past its edges, and from the left or right, so a battle across the map stays quiet.',
      'Interface sounds: selecting units, move and attack orders, placing a building, construction complete, unit ready, waiting for money, selling, radio messages, reinforcements, and a two-tone alarm when your base is attacked (at most every 30 seconds).',
      'Sound on/off and volume are in the pause menu, and your phone remembers them. On an iPhone, the silent switch mutes the game.',
    ],
  },
  {
    version: '5.98', date: '6 Dec 2026', title: 'Legion 3: an early warning',
    changes: [
      'Legion 3: at 0:15 Command warns you over the radio that Ashen troops are massing in the big wood to your west, so you have time to get ready before the ambush lands.',
    ],
  },
  {
    version: '5.97', date: '2 Dec 2026', title: 'The computer keeps attacking',
    changes: [
      'When a wave is due but too few units are free, the computer takes units off its standing jobs, least important first: outposts, forest posts, hills, Oil Derrick guards, Extractor field guards, then entrance guards (2 always stay, and the HQ guards never go). These jobs used to soak up its whole army, so on Hard the Legion stopped attacking after its first few waves.',
      'Legion 1: the Ashen Barracks trains a Soldier every 30 seconds instead of every 4, so what you kill stays dead while you find your feet.',
      'After the first 6 minutes, the computer\'s Engineers only go out to capture ruins and Oil Derricks with at least 2 escorts close by. Without them, they wait back at base instead of walking out alone.',
    ],
  },
  {
    version: '5.96', date: '2 Dec 2026', title: 'Continue, Watch again, fewer early Engineers',
    changes: [
      'Continue: your game is saved on your phone every 10 seconds, when you switch away or close the app, and when you exit to the menu. The main menu (and a mission\'s briefing) then shows Continue, which picks it up where you left off: skirmish, campaign or spectating. A finished game isn\'t kept.',
      'After a spectated game, the button reads Watch again and starts another spectated game. It used to start one for you to play.',
      'The computer trains no more than 4 Engineers in the first 6 minutes, including any it loses: 3 for buildings (capturing ruins, Oil Derricks and your buildings, and building turrets) and 1 for repairs. The Ashen were spending $1,800 on 9 Engineers early and fell well behind on Extractors.',
    ],
  },
  {
    version: '5.95', date: '2 Dec 2026', title: 'A tougher Headquarters',
    changes: [
      'The Headquarters has 2,000 health (was 900), so an early tank rush can\'t end a game in a few minutes. This goes for the campaign too.',
    ],
  },
  {
    version: '5.94', date: '2 Dec 2026', title: 'Veils, Extractors and tanks',
    changes: [
      'The Veil hits vehicles a little less hard: 1.4 times damage instead of 1.6. It was the strongest unit in the game, and the quickest Extractor-killer.',
      'The computer now defends its Extractors out in the fields: when one comes under fire, its idle units within 800 come to drive off the raiders, and it posts guards at that spot (3 on Hard, 2 on Normal) from its next new units, until 5 minutes after the last attack.',
      'The computer builds vehicles more often: its War Factories start one with half the price in hand, as money now trickles in as it\'s built. They used to wait for the whole price and stood idle most of the game, so the Legion built hardly any tanks.',
    ],
  },
  {
    version: '5.93', date: '2 Dec 2026', title: 'Tougher vehicles, tamer bikes',
    changes: [
      'Vehicles were the worst value in the game, so these have more health: Scout Buggy 190 (was 140), Light Tank 600 (350), Heavy Tank 1,300 (1,000), Flame Tank 700 (450), Bulwark 520 (400) and Extractor 400 (300).',
      'Rocket Bikes were too strong: their rockets now do plain damage to every vehicle (they did double, and 1.6 times to Heavy Tanks), and less to infantry (0.35 times, was 0.5). One bike now takes about half a minute to destroy a Light Tank (was 7.6 seconds) and 10 to destroy a Buggy (was 2.7), and 5 Soldiers now beat 2 bikes.',
      'Rocket Soldiers and Cannon Turrets do slightly less to vehicles: 1.3 times damage instead of 1.5 (52 a rocket, 65 a shell). Rocket Soldiers still hit aircraft just as hard.',
      'The Flame Tank also burns harder: 13 damage a tick instead of 10 (about a third more).',
      'The Veil, Artillery, Rocket Launcher, Settler and Attack Helicopter are unchanged.',
      'Units no longer see through mountains: when one of your buildings is attacked, units already on their way somewhere only turn to fight if there is no rock between them and the attacker (in Legion 2, with the whole map in view, they used to run round the mountain after it). Idle units still come to defend.',
    ],
  },
  {
    version: '5.92', date: '2 Dec 2026', title: 'Legion 3: bigger ore fields',
    changes: [
      'Legion 3: every ore field has 2 more crystals, so each holds about a third more and spreads a little wider.',
    ],
  },
  {
    version: '5.91', date: '1 Dec 2026', title: 'Legion 3: guards, guns and oil',
    changes: [
      'Legion 3: 2 Rocket Bikes and 5 infantry lie in wait in the wood at the tip of the mountain.',
      'The Ashen have 3 more Cannon Turrets (one by the mountain\'s tip, two in the south-west) and 4 SAM Sites around the map. Every one has to go before you win.',
      'The west end of the long southern wood has been cleared, and an Oil Derrick the Ashen hold stands there. A Buggy and 3 Soldiers guard the road just above it. Capture it with an Engineer for $100 every 15 seconds.',
      'Fixed: an Engineer sent to capture or repair a building could stop just short on some sides of it and wait there for ever.',
    ],
  },
  {
    version: '5.90', date: '1 Dec 2026', title: 'Legion 3: ambush',
    changes: [
      'Legion 3: an Ashen ambush waits at the edge of the big wood west of where you set up. At 0:35, 3 Soldiers and 3 Rocket Soldiers come out to attack you, with 2 Buggies 10 seconds behind them, so they all arrive together, at about 0:52. Get a Barracks going before they land.',
      'Beat all 8 and 2 Scout Buggies and a Light Tank drive in from the bottom right as reinforcements.',
    ],
  },
  {
    version: '5.89', date: '1 Dec 2026', title: 'Legion 3: the basics',
    changes: [
      'The campaign now brings in buildings and units a few at a time. In Legion 3 you can build only Power Plants, Refineries, Barracks and a War Factory. The Barracks trains Soldiers, Grenadiers and Engineers, and the War Factory builds Scout Buggies (no extra Extractors: each Refinery still comes with one).',
      'The Ashen in Legion 3 keep to the same basics: Soldiers, Rocket Soldiers, Engineers, Buggies and Rocket Bikes. Their Light Tanks are now Buggies, and Rocket Soldiers lie in wait in the forests by the road instead of Stalkers. They still have their 2 Cannon Turrets at the gap.',
    ],
  },
  {
    version: '5.88', date: '30 Nov 2026', title: 'The computer looks after its base',
    changes: [
      'A computer left with no Extractors and no money now sells buildings to get going again. If it has more than one Refinery it sells one of those first, then whatever is cheapest that covers the rest, keeping its turrets, its last Barracks and its last War Factory till last. It buys an Extractor at its War Factory, or a new Refinery (which brings one) if it has none, and everything else it was building or training waits until the Extractor is out.',
      'Once the Ashen have captured the old ruined Barracks in the jungle, they go straight on to capture the ruined Power Plant and Radar next to it, and repair them too.',
      'The computer now puts its Tech Centre, Nuclear Reactor and Satellite Radar deep in its base, as far as it can from its ways in and from you.',
      'Fixed: losing a Power Plant while a unit was training could make it cost more than its price.',
    ],
  },
  {
    version: '5.87', date: '30 Nov 2026', title: 'Legion 3: Into the Hills',
    changes: [
      'Campaign: Legion 3 "Into the Hills". A new map of its own: an old dirt road winds from the bottom right, round the forests on the left and back across the top to an Ashen base walled in among the hills, with one way in. Your Settler drives in with 5 Soldiers and 5 Grenadiers and $1,500: set up a base, mine the ore along the road and destroy every Ashen unit and building. Their garrison replaces what it loses, and Stalkers hide in the forests by the road.',
      'Legion 1: the Ashen now have 3 SAM Sites, and destroying them is a second objective (so the Skylift can fly in for Legion 2). You win once the Ashen Headquarters is captured and all 3 SAM Sites are down, in either order.',
    ],
  },
  {
    version: '5.86', date: '30 Nov 2026', title: 'Money trickles',
    changes: [
      'Pay as you build: buildings, turrets and units no longer cost their whole price the moment you start them. The price drains from your money as the build or training bar fills, and the bar waits whenever you run out, carrying on as money comes in. You can start anything with any amount of money.',
      'Selling a building gives back half of what has been paid for it so far, plus anything paid toward the unit it was training.',
      'Oil Derricks pay the same $100 every 15 seconds, but it comes in $1 at a time.',
      'Walls and Gates go up at once, so they\'re still paid for in one go.',
      'The computer plays by the same rules, and keeps track of what it still owes so it never starts more than it can pay for.',
    ],
  },
  {
    version: '5.85', date: '30 Nov 2026', title: 'Napalm and the Orbital Barrage even out',
    changes: [
      'Napalm burns a little less on each of its 3 passes: 55 a second to infantry (was 70), 10 to vehicles (was 12), 17 to buildings (was 20). It still wipes out infantry caught in it.',
      'The Orbital Barrage hits a little harder: 12 shells instead of 10, 70 damage each instead of 65. It\'s now better than Napalm against bases, and closer to it against tanks.',
    ],
  },
  {
    version: '5.84', date: '30 Nov 2026', title: 'Stalkers in the jungle, Napalm burns it',
    changes: [
      'The Ashen\'s Stalkers can now only be trained at the old ruined Barracks in the jungle, not at an ordinary Barracks. Send an Engineer to capture it, repair it to half, and its Stalker button appears.',
      'The Ashen computer goes after its own jungle Barracks from about 2:30 to get its Stalkers for the forest posts.',
      'Stalkers move faster in forests: 90 instead of 60 (they already weren\'t slowed by the trees). Out in the open they stay at 60.',
      'The Napalm Strike now makes 3 passes: the plane turns round and comes back twice, each time across the target at another angle, 3 seconds apart, so the fire covers a star instead of one line. Where the passes cross, the fire hits three times.',
      'Napalm sets forests alight: the trees under each pass catch fire and it spreads as forest fires do, burning out to open ground. Nowhere left for Stalkers or hidden infantry to hide.',
    ],
  },
  {
    version: '5.83', date: '29 Nov 2026', title: 'Spreading out, scouts clash, shooting on the run',
    changes: [
      'On Normal and Hard, the computer\'s troops waiting for its next attack no longer stand in one big clump. They spread out in small groups: just inside and just outside every way into its base, at its end of the bridge to the middle island, and (infantry only) in the woods near its base. When an attack goes out they set off from where they stand and meet up on the way.',
      'The computer\'s scout now fights the other side\'s scout when they meet (or a lone Buggy or Rocket Bike, which is how you\'d scout), instead of driving straight past. It gives up if its target gets away, then carries on looking.',
      'Units shoot on the run: when you send units somewhere (a plain move, not an attack) and they pass enemy units in range, they fire at them as they go instead of running straight past, without stopping or turning to chase. The same goes for the computer\'s units. Artillery and Rocket Launchers still have to stop to fire, and buildings are only shot at when you order an attack.',
      'Game reports now also list which buildings each side put up (Save game report, in the pause menu or on the results screen).',
    ],
  },
  {
    version: '5.82', date: '29 Nov 2026', title: 'Legion 2: four attacks',
    changes: [
      'Legion 2: the Soldiers landing at 0:35 and the Buggies landing at 0:42 now count as one attack, as they already marched in together. The Buggies\' boats still put out a few seconds later, and the attack waits for them on the beach. The mission now has 4 attacks to beat instead of 5.',
    ],
  },
  {
    version: '5.81', date: '29 Nov 2026', title: 'Tanks bite harder, the Ashen economy fixed',
    changes: [
      'Light and Heavy Tank shells do a bit more to infantry: a third of their damage instead of a quarter. A Light Tank kills a Soldier in 6 shots instead of 8, a Heavy Tank in 3 instead of 4.',
      'The Ashen computer\'s economy no longer stalls: it used to spend the money it was saving for its third Refinery on Stalkers, and so had one Extractor fewer than the Legion all game. Its Stalkers now wait for its savings, the forest posts are filled once its Refineries are up (or at 6 minutes), and a lost Stalker is only replaced with money to spare. Its Stalkers are also kept for the forest posts rather than sent on attacks.',
    ],
  },
  {
    version: '5.80', date: '29 Nov 2026', title: 'Legion 2 tweaks, tidier banners',
    changes: [
      'Messages no longer pile up on top of each other: a radio message, "Reinforcements have arrived" or "New construction options" that comes up while another is still showing goes just below it.',
      'A mission\'s game report now names the mission (Legion 2 was saved as Legion 1, whose map it shares).',
      'Legion 2: landing craft keep apart, each in its own lane, and the Ashen ones fly red. The first Rocket Bikes come 5 seconds later, and the bikes at 2:00 now come by boat with the Buggies. The last wave brings 2 Light Tanks.',
      'Legion 2: each Ashen landing gathers at the west end of the beach and marches in together, so it all arrives at once. Their tanks swerve to run over your infantry.',
      'Legion 2: the Skylift drops your Soldiers off and leaves by itself; it can\'t be selected.',
      'Legion 2: if the bikes are still about when your Refinery is done, the radio warns you to keep the Extractor back: they go for vehicles, and it can\'t be replaced.',
    ],
  },
  {
    version: '5.79', date: '29 Nov 2026', title: 'Legion 2, and the computer reaches its tech',
    changes: [
      'Campaign: Legion 2 "Holdout". Back on the Legion 1 map, hold the Headquarters you captured against the Ashen counter-attack: Rocket Bikes at once, then wave after wave by boat. Only Power Plants, Barracks (Soldiers) and a Refinery, and the whole map in view.',
      'The computer now builds its Nuclear Reactor and Satellite Radar, and saves up for them instead of spending everything on troops. Hard has them by about 9 and 12 minutes, Normal by about 15 and 18. Before, it almost never got there.',
      'With its Satellite Radar up, the computer calls its Napalm Strike (the Ashen) or Orbital Barrage (the Legion) on your armies. If it finds no good target for a minute, it settles for a smaller group or your turrets.',
      'Normal now builds a Nuclear Reactor late in the game, so you meet its Laser Turrets and strikes too (still no Heavy Tanks on Normal).',
      'The Ashen computer adds a Laser Turret once its Reactor is up. The Legion computer builds a Missile Turret at home, and a second once it has seen a Veil: its motion sensors find them.',
      'The Ashen computer builds its first Veil as soon as it has a Tech Centre.',
      'Rocket Soldiers do less to vehicles, Heavy Tanks included: 1.5x instead of 2x (60 a rocket), so a Light Tank takes 6 rockets instead of 5. Aircraft and buildings take the same as before.',
      'The Ashen computer posts its forest Stalkers only after its first attack or 6 minutes (it kept 2 at home until then), and they come home to defend when its base is attacked. Before, its base could be left empty and fall in the first 6 minutes.',
      'Bulwark: health 500 down to 400, and its machine gun now does the same damage as a Scout Buggy\'s (4 a shot, was 5).',
    ],
  },
  {
    version: '5.78', date: '29 Nov 2026', title: 'Smoother Spectate, smarter computer',
    changes: [
      'Spectator mode no longer lags: every unit was working out its route again every moment. It now runs about five times faster.',
      'The menu sits in the middle of the screen on phones.',
      'Rocket Launcher range cut from 300 to 200. It outranged every turret; now a Missile Turret can hit back.',
      'Legion 1: the Ashen Headquarters must be captured, not destroyed. Destroying it fails the mission, and so does losing both Engineers. Each posted group of Ashen Soldiers has one more man.',
      'The Ashen computer posts Stalkers in the forests on its half, and the Legion computer carries infantry in its Bulwarks and lets them out near the enemy.',
      'Computer units nearly dead (under a third of their health) go to a nearby Medbay, even in the middle of a fight.',
      'Units sent to defend a building fight enemies they meet on the way instead of running past them.',
      'The computer rebuilds a knocked-out wall piece even when money is short, so infantry can\'t slip through the gap.',
      'The computer keeps its gates clear: they need open ground on both sides, and it builds nothing in the lane through them.',
      'Units stuck against an enemy wall or gate knock it down. A unit sent into a building stops beside it.',
      'Vehicles meeting head-on both keep right, and one still jammed backs off to let the other through. Far fewer Extractors get stuck.',
      'Walls no longer flicker in Spectator mode, and spectated game reports say blue and red instead of you and enemy.',
    ],
  },
  {
    version: '5.77', date: '29 Nov 2026', title: 'Main menu, Spectator mode',
    changes: [
      'A new main menu: Campaign, Skirmish and Patch notes. Skirmish has all the old settings (maps, sizes, difficulty, faction, Sandbox); changing the map brings you back to it.',
      'Campaign asks which side you want, The Legion or The Ashen, then lists that side\'s missions.',
      'Spectator mode: the Spectate button on the Skirmish screen starts a game between two computers. You see the whole map, a Speed button runs it at 1x, 2x or 4x, the money shown is both sides\', and the end screen names the winner. Your faction pick plays the blue side and your difficulty applies to both.',
      'When a game ends you get the results with Play again, Save game report and Main menu.',
    ],
  },
  {
    version: '5.76', date: '29 Nov 2026', title: 'Campaign: Legion 1',
    changes: [
      'Campaign mode has started. A Campaign button on the start screen lists the missions; Legion 1, Beachhead, is ready to play. It has its own map with mountains to wind round, you get no HQ, 15 Soldiers and 2 Buggies come ashore by boat and 2 Engineers a minute later, and the goal is to capture the Ashen Headquarters. Missions have a briefing, an objectives list, radio messages and no income.',
      'New: the Skylift, a twin-rotor transport helicopter for 5 infantry. It is not on any build list: missions give you one or fly troops in with it. It lands to load and unload, and if it is shot down everyone aboard dies.',
      '"Reinforcements have arrived" flashes on screen when reinforcement boats land or a mission Skylift drops troops.',
      'Settlers now carry their faction\'s crest instead of a star.',
      'Stalker: a knife for close combat (45 a stab, more in a forest), and it no longer looks faded to you in a forest.',
      'Veil: invisible all the time, except for 2 seconds after it fires or is hit. Its rockets do 60 each (was 70) but it fires every 4 seconds (was 7).',
      'Missile Turret: motion sensors show any enemy Veil within its range to your whole army. It now costs $750 (was $600), does full damage to infantry (was half) and takes 12 s to build (was 10).',
      'Cannon Turret builds in 8 s, like the Machine Gun (was 10).',
      'Snipers standing in a forest have half their range (80 instead of 160).',
      'The Rocket Bike no longer needs a Power Plant. Extractors cost $350 (was $400).',
      'A captured village gives 4 Civilians (it was 2 from each house).',
      'On Easy and Normal the computer only sends Engineers for villages and ruins on its own half of the map. Hard still goes anywhere.',
      'Flame Tanks no longer explode when destroyed. Flamethrowers still can, but the blast does less (45, was 60).',
    ],
  },
  {
    version: '5.75', date: '28 Nov 2026', title: 'Stalker, Veil, friendly fire',
    changes: [
      'The Sniper moves to the Legion.',
      'New for the Ashen: the Stalker ($300, Barracks, needs a Power Plant). Forest infantry: in a forest it stays hidden even when firing, moves at full speed and does 50% more damage.',
      'New for the Ashen: the Veil ($750, War Factory, needs a Tech Centre). An ambush truck under camouflage netting: hidden once it has stood still for 2 seconds, or in a forest. It fires a pair of big anti-tank rockets, then reloads for 7 seconds. Moving in the open, firing, or an enemy close by gives it away.',
      'Friendly fire: your own units caught in a blast take a quarter of the damage. That covers grenades and shells (Grenadier, Artillery, Rocket Launcher, Orbital Barrage), the small blast every rocket now has, and tank shell splash. Your buildings are not hurt.',
      'Fire hurts its own side too: your infantry take a quarter from your own forest fires and Napalm, your vehicles a tenth.',
      'Flamethrowers (35% of the time) and Flame Tanks (60%) can blow up when destroyed, hurting everyone near them (more the closer they are) and setting trees alight.',
    ],
  },
  {
    version: '5.74', date: '27 Nov 2026', title: 'Faster Bulwark, heavier tanks',
    changes: [
      'The Bulwark is faster than a Light Tank now (speed 85, was 62) and costs $700 (was $650).',
      'The Light Tank costs $850 (was $700) and the Heavy Tank $1,100 (was $1,000).',
      'Heavy Tanks crush enemy Buggies and Rocket Bikes they drive over, as well as infantry.',
    ],
  },
  {
    version: '5.73', date: '27 Nov 2026', title: 'Two factions',
    changes: [
      'Two factions. Pick yours on the start screen: The Legion (armour and air, blue and white) or The Ashen (guerrillas and fire, red and black), or Random. The enemy is always the other one.',
      'The Legion alone have the Heavy Tank, the Attack Helicopter and Helipad, Grenadiers, the Rocket Launcher, Machine Gun and Missile Turrets, the new Bulwark and the Orbital Barrage.',
      'The Ashen alone have the Flamethrower, the Flame Tank, Snipers, the new Rocket Bike, Cannon and Laser Turrets, SAM Sites and the Napalm Strike.',
      'Both have every other building (including the Nuclear Reactor and Satellite Radar) and the Soldier, Rocket Soldier, Engineer, Buggy, Light Tank, Artillery, Extractor and Settler.',
      'Each faction has its own crest (on the start screen, its HQ, its banners and the results screen), its own Barracks and War Factory, and its own Light Tank and Buggy.',
      'New for the Ashen: the Rocket Bike ($400, War Factory, needs a Power Plant). A fast dirt bike with a light rocket pod on each side, firing both at once; strong against vehicles, and it can ride through forests.',
      'New for the Legion: the Bulwark ($650, War Factory, needs a Power Plant). An armoured carrier for 5 infantry with a light machine gun, and it crushes infantry. Select infantry and tap it to load them; Unload lets them out. If it is destroyed they jump out, hurt.',
      'New for the Legion: the Orbital Barrage, from the Satellite Radar every 5 minutes. Tap a spot you can see: after a lock-on, 10 shells fall inside a circle, hardest on buildings and vehicles.',
      'Napalm does a little more to buildings (20 a second, was 15).',
      'Helicopters land sooner when they have nothing to do (half a second, was 3).',
      'The computer only builds walls where they really close its base off (no more walls and gates in the middle of its base), keeps its buildings inside them, and leaves room between its buildings for units to get through.',
      'War Factory buttons: the Heavy Tank now comes after the Rocket Launcher.',
    ],
  },
  {
    version: '5.72', date: '27 Nov 2026', title: 'Sandbox, faster missiles',
    changes: [
      'New: Sandbox. Switch it on at the start screen for unlimited money and the whole map in view (no fog, and the minimap from the start). The enemy plays as usual at the difficulty you pick.',
      'The Rocket Launcher now fires 2 fast missiles every 2 seconds (it was 6 slow rockets every 8 seconds). They reach the target in about half a second and land closer together; each does a little less damage, so its damage overall is about the same. It has a new look: two launch rails, each carrying a big missile.',
      'The computer\'s scouting Buggy no longer drives into the bases on its loop round the map.',
    ],
  },
  {
    version: '5.71', date: '27 Nov 2026', title: 'Reinforcements and radar maps',
    changes: [
      'Reinforcements: once your first Headquarters is up, a landing craft brings 5 Soldiers, and a second one a Scout Buggy a few seconds later. They come up the beach and gather just south of your HQ. Send the Buggy out to find ore: your free Extractor heads for ore as soon as anyone has seen it.',
      'The computer gets the same 6 units at its base. An HQ from a later Settler brings no reinforcements.',
      'The minimap needs a Radar: there is no minimap or Map button until you have a finished Radar (a Satellite Radar, or a captured Radar repaired to half, counts too). Lose it and the minimap goes again.',
    ],
  },
  {
    version: '5.70', date: '26 Nov 2026', title: 'One building at a time',
    changes: [
      'Only one building can go up at a time: you can\'t start a new building until the one under construction is finished. While one is going up, the HQ\'s build buttons grey out and show how far along it is.',
      'Each extra Headquarters (from a Settler) lets one more building go up at the same time.',
      'Walls, Gates and the turrets your Engineers build aren\'t affected.',
      'The computer follows the same rule.',
    ],
  },
  {
    version: '5.69', date: '25 Nov 2026', title: 'Flame units, rockets and forest fires',
    changes: [
      'New: the Flamethrower ($250, Barracks, needs a Power Plant). A short jet of fire that burns down infantry and buildings fast, but struggles against tanks.',
      'New at the War Factory, once you have a Tech Centre: the Flame Tank ($800), a wedge-nosed tank with a big fuel tank and twin flame projectors, deadly to infantry and buildings but weak against other tanks; and the Rocket Launcher ($900), which fires a salvo of 6 rockets over an area from long range, then takes 8 seconds to reload.',
      'Forests can burn. Flame units set trees alight when they fire into them, or select them and tap trees to burn them on purpose. Fire spreads to nearby trees, hurts enemies caught in it (never your own side), then burns out to open ground for good: vehicles can drive across and infantry can no longer hide there.',
      'You and the computer now start with $1,500 (was $1,000).',
      'Refineries cost $500 (were $400) and Extractors $400 (were $300); you need a Refinery standing to buy an Extractor.',
      'Light Tanks, Gates and the Medbay now need a Power Plant.',
      'On Normal and Hard the computer builds a Tech Centre and uses Flamethrowers, Flame Tanks and Rocket Launchers too.',
    ],
  },
  {
    version: '5.68', date: '25 Nov 2026', title: 'Engineers keep building',
    changes: [
      'Engineers are no longer used up when they build a turret: the Engineer steps aside once the turret starts going up, and can go on to build another. Engineers now cost $200 (were $150). Turret prices are unchanged. Capturing a building still uses the Engineer up.',
      'The computer\'s Engineers keep building too.',
    ],
  },
  {
    version: '5.67', date: '25 Nov 2026', title: 'Nuclear Reactor, Satellite Radar and Napalm',
    changes: [
      'New: the Nuclear Reactor ($1,000, needs a Tech Centre). It gives as much power as 3 Power Plants and unlocks the Heavy Tank and the Laser Turret, which no longer come from the Tech Centre.',
      'New: the Satellite Radar ($1,500, needs a Nuclear Reactor). While it stands you see everything on ground you have explored; black, unexplored ground stays hidden, and so do infantry in forests.',
      'New: the Napalm Strike, from the Satellite Radar, once every 5 minutes. Press Napalm Strike, tap ground you can see, then tap again: a plane flies in and lays a strip of fire that burns for 6 seconds. It kills infantry, hurts vehicles a little and buildings a bit, and never your own side.',
      'Settlers are now $3,000 and need both a Nuclear Reactor and a Satellite Radar (still bought at the War Factory).',
      'The Missile Turret now needs a Radar and a War Factory (it needed a Helipad), and SAM Sites need a Radar (they needed a Power Plant).',
      'The HQ\'s buttons are in a new order: Power Plant, Refinery, Barracks, Radar, Medbay, War Factory, Tech Centre, Helipad, Nuclear Reactor, Satellite Radar, Wall, Gate, SAM Site.',
      '"New construction options" flashes on screen whenever something new becomes available to build or train.',
      'On Hard the computer builds a Nuclear Reactor and a Satellite Radar too, and drops Napalm on your units when they bunch up.',
    ],
  },
  {
    version: '5.66', date: '24 Nov 2026', title: 'The computer plays smarter',
    changes: [
      'On Normal and Hard the computer has new tricks. Its tanks go out of their way to run over your infantry when they come close, and its infantry jump out of the way of your tanks and Extractors.',
      'Its attack waves know when they\'re beaten: a wave that set off with 7 or more and is down to its last couple of infantry runs home instead of fighting to the end. A tank runs when it\'s the last one left of a big group.',
      'Every 3 minutes a Buggy drives a scouting loop round the map. Every 7 minutes a Sniper sneaks up to the edge of your base to pick off your units, running off when you go after it and coming back when you leave. Every 4 minutes two infantry go hunting for one of your Extractors.',
      'Easy plays as before.',
    ],
  },
  {
    version: '5.65', date: '24 Nov 2026', title: 'New Settlers, smarter helicopters',
    changes: [
      'New Settlers: the War Factory can build a Settler ($2,000, 40 s), the most expensive thing in the game. Drive it anywhere there\'s room and Deploy it into a second Headquarters with its own build area, for a forward base by far-off ore. Every extra Headquarters makes building and training 25% faster, on top of Power Plants (up to triple speed). You only lose once every Headquarters and Settler is gone. Late in a game the computer may buy one to reach fresh ore.',
      'Helicopters never hover with nothing to do: sent somewhere quiet, one waits 3 seconds, then flies home and lands. With no Helipad to go to it lands where it is, takes off again only to fight, and flies to a Helipad once one is free.',
      'The computer\'s helicopters go for the closest of your buildings they know about (they used to hunt your Extractors and Artillery first), and defend: when your units are on its half of the map, its helicopters go after them first.',
      'The computer gives up on helicopters that aren\'t working: after 3 are shot down having done less damage than they cost, it tries one bigger wave, sent together. If that fails too, it stops raiding and keeps just a helicopter or two for defence.',
      'The Laser Turret only starts charging (and its legs spinning) once it spots an enemy, a little before one comes into range, so its first shot comes about 4.5 s after it sees one. The Missile Turret\'s lights turn red while an enemy is in sight.',
      'Rocket Soldiers do normal damage to helicopters (it was 1.5x): 8 hits bring one down (was 5).',
    ],
  },
  {
    version: '5.64', date: '22 Nov 2026', title: 'Turrets',
    changes: [
      'Guard Towers and the old dig-in Turret are gone. Instead, an Engineer can build four kinds of turret: select him and pick one, then tap where it goes (and again, or Send Engineer). He walks there and is used up building it; it goes up over a few seconds.',
      'Machine Gun Turret ($300, needs a Barracks): fast fire, shreds infantry, weak against vehicles, can\'t hit aircraft. Cannon Turret ($500, needs a War Factory): heavy shells, strong against vehicles, weak against infantry, can\'t hit aircraft.',
      'Missile Turret ($600, needs a Helipad): a tower with the longest range, firing salvos of two homing missiles at anything, aircraft hardest. Laser Turret ($1,000, needs a Tech Centre): one huge beam that hits anything, but it takes about 4.5 s to charge (watch its legs spin faster).',
      'Turrets can go anywhere you can see, even far from your base, but never within 300 of an enemy building you know about (the red rings when you place one). They don\'t need anyone inside, can be sold, and can\'t be captured.',
      'Engineers cost $150 (was $100), so a turret costs its price plus $150: Machine Gun $450, Cannon $650, Missile $750, Laser $1,150 in all.',
      'SAM Sites now wait underground and pop up when an enemy aircraft comes in range, then sink back when the sky is clear. Their range is 240 (was 220).',
      'Snipers now need a Power Plant (they needed a Guard Tower). The computer builds turrets with its Engineers too: at its entrances first, then at the pinch by the river or its Oil Derricks, choosing the kind from what it has seen of your army.',
    ],
  },
  {
    version: '5.63', date: '21 Nov 2026', title: 'Tanks are weaker against infantry',
    changes: [
      'Tank shells now do a quarter of their damage to infantry (was half), more like the classic games: a Heavy Tank needs 4 shots to kill a Soldier (was 2), a Light Tank 8 (was 4). Use Rocket Soldiers, Grenadiers, Buggies or your own infantry to clear infantry. Tanks still run over infantry they drive into.',
    ],
  },
  {
    version: '5.62', date: '21 Nov 2026', title: 'Faster units, stronger SAM Sites',
    changes: [
      'Every unit moves 25% faster, so the game plays quicker: Soldier 65 (was 52), Scout Buggy 119 (95), Light Tank 75 (60), Heavy Tank 50 (40), Artillery 40 (32), Attack Helicopter 112 (90), Extractor 42 (34), and the same for everyone else. Rocket Soldiers and Snipers swapped speeds: Rocket Soldiers 58, Snipers 56. Faster Extractors make more trips, so money comes in a little quicker too.',
      'SAM Sites hit twice as hard: 100 damage a missile (was 50), so 3 hits bring down a helicopter in about 4.5 s (it took 6 hits, about 9 s). Same for the computer\'s SAM Sites.',
    ],
  },
  {
    version: '5.61', date: '21 Nov 2026', title: 'Normal gets tanks a little later, Hard earns less',
    changes: [
      'On Normal the computer now waits until 2:30 before it starts its War Factory (it used to have one up by about 1:15), so its first tanks and extra Extractors come a little later. Easy is unchanged.',
      'Hard now gets the same share of each load as you (it got 112%) and runs at most 7 Extractors (was 8). The computer no longer gets a free Extractor with a new Refinery once it\'s at its limit (expanding used to take it past).',
      'The first attack wave comes later: not before 4:00 on Normal (was 3:00) and 3:00 on Hard (it could leave as soon as it had 12 troops, about 2:30).',
      'The opening landing: your Settler now drives smoothly off the boat\'s deck and down the ramp, instead of jumping forward as the ramp drops.',
      'Hard attacks more often: its waves leave with 10 troops (was 12) and grow by 2 each time (was 3), so it spends less time gathering at home.',
      'Normal\'s biggest wave is 16 (was 22).',
      'Hard always puts its War Factory before its second and third Barracks.',
      'Normal and Hard build their Medbay only once their War Factory is up (it used to come first on Hard).',
      'Normal no longer gets stuck without a War Factory when an attack is due: it saves for it before more troops, and doesn\'t put its Radar in front of it.',
    ],
  },
  {
    version: '5.60', date: '21 Nov 2026', title: 'Random maps',
    changes: [
      'New Random map option on the start screen, in Small, Large or Huge size. The gold island always sits in the middle; everything else is rolled: the river\'s bends and the bridges (sometimes two), the jungle with its ruined base, ridges, plateaus, woods and ponds.',
      'The river comes in four styles: a narrow stream, the usual river, a wide river, or a broad lake round the gold island with long bridges.',
      'Your base moves around the south of your half (near the sea, so the boat can still land you). Its size and wall are random: anything from a cramped base to a roomy one, walled by an L from the west edge or a U round the base, running into the sea, with 2 or 3 entrances in different places each time.',
      'Ore is more random: how many fields, how many crystals, how rich and how spread out, a home field somewhere inside your base, and now and then a small extra patch. Villages with Oil Derricks are random as well: one or two anywhere on your half, with 2 to 4 houses each.',
      'Every map is checked before you play it (your HQ fits, and you can reach the enemy, the island, every ore field, the village and the ruins) and rolled again if it fails. Both halves are mirror images, so it\'s always fair.',
      'Each random map has a number: tap it to type one in and play that map again or share it, or tap New map for a fresh one.',
    ],
  },
  {
    version: '5.59', date: '21 Nov 2026', title: 'Unpacking',
    changes: [
      'The Settler is now a big mobile-HQ truck (about 1.5x the size), carrying the folded Headquarters on its back: panel seams, the star emblem and a folded radar dish.',
      'Deploying is animated (about 3 seconds): the truck swings round and rolls forward, its folded module splits and the halves slide out and fade into the Headquarters\' walls, the cab rolls into the doorway and fades away, and the building settles in a puff of dust. The HQ works straight away.',
      'The landing boat is bigger to carry it, and runs its bow up onto the sand.',
      'Units can now walk onto the beach. The sea and the river\'s mouth are still off limits, nothing can be built on the sand, and only the open water stays always in view.',
    ],
  },
  {
    version: '5.58', date: '21 Nov 2026', title: 'Landing',
    changes: [
      'The game now opens with your Settler arriving by sea: a landing craft sails in, drops its ramp on the beach, your Settler drives ashore and heads for its start spot, and the boat backs out and leaves.',
      'The sea is always in view, so you can watch it come in. The computer starts far from the sea, so its Settler starts in place, but it waits about as long as your landing takes before it deploys.',
    ],
  },
  {
    version: '5.57', date: '21 Nov 2026', title: 'To the sea',
    changes: [
      'Every map now ends in a sea along its south edge: a sandy beach, surf and deep water, with the river running out into it.',
      'The sea was added below the old map, so nothing on the land has moved. Ground units can\'t go onto the beach or into the water.',
    ],
  },
  {
    version: '5.56', date: '21 Nov 2026', title: 'Artillery tweak',
    changes: [
      'Artillery now costs $500 (was $450) and moves a little faster: speed 32, up from 28 (about 14% quicker).',
    ],
  },
  {
    version: '5.55.1', date: '21 Nov 2026', title: 'Backing in',
    changes: [
      'Extractors now turn round at the Refinery door and back in, tipper first, like a dump truck. When the load is in they drive straight out forwards.',
    ],
  },
  {
    version: '5.55', date: '21 Nov 2026', title: 'Extractors from the War Factory',
    changes: [
      'Extra Extractors ($300) are now bought at the War Factory instead of the Refinery. Each new Refinery still comes with one free Extractor.',
      'The computer builds its War Factory early on Normal and Hard so it can buy them. On Easy, where it never builds one, it puts up a second Refinery for its free Extractor.',
    ],
  },
  {
    version: '5.54', date: '21 Nov 2026', title: 'New Extractor',
    changes: [
      'The Extractor is now a big mining dump truck: six fat tyres, a ribbed tipper body where you can see the gold ore heap up as it loads, a rounded cab in your colour, and a spinning drill on the front while it mines.',
      'An amber light on its roof flashes while it drives, mines or unloads.',
    ],
  },
  {
    version: '5.53.1', date: '21 Nov 2026', title: 'Quieter Refineries',
    changes: [
      'No more "+$" popping up over the Refinery while an Extractor unloads. Your money still ticks up as it pays out, and its load bar empties.',
    ],
  },
  {
    version: '5.53', date: '21 Nov 2026', title: 'Hidden tech',
    changes: [
      'Buildings and units you can\'t make yet no longer show up at all. Their buttons appear only once you have the buildings they need, so finding new ones is part of the game. (They used to show what they needed.)',
      'Lose the building that unlocked them and they disappear again until you rebuild it.',
    ],
  },
  {
    version: '5.52', date: '21 Nov 2026', title: 'Bigger loads, new prices',
    changes: [
      'An Extractor now carries $500 a load (was $150) and mines $50 a second (was $30), so it fills up in 10 seconds.',
      'Unloading takes 10 seconds in the Refinery (was 1.5), and the money trickles in as it goes, about $50 a second, instead of all at once. Its load bar empties as it pays out. Called away early, it keeps the rest on board.',
      'Ore fields hold 3.3 times as much, so they last about as many trips as before.',
      'New prices: Sniper $250 (was $200), Scout Buggy $400 (was $250), Light Tank $700 (was $400), Heavy Tank $1,000 (was $700), Extractor $300 (was $150).',
    ],
  },
  {
    version: '5.51', date: '21 Nov 2026', title: 'Battle damage',
    changes: [
      'Buildings and vehicles now show how badly they are hurt. Below two thirds of their health they get scorch marks, cracks or dents and a thin wisp of smoke; below a third they burn, with flickering fires, thick black smoke and sparks.',
      'It goes away again as they are repaired or healed. Walls and Gates only crack and scorch. Infantry don\'t show it.',
    ],
  },
  {
    version: '5.50', date: '20 Nov 2026', title: 'Rockets bite Heavy Tanks',
    changes: [
      'Rocket Soldiers now do double damage to Heavy Tanks, the same as to other vehicles (80 a rocket, was 60): 13 rockets destroy one instead of 17.',
      'The computer\'s Rocket Soldiers gang up on your Heavy Tanks: every one of them within reach of a Heavy Tank it can see goes for the nearest one, instead of spreading their fire over everything else.',
    ],
  },
  {
    version: '5.49.6', date: '20 Nov 2026', title: 'Fixes: gates and enemy Helipads',
    changes: [
      'Fixed: units told to attack a building headed for its middle. For a gate that is inside the wall, so they could drive all the way round through another entrance to reach it from the inside. They now go for the near side and shoot it from there.',
      'Fixed: on Hard, an empty Helipad made the computer\'s Barracks save up for a helicopter that it often never afforded, so its army stayed small and it stopped attacking. It now saves for a helicopter only once it has a full wave\'s worth of troops, and it doesn\'t build a second Helipad while one stands empty.',
    ],
  },
  {
    version: '5.49.5', date: '20 Nov 2026', title: 'Turrets know whose side',
    changes: [
      'Fixed: a Turret or Guard Tower that was shooting at an enemy building kept shooting it after it changed hands, so your Turret could go on firing at an Oil Derrick you had just captured. Turrets and Guard Towers (and SAM Sites) now let go of a target as soon as it is no longer an enemy, and the same goes for a Turret the other side has taken over.',
    ],
  },
  {
    version: '5.49.4', date: '20 Nov 2026', title: 'Helicopters and the fog',
    changes: [
      'Helicopters no longer fly into land you have never seen (black fog) on a move order: they stop at its edge and hover there. Only an attack takes a helicopter into the unknown, following its target and uncovering land on the way. Flying home is always allowed. Land you have seen before (grey fog) is no problem.',
      'The computer\'s helicopters follow the same rule.',
    ],
  },
  {
    version: '5.49.3', date: '20 Nov 2026', title: 'Hard flies helicopters',
    changes: [
      'Hard no longer needs spare money for its helicopters (Normal still needs $300 to spare). While one of its Helipads stands empty, its Barracks hold off so it can afford the helicopter, even while it gathers a wave, but its War Factories keep building tanks.',
      'In 450 test games across every map and level, Hard flew helicopters in about 1 game in 5 and the computer won 52% (Classic), 46% (Large) and 60% (Huge) on Hard.',
    ],
  },
  {
    version: '5.49.2', date: '19 Nov 2026', title: 'Stronger helicopters',
    changes: [
      'Attack Helicopters now carry 8 missiles of 45 damage (were 6 of 35): 67 against vehicles, so one load kills a Light Tank or a Power Plant. Price, health and reload time are unchanged, and SAM Sites are as they were.',
      'The computer now buys its Helipad and helicopters only with spare money ($300 over the price), so its tanks no longer wait for them. SAM Sites keep their priority.',
      'In 50 test games on the Large map, against a test player that flies helicopters too, the computer wins about 20% on Normal and 56% on Hard.',
    ],
  },
  {
    version: '5.49.1', date: '19 Nov 2026', title: 'SAM Sites where you fly',
    changes: [
      'The computer now keeps a heat map of where it sees your aircraft flying, and builds its SAM Sites under the busiest spots it can cover from its base, skipping spots one of its SAM Sites already covers. Before any heat builds up, it still puts them beside its Refineries.',
      'Once it needs a SAM Site it saves up for one before more troops and tanks, so it answers your helicopters sooner (on Hard usually within one to one and a half minutes).',
    ],
  },
  {
    version: '5.49', date: '19 Nov 2026', title: 'Enemy helicopters',
    changes: [
      'Normal and Hard: the computer now builds Helipads and Attack Helicopters: 1 on Normal, 2 on Hard. It puts its Helipad down once it has a War Factory and has sent two waves (or after about 8 minutes), and saves up for each helicopter before buying more tanks.',
      'Its helicopters raid your Extractors and Artillery when it can see them, otherwise a Refinery it knows about (or another building of yours, never the HQ). They keep clear of SAM Sites they have spotted, fly home to reload when out of missiles, and head home early when badly hurt.',
      'Once it has seen one of your helicopters, it builds SAM Sites (1 on Normal, 2 on Hard) beside its Refineries, and counts your aircraft when deciding how many Rocket Soldiers to train.',
      'Defend with Rocket Soldiers and SAM Sites: nothing else can hit aircraft.',
    ],
  },
  {
    version: '5.48.1', date: '19 Nov 2026', title: 'Steadier enemy build-up',
    changes: [
      'Fixed: since v5.48 the computer waits to gather a full first wave, and on Normal that held up its War Factory, Radar, Medbay, walls and second Refinery, so it often never built a tank. On Normal and Hard its building plan now moves on with time too: after 5 minutes it builds as if it had sent its first wave, and after 8 as if it had sent its second.',
      'In 50 test games on the Large map the computer now wins about 24% on Normal and 60% on Hard (8% and 40% before this fix).',
    ],
  },
  {
    version: '5.48', date: '19 Nov 2026', title: 'Bigger enemy armies',
    changes: [
      'Normal and Hard: the computer keeps a bigger army and attacks with bigger waves. When a wave is due it waits until it has a proper one (at least 8 on Normal, 12 on Hard), but never more than a minute longer before it goes. Each wave is 3 bigger than the last, up to 22 on Normal (was 16) and 36 on Hard (was 30). Normal\'s army cap goes up to 36 (was 26).',
      'It puts more of its money into troops: fewer Engineers at once (2 on Normal, 3 on Hard), Engineer raids every 10 minutes on Normal and 8 on Hard (were 8 and 6), fewer Turrets (at most 2 in a game), and once its economy is going it replaces a lost Extractor at most once every 30 seconds.',
      'Hard builds a third Barracks and, after its third wave, a second War Factory.',
      'Stronger economy: Normal now earns full income and builds at full speed (was 94% and 8% slower). Hard earns 12% more from each load and builds and trains 10% faster.',
      'Hard answers your vehicles better: it remembers every vehicle of yours it has seen, trains up to 12 Rocket Soldiers to match (a Heavy Tank counts as 2.5, a Light Tank 1.5, a Buggy or Artillery 1), and a third more tanks once it has seen 3 or more of yours.',
    ],
  },
  {
    version: '5.47.1', date: '19 Nov 2026', title: 'Who killed whom',
    changes: [
      'The game report now lists, for each side, what each unit type killed: for example your Heavy Tanks killed 12 Rocket Soldiers, 8 Soldiers and 2 Refineries. Buildings count too, and a Turret\'s gunner counts as a kill of his own.',
    ],
  },
  {
    version: '5.47', date: '19 Nov 2026', title: 'Helicopters',
    changes: [
      'New: Helipad ($500, needs a War Factory). It builds one Attack Helicopter ($800) and is its home: the helicopter starts docked on it, and each pad looks after one helicopter at a time.',
      'Attack Helicopter: 300 health, speed 90, range 140. It flies straight over rivers, rocks, cliffs, forests and walls, and high ground makes no difference to it. It carries 6 missiles (35 damage each: 1.5x against vehicles, half against infantry).',
      'Tap an enemy to attack it, or tap the ground to hover there and shoot whatever comes in range. When its target is gone or its missiles run out it flies home, lands, reloads (about 10 seconds) and patches up a little. Tap its Helipad, or Return, to send it home yourself.',
      'If its Helipad is destroyed it keeps flying with the missiles it has left, and lands on the next free Helipad you build.',
      'Only Rocket Soldiers (1.5x damage: 5 rockets bring one down) and the new SAM Site can hit aircraft. Soldiers, tanks, Grenadiers, Artillery, Guard Towers and Turrets can\'t.',
      'New: SAM Site ($600, needs a Power Plant). Range 220, 50 damage every 1.5 seconds, shoots only at aircraft. Like Guard Towers, it can be built further out than other buildings.',
      'The computer doesn\'t build helicopters or SAM Sites yet: that comes next. Its Rocket Soldiers will shoot at yours.',
    ],
  },
  {
    version: '5.46.3', date: '19 Nov 2026', title: 'Who killed what',
    changes: [
      'The game report now records, for each unit type on both sides, how many kills it made, the value of what it killed, and the value of all the damage it did (the share of a target\'s health it took off, times the target\'s price). Units and buildings with no price, like Civilians and the Headquarters, count as $0.',
      'So a saved report can now show which units really gave the best value for money.',
    ],
  },
  {
    version: '5.46.2', date: '19 Nov 2026', title: 'No selling from the menu',
    changes: [
      'Fixed: the Sell button showed through the pause menu and could still sell a building while the game was paused. Menus now sit on top of everything, Sell is hidden while paused or after the game ends, and it can\'t sell at those times.',
    ],
  },
  {
    version: '5.46.1', date: '19 Nov 2026', title: 'Game reports',
    changes: [
      'New: Save game report, in the pause menu and on the results screen. It saves a small file with your game\'s numbers for both sides: money earned and spent, units and buildings made and lost by type, captures, Derricks, ruins, Turrets, the computer\'s attack waves, and a snapshot every 30 seconds.',
      'On a phone it opens the share sheet, so you can save the file or send it straight on; on a computer it downloads.',
    ],
  },
  {
    version: '5.46', date: '18 Nov 2026', title: 'Cheaper Engineers, steadier enemy',
    changes: [
      'Engineers now cost $100 (was $125). Turrets still cost $125 to build.',
      'The computer is less wasteful with Engineers: it keeps at most 2 / 3 / 4 at once (Easy / Normal / Hard), waits longer between capture attempts, leaves a target alone for 3 minutes after losing an Engineer to it, and sends one repairer to a broken ruin instead of two.',
      'It builds fewer Turrets: 1 / 1 / 2 at a time and 2 / 3 / 4 in a whole game, and waits 3 minutes before replacing one it lost. It digs them in at an entrance, at the pinch between its river lookout and road plateau, or by one of its Oil Derricks, each about equally likely.',
      'The computer only fights over the ruined base on its own half and leaves yours alone. After losing an Oil Derrick it waits a minute before going back for it.',
      'Fixed: tanks and other units gave up attacking a building they couldn\'t drive right up to (for example one boxed in by other buildings). They now shoot it from the nearest spot they can reach in range. This caused some never-ending games on Classic.',
      'Fixed: the computer\'s Extractors could get stuck exploring a tight pocket of rock at the edge of the map.',
    ],
  },
  {
    version: '5.45.3', date: '18 Nov 2026', title: 'Sell moves out of the way',
    changes: [
      'The Sell button has moved out of the bottom bar to its own spot on the right-hand side of the screen, well away from the build buttons, so carrying on clicking after you place a building can\'t land on it.',
    ],
  },
  {
    version: '5.45.2', date: '18 Nov 2026', title: 'No accidental sales',
    changes: [
      'Fixed: clicking on after placing a building could land on Sell and sell it by accident. Sell now ignores clicks for a second after it appears, and the "tap again" confirmation has to come at least half a second after the first tap, so a double-click never sells.',
    ],
  },
  {
    version: '5.45.1', date: '18 Nov 2026', title: 'Man the guns',
    changes: [
      'Turrets now need a crew. An Engineer builds an empty Turret (he\'s used up), and it does nothing until someone climbs in: select any infantry and tap the Turret to man it.',
      'Unload lets the gunner back out. If a manned Turret is destroyed, the gunner goes down with it.',
      'Anyone can man an empty Turret, the enemy too: leave one empty and enemy infantry can climb in and turn it on you.',
      'The computer sends its own infantry to crew the Turrets it builds.',
    ],
  },
  {
    version: '5.45', date: '18 Nov 2026', title: 'Dig in',
    changes: [
      'New: Engineers can dig in. Select one and tap "Dig in: Turret" and he builds a Turret where he stands (25, 3 seconds). He mans it from then on: he leaves your army, and if the Turret is destroyed, he goes with it.',
      'Turret: a machine gun behind sandbags. 300 health, range 140 (more on high ground), 10 damage a second, half damage to tanks like rifles. Needs open grass clear of buildings and ore. It can\'t be sold or captured, and you can\'t build around it.',
      'Engineers now cost $125 (was $75).',
      'The computer digs in Turrets too: just inside its entrances, then by its Oil Derricks. Up to 1 / 2 / 3 on Easy / Normal / Hard, from 5 minutes in.',
      'Fixed: a captured ruined base let you build out past the jungle. Its build area now only covers its own clearing.',
    ],
  },
  {
    version: '5.44', date: '18 Nov 2026', title: 'Taken by nature',
    changes: [
      'New: old ruined bases. Each side has one, hidden in a clearing deep in a big jungle in the north-west (the computer\'s is the mirror). On Large and Huge it is a ruined Barracks, Power Plant and Radar; on Classic a Barracks and a Radar.',
      'The ruins are neutral and battered. Send an Engineer to capture each building, then repair it: it only starts working once it is back to half health. Ruins are slow to fix, so bring a few Engineers.',
      'Once working, a ruin is a normal building: the Barracks trains troops near the front, the Power Plant speeds you up, the Radar sees far, and they count for the tech tree. Only infantry can get in through the trees, and you can\'t build anything else there.',
      'A ruin knocked down to nothing isn\'t destroyed: it falls back into a neutral ruin, ready to be taken again. Ruins can\'t be sold.',
      'The computer goes after the ruins too, from 9 / 7 / 6 minutes on Easy / Normal / Hard, and sends Engineers to repair them.',
      'Large and Huge: the big jungles are much bigger, reaching toward the map edge and filling the north-west, with wide gaps at both ends so tanks can get round. A few rock lines in and beside the jungles, and a small wood by the island bridge on Huge, are gone.',
      'Classic: rebuilt like the bigger maps. Each base is smaller with two ways in, the cliff above it running to the map edge. New: a village with an Oil Derrick and two houses by your river bridge, a river lookout beside the island bridge with a road plateau making a pinch, and a small plateau by the river bridge.',
    ],
  },
  {
    version: '5.43.1', date: '18 Nov 2026', title: 'Only when provoked',
    changes: [
      'The computer\'s Extractors only go after infantry that are attacking them. If the shooter stops (walks away or picks another target), the Extractor gives up at once and goes back to work.',
    ],
  },
  {
    version: '5.43', date: '18 Nov 2026', title: 'Watch your feet',
    changes: [
      'The computer\'s Extractors fight back: shot by infantry they can reach, they drive straight at the shooter to run them over, then go back to work.',
      'They give up when the shooter dies, hides in a forest, slips out of sight, or after 8 seconds of chasing, and never stray far from where they were. Yours still only crush infantry that get in their way.',
    ],
  },
  {
    version: '5.42.2', date: '18 Nov 2026', title: 'After you',
    changes: [
      'Extractors take turns at your gates: one leaving the base goes first, and one coming back waits just outside until it is through, then drives in.',
      'A waiting Extractor gives up after 8 seconds and goes anyway, so two can never lock each other out. The computer\'s Extractors follow the same rule.',
    ],
  },
  {
    version: '5.42.1', date: '18 Nov 2026', title: 'Clear the gate',
    changes: [
      'Fixed Extractors getting stuck at your gate and not getting back into the base. They drove through the gate\'s outer edge, too close to the wall, and two meeting head-on never made way for each other.',
      'Vehicles now drive through the middle of a gate, and units passing each other in a gateway can swerve round each other again.',
    ],
  },
  {
    version: '5.42', date: '18 Nov 2026', title: 'A sharper Normal',
    changes: [
      'Normal is a little tougher. The computer earns more from each ore load (94% instead of 85%), runs up to 6 Extractors (was 4) and builds 8% slower than Hard instead of 18%.',
      'On Normal the computer keeps training until it has 26 units (was 20), and its attack waves can be up to 16 strong (was 14).',
      'Easy and Hard are unchanged. Normal still has one Barracks, no Heavy Tanks and gives you about 3 minutes before its first attack.',
    ],
  },
  {
    version: '5.41.1', date: '18 Nov 2026', title: 'Seamless walls',
    changes: ['Wall sections no longer show a thin seam where they join.'],
  },
  {
    version: '5.41', date: '18 Nov 2026', title: 'A tougher opponent',
    changes: [
      'Gates are wider: 3 tiles long instead of 2, so two units fit through side by side and Extractors stop jamming in the doorway.',
      'Scout Buggy damage 5 to 4 (16 damage a second instead of 20). It was the best value unit in the game by a distance.',
      'The computer sends Engineer raids half as often (every 8 minutes on Normal, 6 on Hard) and spends the money on troops instead.',
      'The computer now keeps a guard right by its Headquarters (2 on Normal, 3 on Hard) as well as at its entrances, and if its HQ is attacked, attack waves nearby turn back to defend it.',
      'The computer\'s wounded troops, left idle after a fight, now go to its Medbay to heal. (Yours only go when you send them.)',
      'The computer sends its Snipers up to the plateaus first and keeps them off attack waves.',
    ],
  },
  {
    version: '5.40', date: '18 Nov 2026', title: 'Medbay',
    changes: [
      'New building: the Medbay ($400, needs a Barracks). A round pad your units walk onto to heal: up to 5 infantry at once (8 HP a second each) or 1 vehicle on its own (15 HP a second). First come, first served.',
      'Select units and tap your Medbay to send them onto it. Anyone who doesn\'t fit waits beside it.',
      'It glows green, pulsing on and off, while it is healing someone.',
      'The computer builds one too on Normal and Hard and sends its wounded troops to it.',
    ],
  },
  {
    version: '5.39', date: '18 Nov 2026', title: 'Headquarters of operations',
    changes: [
      'The Headquarters is now the biggest building in the game (140 across, was 92) and has a whole new look: a command centre with angled corners and a two-tier command tower.',
      'It comes alive: a helicopter takes off from its helipad every so often, circles the base and lands again; the radar sweeps with a green scan; the helipad lights chase round; steam rises from a vent; floodlights sweep the entrance; windows flicker and the satellite dish turns.',
    ],
  },
  {
    version: '5.38.1', date: '18 Nov 2026', title: 'No HQ raids',
    changes: ['The computer\'s Engineer raids no longer set out to steal your Headquarters. Any Engineer can still capture an HQ, which wins the game.'],
  },
  {
    version: '5.38', date: '18 Nov 2026', title: 'Steal the Headquarters',
    changes: [
      'Engineers can capture a Headquarters again. Take the enemy HQ with an Engineer and you win, the same as destroying it. Lose yours to an enemy Engineer and you lose.',
      'The computer\'s Engineer raids (Normal and Hard) may now go for your HQ too, so keep a guard near it.',
      'The results screen says whether the Headquarters was destroyed or captured.',
    ],
  },
  {
    version: '5.37.2', date: '18 Nov 2026', title: 'Room to breathe',
    changes: ['Large map: each village and its Oil Derrick have moved up a little, away from the cliff of the plateau beside them.'],
  },
  {
    version: '5.37.1', date: '18 Nov 2026', title: 'Village nudge',
    changes: ['Large map: the ridge beside each village has moved up a little, and each village and its Oil Derrick have moved a little closer to their side\'s base.'],
  },
  {
    version: '5.37', date: '18 Nov 2026', title: 'Large map, Huge style',
    changes: [
      'The Large map now has the Huge map\'s terrain, scaled down to fit.',
      'The cliff above each base runs all the way to the map edge, so each base has two ways in instead of three.',
      'One bridge across each river arm instead of two, plus the two island bridges.',
      'New high ground, three plateaus a side: a river lookout that juts out over the water by the island\'s bridge (shoot onto the island from up there), a plateau beside the road to that bridge that squeezes it into a pinch, and a plateau overlooking your river bridge, with a ridge across the road from it.',
      'Your village and Oil Derrick now sit by your river bridge, guarded by that plateau. The old corner plateau is gone.',
    ],
  },
  {
    version: '5.36', date: '18 Nov 2026', title: 'Villages on the Large map',
    changes: [
      'The Large map now has a village with an Oil Derrick on each side, by the outer river bridge, just below the plateau that guards the crossing (they replace the small woods that stood there). Capture one with an Engineer for $100 every 15 seconds, and the villagers join you.',
      'The other side\'s village is across its bridge, so taking it means a push over the river. The computer goes for them too.',
    ],
  },
  {
    version: '5.35.1', date: '18 Nov 2026', title: 'Exit Game',
    changes: ['The pause menu\'s Back to Menu button is now called Exit Game (still tap it twice).'],
  },
  {
    version: '5.35', date: '18 Nov 2026', title: 'Villages across the river',
    changes: [
      'Huge map: each village, with its Oil Derrick, has moved across the river, along with the plateau and rocks that guard its bridge. Each side now has a village on its own side of the river, and the other one sits beyond a bridge watched from high ground.',
      'Your money now sits in its own box just above the bottom bar, so it stays in view when you slide the buttons along.',
      'New Back to Menu button in the pause menu (tap it twice). It ends the game and takes you back to the start screen, where you can pick another map or difficulty.',
    ],
  },
  {
    version: '5.34', date: '18 Nov 2026', title: 'Hold the high ground',
    changes: [
      'Snipers, and any unit standing on high ground, now hold their ground when idle: they shoot enemies that come within range but no longer run off after them. The base alarm doesn\'t pull them away either unless the fight is right next to them.',
      'If you order one to attack something, it still goes after it.',
    ],
  },
  {
    version: '5.33', date: '18 Nov 2026', title: 'Sharp-eyed Snipers',
    changes: ['Snipers now see as far as a Scout Buggy: 220 (was 200). In a forest that is 154, on high ground 275.'],
  },
  {
    version: '5.32.1', date: '18 Nov 2026', title: 'You Lose',
    changes: ['The results screen now says "You Lose" when you are beaten.'],
  },
  {
    version: '5.32', date: '18 Nov 2026', title: 'Lose your HQ, lose the game',
    changes: [
      'New win rule: you lose when your Headquarters is destroyed (before you deploy, when you lose your Settler), and you win by destroying the enemy Headquarters.',
      'Headquarters can no longer be captured by Engineers.',
      'New results screen at the end of every game: You win! or You Lose, how long you played, and you against the enemy for troops made, buildings made, walls built, enemy troops killed, enemy buildings destroyed, troops and buildings lost, buildings captured, money earned and money spent.',
      'The start and results screen now scrolls from the top on small phones instead of cutting off its title.',
    ],
  },
  {
    version: '5.31', date: '18 Nov 2026', title: 'Fewer snags on buildings, tighter base alarm',
    changes: [
      'Fixed: an Extractor sent to ore behind its own Refinery could drive into the Refinery\'s corner and get stuck. It now goes round its own Refinery like any other building (it only drives into the bay to unload).',
      'Fixed: units could cut a corner on their way round a building and snag on its edge.',
      'Tanks and other big vehicles now plan routes with more room round buildings, so they don\'t try to squeeze through gaps only a soldier fits through.',
      'The base alarm reaches less far: when your base is attacked, idle units come from up to 500 away (was 1,000) and busy units from up to 300 (was 450). The same goes for the computer.',
    ],
  },
  {
    version: '5.30', date: '18 Nov 2026', title: 'Bridge pinches, no shooting through rock',
    changes: [
      'Huge map: the river bridges now have high ground over them too. A plateau stands beside the bridge above the island, its cliff overlooking the bridge, and a rock ridge across the road from it squeezes the way onto the bridge. The bridge below the island gets the same on the enemy\'s side.',
      'Fixed: units could shoot straight through rock (for example a Sniper behind the rock wall at a base, firing at an enemy a friend could see on the other side). Direct fire (rifles, rockets, sniper rounds, tank shells, Guard Towers) now needs a clear line; units walk round to get one or pick another target. Grenadiers and Artillery still lob their shots over rock.',
      'Your money is now shown at the bottom left of the screen, at the start of the bottom bar.',
    ],
  },
  {
    version: '5.29', date: '18 Nov 2026', title: 'The pinch',
    changes: [
      'Huge map: the plateau beside the road to the island has moved closer to the river lookout. The road to the island bridge now squeezes through a gap about 150 wide between the two cliffs, overlooked from both sides. Armies still fit through, and the route is no longer than before.',
    ],
  },
  {
    version: '5.28', date: '18 Nov 2026', title: 'Lookouts by the bridges, longer Radar',
    changes: [
      'Huge map: the river lookouts have slid round the river towards the island bridge on their side, as close as they can go without getting in the way of the bridge. The gold band on the island moved with them.',
      'Radar now reveals everything within 750 (was 650).',
      'Hard: attack waves can now grow to 30 units (was 22).',
    ],
  },
  {
    version: '5.27', date: '18 Nov 2026', title: 'Computer holds the map',
    changes: [
      'When the computer has more units at home than its next attack needs, it no longer lets them crowd its base. It sends the extras out, one at a time, to hold useful ground: bigger squads on its plateaus (up to 6), bigger guards at its Oil Derricks (up to 5), a group among the gold on its side of the middle island and another in the middle of it, and a few at its end of each river crossing.',
      'Its attack waves still go out as before; this only uses the extra units.',
    ],
  },
  {
    version: '5.26', date: '18 Nov 2026', title: 'Bridges halfway',
    changes: [
      'Huge map: the river bridge above the island and the one below now sit halfway along their stretch of river, between the island and the map edge.',
    ],
  },
  {
    version: '5.25', date: '18 Nov 2026', title: 'Fewer bridges',
    changes: [
      'Huge map: one river bridge removed above the island and one below (the ones nearest the map edges). Each half of the river now has a single crossing, plus the two bridges onto the island.',
    ],
  },
  {
    version: '5.24', date: '18 Nov 2026', title: 'Rich island, two ways in',
    changes: [
      'Huge map: much more gold on the middle island: 40 patches instead of 22. A band still runs along the shore by the river lookouts, and the rest is spread across the whole island. Still mirrored, so both sides get exactly the same.',
      'Huge map: the rock wall north of each base now runs right to the edge of the map, closing the far-left gap. Each base has two ways in: the gap between its two rock walls, and the gap at the bottom.',
    ],
  },
  {
    version: '5.23', date: '17 Nov 2026', title: 'Contested high ground',
    changes: [
      'Huge map: the plateaus that sat in quiet corners have moved onto the busy routes. One stands beside the main road from each base to the island, the other north of the big jungle over the road to the village. Each has one ramp facing back towards its own base.',
      'The forward ore field moved over a little to sit beside the new plateau.',
      'The gold on the middle island is now scattered round its edge, near the river, with a band of it on the shore opposite each river lookout, so the lookouts can shoot at anyone mining there. It is laid out in mirrored pairs, so both sides get exactly the same.',
    ],
  },
  {
    version: '5.22', date: '17 Nov 2026', title: 'Run them over',
    changes: [
      'Extractors now run over enemy infantry in their way, just like tanks.',
      'Tanks and Extractors no longer politely swerve around enemy infantry: they drive straight through and crush them. (Before, tanks only crushed soldiers who wandered into them.) They still steer round their own units and enemy vehicles.',
    ],
  },
  {
    version: '5.21.1', date: '17 Nov 2026', title: 'Computer takes its time',
    changes: [
      'The computer no longer rushes for Oil Derricks: it goes for them from 5 minutes in on Hard, 6 on Normal and 8 on Easy, with a small escort.',
      'Its high-ground squads start from 6 minutes (Hard) or 7 minutes (Normal) and wander up one unit at a time; the second plateau only once the first is held.',
      'Its scout looks for your base first instead of running to the villages.',
      'Reminder: Civilians only come out the first time a village\'s Derrick is captured, for whoever takes it, so get there first.',
    ],
  },
  {
    version: '5.21', date: '17 Nov 2026', title: 'Computer takes the high ground',
    changes: [
      'The computer now holds plateaus: on Normal it sends a squad of its longest-range units (Snipers, Rocket Soldiers, Grenadiers first) up its best plateau, on Hard up two. On the Huge map it goes for its river lookout first. It tops the squad up when units are lost, and they stay put instead of wandering home.',
      'The computer now guards the Oil Derricks it takes, with a small garrison (1 on Easy, 2 on Normal, 3 on Hard).',
      'Easy now goes for Oil Derricks too (from 5 minutes in, with a smaller escort).',
    ],
  },
  {
    version: '5.20.1', date: '17 Nov 2026', title: 'Cheaper, rounder Radar',
    changes: [
      'Radar now costs $300 (was $500), so it sells for $150.',
      'New round look: a circular pad, a round control building with a band in your colour, and a wide dish sweeping round on top.',
    ],
  },
  {
    version: '5.20', date: '17 Nov 2026', title: 'Radar',
    changes: [
      'New building: Radar ($300 since 5.20.1, built from the HQ, needs a Power Plant). Once finished it reveals everything within 650 of it, more than twice as far as the HQ sees.',
      'It is a radar, not eyes: it sees over rocks and up onto plateaus. Infantry hiding in forests still stay hidden.',
      'It has no weapon and only 400 HP, so keep it safe. Like any building it can be sold for half its price.',
      'The computer builds one too on Normal and Hard once it has a Power Plant.',
    ],
  },
  {
    version: '5.19', date: '17 Nov 2026', title: 'Shooting uphill',
    changes: [
      'Units on low ground only do half damage to anything up on a plateau (when they can see it at all: from right at the foot of the cliff, or with a spotter up top). This goes for rifles, rockets, sniper shots, tank shells and Guard Towers.',
      'Grenadiers and Artillery lob their shots, so they still do full damage uphill: bring them to crack a dug-in plateau.',
      'High ground now gives: 25% more sight, 20% more range, can\'t be seen from below, and half damage taken from below.',
    ],
  },
  {
    version: '5.18', date: '17 Nov 2026', title: 'River lookouts',
    changes: [
      'Huge map: two plateaus have moved to the middle, one on each side, right against the river ring around the island. Their rock juts out over the river, with a sheer cliff down to the water.',
      'Each has just one ramp, on the side facing away from the middle, so it is easy to hold.',
      'From the edge you can shoot onto the island: Rocket Soldiers and tanks reach well onto it, Snipers further still, Soldiers just onto the shore. Units on the island can\'t see up there, so they can\'t shoot back without a spotter.',
      'Fixed: low ground could see up onto high ground from across the river, and a unit standing right at a cliff edge could sometimes be seen from below.',
    ],
  },
  {
    version: '5.17.1', date: '17 Nov 2026', title: 'Map switching fixed on phones',
    changes: [
      'Fixed: on some phones (iPhones especially) the Large and Huge maps could fail to load, which also left the map buttons dead so you couldn\'t switch map again. Drawing the map now uses far less memory (Huge needs about 200 MB instead of going past the phone\'s limit).',
      'If a map ever does fail to load, the start screen now says so and the map buttons still work, so you can always pick another map.',
    ],
  },
  {
    version: '5.17', date: '17 Nov 2026', title: 'Smarter routes, darker forests',
    changes: [
      'Units no longer push into buildings and walls. Big vehicles were aiming for route points too close to a building for their size and got stuck there; now they pass those points and carry on. Units that brush a building or wall slide along it, and route shortcuts leave room for the unit\'s whole body.',
      'Units standing in a forest only see 70% as far as normal: the trees block the view. (Infantry are still hidden in there, so forests are for ambushes, not for spotting.)',
      'The computer\'s attack waves no longer crowd onto the spot where a building used to be (for example a Derrick they just knocked back to neutral); they move on to the next target.',
    ],
  },
  {
    version: '5.16.1', date: '17 Nov 2026', title: 'Pause button always reachable',
    changes: [
      'The Pause button now sits at the far left of the top bar, so it never gets pushed off a narrow screen.',
      'Both the top and bottom bars scroll sideways when their buttons don\'t fit: swipe them left or right.',
    ],
  },
  {
    version: '5.16', date: '17 Nov 2026', title: 'Civilians, game clock, selling',
    changes: [
      'Civilians: the first time a village\'s Oil Derrick is captured, two Civilians come out of each house and join whoever took it (six per village). They carry handguns and are weaker than Soldiers (40 HP, 4 damage, range 75). You can\'t train them.',
      'A game clock now sits next to your money at the top, showing how long the game has run (it stops while paused).',
      'Sell buildings: select one of your buildings and tap Sell, then tap again to confirm. You get half its price back, plus the full price of anything still queued in it. The HQ can\'t be sold.',
    ],
  },
  {
    version: '5.15', date: '17 Nov 2026', title: 'Villages and Oil Derricks',
    changes: [
      'The Huge map now has two small neutral villages, one north of the middle and one south, each about as far from both bases. Each has three houses and an Oil Derrick, joined by dirt paths.',
      'Oil Derricks start out neutral: nobody can damage them. Send an Engineer in to capture one (the Engineer is used up). Once it is yours it pumps $100 every 15 seconds, about as much as one Extractor, and it never runs out.',
      'An owned Derrick can be shot. Knocked down to nothing it doesn\'t blow up: it goes back to neutral, ready for anyone to capture. An enemy Engineer can also steal it.',
      'Derricks don\'t count towards winning or losing and don\'t extend your build area. Tap one to see what it pays.',
      'The computer goes for Derricks too on Normal and Hard: once it has found one, it sends an Engineer with an escort.',
      'Houses are neutral scenery for now: they block movement and can\'t be harmed.',
    ],
  },
  {
    version: '5.14', date: '17 Nov 2026', title: 'Huge map',
    changes: [
      'New Huge map (4800 x 3000, a third bigger each way than Large). Pick it on the start screen.',
      'Your base corner is laid out like on Large, but there is far more open ground between the bases: six ore fields per side (including a forward field and a far-corner field), a bigger middle island, three plateaus per side and more rocks and woods.',
      'It is built to make room for what comes next: neutral buildings and neutral characters in the middle ground.',
    ],
  },
  {
    version: '5.13', date: '17 Nov 2026', title: 'Defend every side',
    changes: [
      'The computer now finds every way into its base, including side gaps between rocks and the map edge, and walls each one with its own gate. Its Guard Towers and guards are spread across all of them.',
      'Base alarm: when enemy fighters walk into a base, idle units from anywhere in that base come to help (up to 1,000 away), not just the ones close by. This works for your units too.',
      'Taking buildings back: if an enemy Engineer steals a building, the computer sends an Engineer with an escort to win it back. For the first minute everyone holds fire on a stolen building so it can be retaken rather than destroyed. Your units hold fire too.',
    ],
  },
  {
    version: '5.12', date: '17 Nov 2026', title: 'Artillery',
    changes: [
      'New War Factory unit: Artillery ($450, needs a Power Plant). Very slow and fragile, but its shells fly 250 (a Guard Tower reaches 170) and do triple damage to buildings, splashing anything nearby.',
      'It can only fire at what your side can see, so bring a spotter, or shell buildings you have already scouted. Shells take a moment to land, so moving units can dodge them, and it can\'t hit anything right next to it.',
      'Artillery picks Guard Towers first, then other buildings, then units. It sits at the back of group formations, and its range shows when you select it.',
      'The computer brings Artillery on Normal (1) and Hard (2) once it has made a couple of attacks.',
    ],
  },
  {
    version: '5.11.1', date: '17 Nov 2026', title: 'Softer slopes',
    changes: [
      'The way up onto each plateau now looks like the ground gently rising and falling, shaded and blended into the grass, instead of a flat dirt patch. No more dark cliff-face lines cutting across the slopes.',
    ],
  },
  {
    version: '5.11', date: '17 Nov 2026', title: 'High ground',
    changes: [
      'New: raised plateaus with sheer, craggy cliff faces (2 per side on Large, 1 per side on Classic). The cliffs can\'t be climbed; dirt ramps lead up.',
      'Holding the high ground pays: units and buildings up there see 25% further and shoot 20% further.',
      'From below you can\'t see up onto a plateau (except right at the foot of a ramp), so you can\'t shoot back until you climb up or bring a spotter.',
    ],
  },
  {
    version: '5.10', date: '17 Nov 2026', title: 'New look for the land',
    changes: [
      'Cliffs and rocks are now drawn as solid, continuous rock with a shadow, a sunlit edge, a weathered top and cracks, instead of a pile of circles.',
      'The river is one flowing body of water with sandy banks, a deeper channel down the middle and ripples.',
      'Fewer, bigger forests: each map now has a large jungle on the routes between the bases (mirrored for both sides), plus a few smaller woods. Vehicles still go round them; infantry can hide inside.',
    ],
  },
  {
    version: '5.9', date: '17 Nov 2026', title: 'Line of sight',
    changes: [
      'Rocks now block vision: you can\'t see what\'s behind a ridge until you go round it or over the top of a gap. The same goes for the computer.',
      'Units and towers only pick targets they can actually see.',
    ],
  },
  {
    version: '5.8', date: '17 Nov 2026', title: 'Relentless enemy',
    changes: [
      'The computer now keeps attacking until the game is over: a new wave every 4 minutes on Easy, 3 on Normal and 2 on Hard. When a wave is due it goes with what it has (as long as it has a handful), and puts training troops ahead of saving up.',
      'What waves go for: Easy hits the nearest building, Normal goes after your economy (refineries and extractors), Hard goes for your Guard Towers first.',
      'When you are down to your last few buildings and it clearly has the bigger army, it goes all in, home guard included, to finish the job.',
      'Fixed: the computer could wall itself in if its gate didn\'t fit, trapping its own extractors. It now only builds wall pieces once its gate is up.',
    ],
  },
  {
    version: '5.7', date: '17 Nov 2026', title: 'New win rule',
    changes: [
      'You win once every enemy building is destroyed (walls and gates don\'t count) and they have no Settler left to start again. Leftover units no longer keep a beaten side in the game.',
    ],
  },
  {
    version: '5.6.2', date: '17 Nov 2026', title: 'Proper gap walls',
    changes: [
      'The computer\'s wall across its gap is now one unbroken line of tiles from rock to rock (stepping sideways and up/down, never leaving diagonal holes), and the gate always sits on a straight stretch of it, so it opens and closes properly even when the gap is at an angle.',
      'It only picks gaps it can fully wall (no trees or ore in the way), keeps the wall line clear of its other buildings, and puts its towers far enough back to leave room for the wall.',
    ],
  },
  {
    version: '5.6.1', date: '17 Nov 2026', title: 'Tougher Heavy Tank',
    changes: [
      'Heavy Tank: health 800 to 1000, speed 35 to 40. It can now push through a wall and Guard Tower on its own; rocket soldiers in numbers are still its counter.',
    ],
  },
  {
    version: '5.6', date: '17 Nov 2026', title: 'Walls in the gaps, tidy formations',
    changes: [
      'The computer now seals the gap in the rocks in front of its base with a wall running from one rock face to the other (gate in the middle), and puts its first two Guard Towers just behind it at each end.',
      'Guard Towers, like walls, can now be built out to the edge of your build area plus a bit, so you can put them up by the rocks.',
      'Formations are neater: every unit goes to its exact spot, turns to face the way the group was heading and holds its place (stepping aside to let others past, then slotting back in).',
      'Rocket Soldier vs Heavy Tank: 1.5x damage (was 1.25x).',
      'Movement: a unit swerving round another keeps going round the same side instead of dithering, and vehicles can ease parked friends aside.',
    ],
  },
  {
    version: '5.5', date: '17 Nov 2026', title: 'Defending the base',
    changes: [
      'When one of your buildings is attacked, every combat unit nearby drops what it\'s doing and rushes the attackers (units you\'ve just ordered somewhere keep going). The computer\'s units do the same.',
      'The computer now finds the gaps in the rocks where attackers come into its base: its home guard stands watch at each one, its army gathers just inside the main one, and its first Guard Tower goes there too.',
      'On Normal and Hard the computer builds its first Guard Tower earlier (once it has a barracks and 3 extractors) instead of waiting until after its first attack.',
      'Gates now only open while one of your units is actually walking through, not when a guard is just standing next to them.',
      'Extractors now drive into the refinery\'s bay: the front half disappears under the roof while unloading.',
      'Engineers can no longer capture Guard Towers (or walls and gates).',
      'Group moves now use a Command & Conquer style formation: infantry gather in squares of up to 5 (one in the middle, four round it), each vehicle gets a square of its own, vehicles lead at the front, and the block faces the way it is going.',
      'Heavy Tank: rockets now do 1.25x damage to it instead of 2x (its thick armour), so a few rocket soldiers can no longer delete it in seconds.',
      'Movement: units queue behind friends heading the same way, or busy fighting or breaking a wall, instead of all swerving about in a gap.',
    ],
  },
  {
    version: '5.4', date: '16 Nov 2026', title: 'Smoother movement, stronger Hard',
    changes: [
      'Units no longer bump into each other as much: a moving unit steers around anyone in its way, and friendly units standing still step aside to let it through.',
      'The enemy\'s attack waves spread out around their target instead of all queueing for the same spot.',
      'Hard: the computer now runs up to 8 extractors and 3 refineries, puts down its second refinery after a minute, and moves on to fresh ore sooner.',
    ],
  },
  {
    version: '5.3', date: '16 Nov 2026', title: 'Cheaper heavies',
    changes: [
      'Light Tank: price $450 to $400.',
      'Heavy Tank: price $800 to $700.',
      'Tech Centre: price $800 to $600.',
      'Easy: the enemy army limit is now 11 (was 14).',
    ],
  },
  {
    version: '5.2', date: '16 Nov 2026', title: 'Sniper & tank tweaks',
    changes: [
      'Sniper: damage 60 to 75, and fires a little faster (every 2.7s instead of 3s).',
      'Light Tank: price $500 to $450. Heavy Tank: price $900 to $800.',
      'New Heavy Tank look: wide boxy hull with side skirts and road wheels, a big angular turret set further back, twin long barrels with muzzle brakes, and fuel drums on the back.',
    ],
  },
  {
    version: '5.1', date: '16 Nov 2026', title: 'Smarter enemy, balance',
    changes: [
      'The computer now trains counters to what it has seen of your army: more grenadiers and tanks against big infantry armies, more buggies against snipers and grenadiers, rocket soldiers against vehicles.',
      'Enemy engineers: it only keeps one for repairs when a building is badly damaged. On Normal and Hard it now sends an engineer raider every few minutes, sneaking the long way round the edge of the map to steal one of your buildings (never your HQ). Keep a guard at home!',
      'Soldier: damage 8 to 7 and range 90 to 85 (price unchanged).',
      'Sniper: price $250 to $200.',
      'Easy: the enemy army limit is now 14 (was 6).',
    ],
  },
  {
    version: '5.0.1', date: '16 Nov 2026', title: 'Stuck units fix',
    changes: [
      'Fixed: units (especially new extractors leaving a refinery) could get stuck forever just short of where they were sent if someone was parked on the spot. They now count that as arrived and carry on, so extractors start harvesting properly.',
    ],
  },
  {
    version: '5.0', date: '16 Nov 2026', title: 'Tech tree & tanks',
    changes: [
      'Tech tree: some things now need other buildings first. Locked buttons say what is missing, and losing a building locks them again.',
      'Grenadier and Rocket Soldier need a Power Plant. Sniper needs a Guard Tower.',
      'The War Factory is back ($500, needs Barracks + Refinery). It builds the Scout Buggy (moved from the Barracks) and the new tanks.',
      'New unit: Light Tank ($500). 350 HP, 30 damage every 1.5s, range 130.',
      'New building: Tech Centre ($800, needs War Factory). Unlocks the Heavy Tank.',
      'New unit: Heavy Tank ($900). 800 HP, twin cannons for 60 damage every 2s, range 140, but slow.',
      'Armour: rifles (soldiers, buggies, guard towers) do half damage to tanks; tank shells do half damage to infantry but splash a little onto anyone next to the target. Rockets are the tank killer.',
      'Tanks run over enemy infantry they drive into, and can\'t go through forests.',
      'The computer builds a War Factory on Normal and Hard and adds buggies and light tanks to its army; on Hard it also builds a Tech Centre for heavy tanks.',
    ],
  },
  {
    version: '4.5.1', date: '16 Nov 2026', title: 'New engineer look',
    changes: [
      'Engineers now wear a white hard hat with a brim and a team-colour badge.',
      'The spanner is replaced by a red toolbox: carried at their side, and set down while they repair.',
    ],
  },
  {
    version: '4.5', date: '16 Nov 2026', title: 'Snipers',
    changes: [
      'New unit: Sniper ($250, Barracks). Longest range of any unit (160, still short of a Guard Tower) and one shot kills any infantry, but it only fires every 3 seconds.',
      'Snipers are almost useless against vehicles and buildings: buggies are their counter.',
      'Snipers pick infantry first, and in a forest they are only given away for a moment when they fire.',
      'Snipers wear a camouflage hood so you can spot them in a crowd.',
      'The computer keeps a sniper on Normal (two on Hard) from 4 minutes in.',
    ],
  },
  {
    version: '4.4', date: '16 Nov 2026', title: 'Rocket Soldiers',
    changes: [
      'New unit: Rocket Soldier ($200, Barracks). Fires a fast homing rocket every 2.5s with a long range (130), so it can hit buggies before they can shoot back.',
      'Rockets do double damage to vehicles and buildings, but less than half damage to infantry: soldiers and grenadiers are its counter.',
      'Rocket soldiers pick vehicles first, and switch to one if it comes into range while they are shooting infantry.',
      'Can hide in forests like other infantry.',
      'The computer (Normal and Hard) trains rocket soldiers once it has seen your buggies, about one for each buggy it spotted.',
    ],
  },
  {
    version: '4.3.1', date: '16 Nov 2026', title: 'Buggy balance',
    changes: [
      'Scout Buggy damage lowered from 6 to 5 per shot. One buggy now loses to three soldiers, but a group of buggies is still strong.',
    ],
  },
  {
    version: '4.3', date: '16 Nov 2026', title: 'Grenadiers & Engineers',
    changes: [
      'New unit: Grenadier ($160, Barracks). Lobs grenades that hit everything in a small area: great against groups of soldiers. Grenades take a moment to land, so fast units can dodge, and they do half damage to vehicles. Buggies are its counter.',
      'New unit: Engineer ($75, Barracks). No weapon and very fragile (20 HP), so escort it. Select it and tap one of your damaged buildings to repair it, or tap an enemy building to walk in and capture it (the engineer is used up). Walls and gates can\'t be captured.',
      'The Barracks now shows a button for each of its units.',
      'Grenadiers and engineers can hide in forests like soldiers.',
      'The computer trains grenadiers (about one per three soldiers) and keeps an engineer to repair its base on Normal and Hard.',
      'Fixed: units that lost sight of a target could get stuck trying to reach the exact spot it was last seen.',
    ],
  },
  {
    version: '4.2', date: '16 Nov 2026', title: 'Large map',
    changes: [
      'New Large map (1.5× bigger each way), now the default. Pick Classic or Large on the start screen.',
      'Each side has its home field plus two expansion fields (north of your base and along the south edge) and a contested flank field. The island in the middle is bigger and richer.',
      'Extra cliffs, forests and two more river bridges. Still mirrored, so both sides are fair.',
      'You can zoom out further on the Large map to see the whole battlefield.',
      'The computer expands only on its own side of the river, and keeps training while it expands so its base is never left empty.',
    ],
  },
  {
    version: '4.1.1', date: '16 Nov 2026', title: 'No chasing through the fog',
    changes: [
      'Units no longer chase an enemy that escapes into the fog of war. They go to where they last saw it and stop there.',
      'Attacking a building you have already discovered still works, since buildings don\'t move.',
      'The same goes for the computer: its units lose track of yours in the fog too.',
    ],
  },
  {
    version: '4.1', date: '16 Nov 2026', title: 'Hide the minimap',
    changes: [
      'New Map button in the top bar: tap it to hide the minimap so it doesn\'t cover that corner of the battlefield, and tap again to bring it back.',
      'The game remembers whether you like it shown or hidden.',
      'Fixed: the Power Plant button still said $300 even though it costs $200. Build buttons now always show the real price.',
    ],
  },
  {
    version: '4.0', date: '16 Nov 2026', title: 'A smarter enemy',
    changes: [
      'The computer now attacks in proper waves: its army gathers outside its base, then marches together. Units that run ahead wait for the rest. Each wave is a bit bigger than the last.',
      'It keeps a home guard (1 on Easy, 3 on Normal, 4 on Hard), and when you attack its base, its guards and everything nearby fight back.',
      'Bigger economy: up to 4 extractors on Normal (5 on Hard). It builds its refinery right by its ore, and when that runs low it expands toward fresh ore with Power Plant stepping stones and new refineries.',
      'After each wave it takes a short break to invest: a second refinery, more towers (2 on Normal, 3 on Hard), and a wall with a gate across the approach to its base (Normal and Hard).',
      'Power Plants now cost $200 (was $300).',
      'Home ore fields are bigger: 500 ore per patch (was 300) for both sides, so they don\'t run dry so early.',
    ],
  },
  {
    version: '3.11.1', date: '16 Nov 2026', title: 'Power Plant makeover',
    changes: [
      'Fixed: the game could freeze once a Power Plant was built (introduced in 3.11).',
      'Power Plants are more detailed: shaded cooling towers with rising steam, pipes into a generator hall with roof vents and glowing windows, and a transformer that sparks now and then.',
      'War Factory (still shelved) redesigned: a tank emblem instead of the gear, and a vehicle ramp leading down from its garage door.',
    ],
  },
  {
    version: '3.11', date: '16 Nov 2026', title: 'New gate design',
    changes: [
      'Gates are now slim: two wall sections wide and one deep, so they sit in line with your walls.',
      'They turn automatically to match the wall you put them in. A Rotate button lets you turn them yourself.',
      'More detail: heavy posts with signal lamps (red when shut, green when opening), cross-braced steel doors with hazard stripes that slide into the posts along a track.',
    ],
  },
  {
    version: '3.10', date: '16 Nov 2026', title: 'Power Plant',
    changes: [
      'New building: Power Plant ($300), built from the HQ.',
      'Each finished Power Plant makes all your construction and unit training 25% faster, up to double speed with 4 plants.',
      'Your current bonus shows next to your money, e.g. ⚡ +50%.',
      'The computer builds one on Normal and two on Hard.',
    ],
  },
  {
    version: '3.9', date: '16 Nov 2026', title: 'Growing build area',
    changes: [
      'Your build area now grows as your base spreads out. Every finished building (not walls or gates) adds a circle 200 wide around it, on top of the HQ\'s 300.',
      'Build outward step by step to claim ground toward the middle of the map.',
      'Walls and gates can still reach a little further than other buildings.',
      'The computer expands the same way.',
    ],
  },
  {
    version: '3.8', date: '16 Nov 2026', title: 'Buggy moves to the Barracks',
    changes: [
      'The Scout Buggy is now trained at the Barracks ($250) next to Soldiers. Small and cheap, so no factory needed.',
      'Buggies can now drive through forests (slowly), though unlike soldiers they can\'t hide in them.',
      'The War Factory is shelved for now. It will come back later for heavier vehicles.',
      'The computer trains buggies from its Barracks on Normal and Hard.',
    ],
  },
  {
    version: '3.7', date: '16 Nov 2026', title: 'Scout Buggy',
    changes: [
      'New building: War Factory ($500), built from the HQ. Vehicles roll out of its big garage door.',
      'New unit: Scout Buggy ($250). Very fast with a rapid-fire machine gun. Great for scouting and hunting soldiers and extractors, but lightly armoured, so towers chew it up.',
      'Buggies are vehicles: they can\'t drive through forests.',
      'The "Soldiers" button is now "Army" and selects buggies too.',
      'The computer builds a War Factory and buggies on Normal and Hard, and uses a buggy to scout.',
    ],
  },
  {
    version: '3.6', date: '16 Nov 2026', title: 'Towers, walls & gates',
    changes: [
      'New building: Guard Tower ($500), built from the HQ.',
      'It fires automatically at the nearest enemy in range, and outranges soldiers.',
      'Soldiers that get shot by a tower charge it.',
      'Tap a tower to see its range. The range also shows while placing one.',
      'Towers don\'t need a front door, so they fit in tight spots.',
      'The computer builds towers too: none on Easy, one on Normal, two on Hard.',
      'New: Walls ($20 a section). Tap where a wall starts, tap where it ends, then tap the end again to build a straight run. Keep tapping to carry on from there; tap Done when finished. Sections join up automatically.',
      'New: Gate ($150). Opens for your own units; enemies have to destroy it (or a wall) to get through.',
      'Enemy soldiers that find their way blocked will now shoot through walls and gates.',
    ],
  },
  {
    version: '3.5.1', date: '16 Nov 2026', title: 'Difficulty tuning',
    changes: [
      'Normal is a little tougher: the enemy now builds 18% slower than you (was 25%).',
      'Easy is a little tougher too: the enemy now builds 50% slower than you (was 60%).',
      'On Normal the enemy can now keep up to 20 soldiers (was 10).',
    ],
  },
  {
    version: '3.5', date: '16 Nov 2026', title: 'Difficulty levels',
    changes: [
      'Choose Easy, Normal or Hard on the start screen. Your choice is remembered.',
      'Easy: the enemy builds 60% slower, earns 30% less from ore, keeps at most 6 soldiers and waits about 5 minutes before attacking.',
      'Normal (new default): the enemy builds 25% slower, earns 15% less, keeps at most 10 soldiers and waits about 3 minutes.',
      'Hard: the previous behaviour, full speed with two barracks and an early attack.',
    ],
  },
  {
    version: '3.4', date: '16 Nov 2026', title: 'Pause menu',
    changes: [
      'Pausing now opens a menu with Resume, Restart and Patch notes.',
      'Restart asks you to tap twice so you can\'t wipe your game by accident.',
      'Updates now show up as soon as you open the game, instead of one launch later.',
    ],
  },
  {
    version: '3.3', date: '16 Nov 2026', title: 'Pathfinding fixes',
    changes: [
      'Fixed extractors getting stuck on the corners of the Refinery and other buildings.',
      'Units now keep a gap from building walls and drive all the way round to the front door.',
      'Extractors line up with the bay door before driving straight in.',
      'If a unit stops moving along its route it re-plans automatically.',
      'A truck that can\'t reach the bay no longer blocks it for everyone else.',
    ],
  },
  {
    version: '3.2', date: '16 Nov 2026', title: 'Building makeover',
    changes: [
      'Headquarters: command building with a star emblem, spinning radar dish and blinking antenna.',
      'Barracks: two army huts with sergeant-stripes emblem and sandbags by the door.',
      'Refinery: storage tanks, smoking chimney, ore emblem and a striped unloading pad.',
      'Selected buildings show their name, and the placement preview shows what you are building.',
      'Every building now has a front door facing the bottom of the screen. Units leave through it.',
      'Extractors drive into the Refinery through its front unloading bay, one at a time, then reverse back out. Others queue at the door.',
      'Buildings need open ground in front of their door, and can\'t be built on another building\'s doorstep.',
    ],
  },
  {
    version: '3.1', date: '16 Nov 2026', title: 'Soldier makeover',
    changes: [
      'Soldiers now look like soldiers: helmet, backpack and a rifle pointing where they aim.',
      'Legs step while they walk, and a small muzzle flash shows when they fire.',
    ],
  },
  {
    version: '3.0', date: '16 Nov 2026', title: 'Terrain',
    changes: [
      'New map layout with a river, bridges, cliffs and forests (mirrored so both sides are fair).',
      'The rich ore field now sits on an island in the middle, reached by two bridges.',
      'Cliff walls with gaps create choke points near each base.',
      'Forests block vehicles. Soldiers can pass through slowly and are hidden inside unless an enemy is close or they fire.',
      'Units now find their own way around obstacles and buildings.',
      'Buildings can only be placed on open grass.',
    ],
  },
  {
    version: '2.2', date: '16 Nov 2026', title: 'Fair fight',
    changes: [
      'The computer now plays under fog of war too.',
      'It has to scout to find ore and your base, and only attacks what it has seen.',
      'Its scout runs home to report instead of attacking alone.',
    ],
  },
  {
    version: '2.1', date: '16 Nov 2026', title: 'Free extractor',
    changes: ['Every Refinery comes with one free Extractor when it finishes building.'],
  },
  {
    version: '2.0', date: '16 Nov 2026', title: 'Ore & fog of war',
    changes: [
      'Much bigger map: drag to scroll, pinch to zoom, minimap to jump around.',
      'Ore fields to collect, including a big contested field in the middle.',
      'New building: Refinery ($400), built from the HQ.',
      'New unit: Extractor ($150). Waits until you send it to ore, then harvests automatically. Goes idle when the ore runs out; Auto-harvest sends it to the nearest known ore.',
      'Fog of war: explore to reveal the map.',
      'Money now comes mainly from ore.',
      'Box select button for picking several units.',
    ],
  },
  {
    version: '1.0', date: '16 Nov 2026', title: 'First playable',
    changes: [
      '1v1 against the computer.',
      'Settler deploys into a Headquarters.',
      'HQ builds a Barracks, which trains Soldiers.',
      'Destroy everything the enemy owns to win.',
    ],
  },
];
