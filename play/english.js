/* Only editorial text is localized. The source geometry stays shared across languages. */
(function (scope) {
  'use strict';
  const copy = {
    duck: {
      name: 'Spring duck',
      intro: 'Press the duck and let go. The beak keeps nodding after the first bounce.',
      action: 'Bounce',
      stages: ['Up', 'Down', 'Compressed', 'Rebound', 'Up'],
      parts: {
        head: [
          'Head',
          'Follow the two black eyes. The head turns slightly on the way down and swings back on the rebound. The wobble follows a set of keyframes.',
        ],
        beak: [
          'Beak',
          'Two nostrils sit on the upper bill. The tip is farther from the neck joint than the ring, so its swing is easier to see.',
        ],
        joint: [
          'Neck joint',
          'The ball supports the head as its socket rides with the body. Only the ball and seat are shown. The travel stops are omitted.',
        ],
        body: [
          'Body and tail',
          'The belly sits on the spring plate. The tail follows it up and down while the neck can turn independently.',
        ],
        wings: [
          'Wings',
          'The longer ends of the wings point towards the tail. All three raised feathers ride with each wing.',
        ],
        plate: [
          'Spring plate',
          'The plate under the belly passes the load to the coil. A short boss sits inside the upper turns.',
        ],
        spring: [
          'Support spring',
          'The six turns close up under pressure. On release the spring pushes the duck up before it drops again. Only the spacing of the turns changes here.',
        ],
        pond: [
          'Ripple base',
          'The lower coil sits over the central boss. Use the two fixed ripples to gauge the bounce.',
        ],
      },
    },
    lucky: {
      name: 'Lucky cat',
      intro: 'Hold the raised paw and follow the pink pads as they turn.',
      action: 'Wave',
      stages: ['Raised', 'Bending', 'Beckon', 'Return', 'Raised'],
      parts: {
        paw: [
          'Waving paw',
          'From the side, the pink pads trace an arc about the shoulder. The toe tips travel farthest from the axle.',
        ],
        shaft: [
          'Shoulder axle',
          'The short axle projects from the shoulder. Press the paw and watch the centre stay level.',
        ],
        coil: [
          'Torsion spring',
          'One end bears on the shoulder and the other on the paw. The slight twist of the coil is omitted.',
        ],
        head: [
          'Cat head',
          'Follow the whiskers up to the orange and charcoal ears. The head stays put when the paw moves.',
        ],
        bell: [
          'Bell collar',
          'The bell hangs at the centre of the collar. Look for the sound slit below its rim. The clapper is omitted.',
        ],
        body: [
          'Seated body',
          'A round boss on the side carries the axle. Cut away the body to see the spring behind the paw.',
        ],
        coin: [
          'Square-hole coin',
          'Four straight edges form the square hole inside the round rim. The coin rests against the belly, clear of the moving paw.',
        ],
        cushion: [
          'Scarlet cushion',
          'Turn the cushion over to follow the gold piping. Its oval footprint extends beyond both feet on the raised side.',
        ],
      },
    },
    drum: {
      name: 'Tabletop drum',
      action: 'Strike',
      stages: ['Up', 'Down', 'Strike', 'Vibration', 'Up'],
      intro:
        'Lower the view to the edge of the drum. After the mallet lifts off, the skin keeps moving.',
      parts: {
        beater: [
          'Felt mallet',
          'The ball touches the head, then pushes the skin down a little. It bounces clear while the skin is still moving.',
        ],
        skin: [
          'Drumhead',
          'The edge stays fixed under the hoop. The centre moves up and down. The dip is enlarged so you can see it from the side.',
        ],
        rim: [
          'Top hoop',
          'The hoop holds the edge of the skin. Count the eight lugs around its blue rim, one for each rod.',
        ],
        shell: [
          'Red shell',
          'The head sets the air inside the drum in motion. Choose Cutaway to look into the hollow shell.',
        ],
        rods: [
          'Tension rods',
          'Eight rods pull the hoops together. On a real drum the top nuts let you adjust the tension of the head.',
        ],
        base: [
          'Bottom hoop and feet',
          'The bottom hoop supports the open shell. Three small feet leave a gap between the drum and the table.',
        ],
      },
    },
    rocket: {
      name: 'Toy rocket launcher',
      action: 'Launch',
      stages: ['Ready', 'Rising', 'At the top', 'Landing', 'Ready'],
      intro:
        'Hold the red button. Look underneath and follow the blue pipe to the lift beneath the rocket.',
      parts: {
        body: [
          'Ivory hull',
          'Watch the star below the window. It points straight up throughout the ride.',
        ],
        cone: [
          'Red nose',
          'The bead tops the red cap. Look underneath to find the lip matching the hull.',
        ],
        window: ['Porthole', 'Eight rivets ring the glass. The white spots are painted reflections.'],
        fins: [
          'Tail fins',
          'The three fins sit at equal intervals. All three golden feet meet the pad together.',
        ],
        platform: [
          'Lift head',
          'A blue head supports the rocket. Use the cutaway to follow the telescoping lift.',
        ],
        'tube-1': [
          'Lower sleeve',
          'A short section of the wide sleeve stays below the pad at full height.',
        ],
        'tube-2': [
          'Upper sleeve',
          'The middle sleeve runs in the wide sleeve. The brass rod extends from its centre.',
        ],
        button: [
          'Launch button',
          'A piston under the red button pushes air into the blue pipe when pressed.',
        ],
        pump: [
          'Pump and pipe',
          'The blue pipe joins the pump to the lift. Seals and the return mechanism are omitted.',
        ],
        deck: ['Launch deck', 'Inside the striped border, the three landing points form a triangle.'],
        base: ['Base plate', 'Four black feet support the deck and pump.'],
      },
    },
    smash: {
      name: 'Arcade button',
      action: 'Press',
      stages: ['Rest', 'Down', 'Contact', 'Rebound', 'Rest'],
      intro:
        'Press the red button in Cutaway. Watch for the moment when the copper disc touches both contacts.',
      parts: {
        cap: [
          'Lightning cap',
          'The lip at the bottom is wider than the opening. It catches under the bezel so the cap stays in place when released.',
        ],
        bezel: [
          'Clear bezel',
          'The black inner ring guides the red cap. A narrow gap lets the cap slide up and down.',
        ],
        plunger: [
          'Plunger',
          'The crossbar rests on the two springs. A copper disc under the stem bridges the two contacts when pressed.',
        ],
        spring: [
          'Return springs',
          'The two springs sit on the base under the crossbar. Watch the gaps between coils close as you press and open again on release.',
        ],
        contact: [
          'Fixed contacts',
          'The copper disc lands on these two pads to close the circuit. The gap between them is exaggerated.',
        ],
        barrel: [
          'Housing',
          'The bezel sits on the ledge. In Cutaway, the cap and housing disappear to reveal the copper disc.',
        ],
        foot: [
          'Base',
          'The base holds the contact board in the centre. Look underneath to find the rubber feet.',
        ],
      },
    },
    jack: {
      name: 'Pop-up bear',
      intro:
        'Press the star to pop up the bear. Let go and watch it duck back inside before the lid closes.',
      action: 'Pop up',
      stages: ['Shut', 'Open', 'Peek', 'Tuck in', 'Shut'],
      parts: {
        button: [
          'Star button',
          'Push the gold star. The red button slides in and the lid starts to lift. The latch linkage is omitted.',
        ],
        lid: [
          'Hinged lid',
          'A star marks the outside of the lid. The rear hinge carries it a little past a right angle behind the bear.',
        ],
        hinge: [
          'Rear hinge',
          'Two brackets support the long pin. The lid sleeves turn about it, carrying the front edge along a broad arc.',
        ],
        bear: [
          'Toy bear',
          'Follow the round ears. The lid swings down only after both tips clear the rim. The bear moves as one piece, with its fur omitted.',
        ],
        seat: [
          'Bear platform',
          'A small disc joins the bear to the top coil. Hold the star and the disc comes up past the rim.',
        ],
        spring: [
          'Pop-up spring',
          'The spring sits compressed under the closed lid. Once the lid clears, the turns spread out and push up the disc. The reset mechanism is omitted.',
        ],
        walls: [
          'Box walls',
          'Four walls surround the spring. The button sits at the front and the hinge at the back. Use the cutaway to see where the bear hides.',
        ],
        base: [
          'Red base',
          'A metal seat on the red base locates the bottom of the spring. Turn the box over to see its four feet.',
        ],
      },
    },
    dancer: {
      name: 'Ballerina music box',
      action: 'Turn',
      stages: ['Start', 'Profile', 'Back', 'Profile', 'Start'],
      intro:
        'Turn the gold key. Which way does the little disc under the toe spin? This model shows the movement only.',
      parts: {
        figure: [
          'Porcelain dancer',
          'One toe stays on the disc. The skirt and free foot sweep around it.',
        ],
        tutu: [
          'Petal skirt',
          'Twelve petals flare out from the waist, alternating two shades of pink.',
        ],
        stage: [
          'Turntable',
          'The platform shares its axle with the gear below. Follow the red dot to count turns.',
        ],
        driven: ['Dancer gear', 'Six dots mark the rotation. Each wheel has twelve teeth.'],
        driver: [
          'Key gear',
          'Each tooth nudges the next wheel along. The teeth have straight sides in this illustration.',
        ],
        key: [
          'Twin-loop key',
          'The key shares its shaft with the green gear. The wind-up spring and sound mechanism are omitted.',
        ],
        case: [
          'Teal drum',
          'The gilt stars stay in place as the dancer turns. Cut away the drum to see the gears.',
        ],
        base: ['Gilt base', 'The distance between the two sockets sets the spacing of the gears.'],
      },
    },
    toaster: {
      name: 'Pop-up toaster',
      action: 'Press lever',
      stages: ['Up', 'Lower', 'Hold', 'Pop', 'Land'],
      intro: 'Let go of the lever on the right. The carriage stops first. The toast keeps going up.',
      parts: {
        bread: [
          'Thick slice',
          'Slow down the action. Watch the gap open between the toast and the tray as the carriage stops at the top.',
        ],
        lift: [
          'Lever and carriage',
          'The right handle is attached to the metal tray. Slide it down the post to lower the bread.',
        ],
        spring: [
          'Lift spring',
          'The spring surrounds the post on the right. Press to compress it. Let go and it pushes the carriage back up.',
        ],
        heater: [
          'Back and heater',
          'The heating wire runs back and forth on an insulating panel. Only the rear heater is shown so you can see the carriage.',
        ],
        case: [
          'Enamel cover',
          'A gap separates the case from the heater. Follow the lever arm down the vertical slot at the right end.',
        ],
        frame: [
          'Base and post',
          'The sleeve runs along the upright post on the right, helping to keep the tray level.',
        ],
      },
    },
    seesaw: {
      name: 'Pony seesaw',
      action: 'Rock',
      stages: ['Red up', 'Level', 'Blue up', 'Level', 'Red up'],
      intro: 'Hold to lower the red pony. Follow the tip of the blue unicorn’s horn as it rises.',
      parts: {
        pony: [
          'Red pony',
          'All four hooves are fixed to the plank. The star on the saddle marks the pony’s position.',
        ],
        unicorn: [
          'Blue unicorn',
          'The horn is farther from the axle than the front hoof. Its tip sweeps a longer arc as the plank tilts.',
        ],
        plank: [
          'Rocking plank',
          'Both ponies stand equally far from the centre. Each end rises as far as the other one falls.',
        ],
        bearing: [
          'Axle sleeve',
          'The brass sleeve turns with the plank. Remove the front support and watch the red mark on the rim.',
        ],
        axle: [
          'Axle',
          'Both ends of the axle rest in the supports. The centre stays put as the sleeve turns.',
        ],
        rear: [
          'Rear support',
          'From behind you can see the axle end below the rounded crown. Both supports hold the axle at the same height.',
        ],
        front: [
          'Front support',
          'The cutaway hides this support to reveal the brass sleeve in the centre of the plank.',
        ],
        base: ['Beech base', 'Pads at both ends meet the plank at the limits of its swing.'],
      },
    },
    bird: {
      name: 'Pecking bird',
      action: 'Turn',
      stages: ['Up', 'Dipping', 'Peck', 'Rising', 'Up'],
      intro: 'Turn the handle. When the rod reaches the top, the beak taps the mushroom.',
      parts: {
        eccentric: [
          'Eccentric wheel',
          'The brass dot marks the centre of the wheel. Turn the shaft and the dot traces a circle around it.',
        ],
        follower: [
          'Pushrod',
          'The foot rests on the rim. As the wheel lifts the foot, a roller at the top pushes up under the tail.',
        ],
        bird: [
          'Wooden bird',
          'The bird pivots at the wing. A brass weight in the tail brings it back down as the wheel turns.',
        ],
        cap: [
          'Mushroom',
          'Look for the little brass stud. The beak taps it once for each turn of the handle.',
        ],
        handle: ['Crank', 'The short lever turns a shaft. The wheel is fixed to the same shaft.'],
        support: [
          'Frame',
          'The upper pin carries the bird. Below it, a brass sleeve keeps the rod upright above the wheel.',
        ],
        guard: [
          'Front cover',
          'Remove the cover to see the foot riding on the rim. The guard and post are shown as one part.',
        ],
        plinth: [
          'Beech base',
          'The base holds the posts in line. It keeps the mushroom in the same spot under the beak.',
        ],
      },
    },
    bell: {
      name: 'Desk bell',
      action: 'Press',
      stages: ['Rest', 'Down', 'Strike', 'Return', 'Rest'],
      intro:
        'Hold the button and choose Cutaway. Look for the hammer on the right. Release to draw it back.',
      parts: {
        plunger: [
          'Plunger',
          'A slot travels down with the button. A pin slides sideways in the slot as the hammer swings.',
        ],
        hammer: [
          'Hammer',
          'The slot pushes the pin down on the left. On the right the hammer swings out. Hold to see where it hits.',
        ],
        spring: [
          'Return spring',
          'The coil sits on the frame. On release it lifts the button and the lower edge of the slot brings back the pin.',
        ],
        bell: [
          'Bell shell',
          'Only the crown is fixed. A small gap separates the rim from the base. The sound is synthesized.',
        ],
        rim: [
          'Strike ring',
          'The hammer hits a ridge inside the rim. This ring stays visible in the cutaway to mark the point of contact.',
        ],
        sleeve: [
          'Guide sleeve',
          'The hole in the top guides the plunger. A collar holds the bell against the frame.',
        ],
        stand: [
          'Frame',
          'The taller post holds the sleeve and the spring. The shorter one carries the hammer pin.',
        ],
        base: [
          'Base',
          'A rubber foot grips the table. The base extends a little past the rim of the bell.',
        ],
      },
    },
    wheel: {
      name: 'Ferris wheel',
      action: 'Turn',
      stages: ['Top', 'Left', 'Bottom', 'Right', 'Top'],
      intro:
        'Follow the red cabin from the top to the bottom. Watch the seat inside as the wheel turns.',
      parts: {
        crank: [
          'Crank',
          'One turn of the handle turns the axle once. The cabins travel in a wider circle.',
        ],
        'cabin-1': [
          'Cabin 1',
          'Compare the floor of the cabin with the base. The weight hangs below the pin. We leave out any swinging here.',
        ],
        rim: [
          'Spokes',
          'The spokes divide the wheel into eight equal segments. Turn it an eighth of a turn to bring up the next cabin.',
        ],
        stand: [
          'Front frame',
          'The two legs spread out below the axle. Watch the rivets at their feet as the wheel turns.',
        ],
        'front-rim': [
          'Front rim',
          'A pin connects the two rims above each cabin. The pin is supported at both ends.',
        ],
        axle: [
          'Axle',
          'The handle and wheel share an axle. It turns inside two fixed brass sleeves.',
        ],
        rear: [
          'Rear frame',
          'Look from the side. There is room between the frames for a cabin and its pin to pass.',
        ],
        base: [
          'Base',
          'The crank sticks out past the base. Two rows of feet keep the frame steady as you turn it.',
        ],
        'cabin-2': [
          'Cabin 2',
          'Compare the two pins above cabins 1 and 2. The gap between them holds steady.',
        ],
        'cabin-3': [
          'Cabin 3',
          'On the right, cabin 3 is about to rise. Half a turn later it will be on the left, moving down.',
        ],
        'cabin-4': [
          'Cabin 4',
          'Watch the narrow gaps on either side as the cabin passes between the frames.',
        ],
        'cabin-5': [
          'Cabin 5',
          'Draw a line between this pin and the pin on cabin 1. It runs through the axle.',
        ],
        'cabin-6': [
          'Cabin 6',
          'Reverse the crank a little. The sleeve on the roof can turn in either direction.',
        ],
        'cabin-7': [
          'Cabin 7',
          'Cabins 3 and 7 sit on opposite sides. If they weigh the same they balance each other.',
        ],
        'cabin-8': [
          'Cabin 8',
          'When cabin 8 reaches the top, cabin 1 is only an eighth of a turn away.',
        ],
      },
    },
    clothespin: {
      name: 'Clothespin',
      action: 'Squeeze',
      stages: ['Closed', 'Squeeze', 'Open', 'Let go', 'Closed'],
      intro:
        'Squeeze the handles on the right. Release and the wire spring closes the jaws on the left.',
      parts: {
        'upper-jaw': [
          'Upper jaw',
          'Press down on the right. The top jaw pivots around the coil and lifts on the left.',
        ],
        'lower-jaw': [
          'Lower jaw',
          'The lower arm turns the other way. The two grooves make room for a clothesline.',
        ],
        coil: [
          'Spring coil',
          'Squeezing winds up the spring. The two ends pull the jaws shut. Small changes in coil shape are omitted.',
        ],
        'upper-leg': [
          'Upper leg',
          'The wire runs from the back of the coil to a groove across the top jaw. The bend is simplified.',
        ],
        'lower-leg': [
          'Lower leg',
          'A hook under the lower arm pushes it up. The coil and both legs are one continuous piece of wire.',
        ],
      },
    },
    fan: {
      name: 'Swatch fan',
      action: 'One step',
      stages: ['Closed', '¼ open', 'Half open', '¾ open', 'Open'],
      intro:
        'Slide right to fan out the cards or left to close them. A real deck lets you turn one card at a time. Here all twelve move together.',
      parts: {
        'leaf-01': [
          'Indigo',
          'The cross in the top left is a registration mark. Printers use it to line up the inks. The indigo gets lighter towards the rivet.',
        ],
        cap: [
          'Brass cap',
          'The cap is wider than the hole, so the top card stays on the pin. Cutaway hides both the cap and the washer to reveal the pin.',
        ],
        'leaf-12': [
          'Carmine',
          'Turn the deck over. All twelve colours form a wheel on the back. Four lines below leave room to jot down the swatch numbers.',
        ],
        pin: [
          'Rivet pin',
          'All twelve cards turn around this pin. Each hole is a little wider than the pin. The flange at the back supports the last card.',
        ],
        'leaf-02': [
          'Ultramarine',
          'Close the deck. The first tab on the left reads 02. Open it again and see which card covers that tab.',
        ],
        'leaf-03': [
          'Lake blue',
          'At the halfway point, a thin white line separates lake blue from ultramarine.',
        ],
        'leaf-04': [
          'Peacock blue',
          'Look along the edge between 03 and 04. Peacock blue has a little more green in it than lake blue.',
        ],
        'leaf-05': [
          'Pine green',
          'Pine green is darker than its neighbours. Turn the deck over and look for the dark green tab.',
        ],
        'leaf-06': [
          'Grass green',
          'Pull the card out to see all four shades of green. The lightest one sits closest to the rivet.',
        ],
        'leaf-07': [
          'Yellow-green',
          'Cards 07, 08 and 09 use dark ink for their numbers. It stands out against these lighter colours.',
        ],
        'leaf-08': [
          'Gamboge',
          'Compare the cards on either side of this yellow. One leans towards green and the other towards orange.',
        ],
        'leaf-09': [
          'Tangerine',
          'Close the fan a little. The number at the tip travels much farther than the tab near the pin.',
        ],
        'leaf-10': [
          'Red-orange',
          'The numbers switch back to light ink at 10. Pull the card out to see how pink the palest shade looks.',
        ],
        'leaf-11': [
          'Vermilion',
          'Vermilion has more orange in it than carmine. Choose Explode to open a gap between the last two cards.',
        ],
        washer: [
          'Washer',
          'The washer sits between the cap and the indigo card. Small gaps between the cards make the layers easier to count from the side.',
        ],
      },
    },
    spinner: {
      name: 'Fidget spinner',
      action: 'Spin',
      stages: ['Start', '¼ turn', '½ turn', '¾ turn', 'One turn'],
      intro:
        'Follow the orange arrow around the rim. Choose Cutaway to see the bearing under the thumb cap.',
      parts: {
        rotor: [
          'Three-arm rotor',
          'Turn the rotor a third of a turn clockwise. The outline looks the same, but the orange arrow is now on the lower right.',
        ],
        weights: [
          'Brass weights',
          'The three rings have the same mass and sit at equal distances from the axle. Your finger has more leverage near the rim.',
        ],
        cap: [
          'Thumb cap',
          'Pinch the two caps with one hand. The little dot on the front cap stays still as the arms spin.',
        ],
        outer: [
          'Outer race',
          'The outer race fits into the rotor. In Cutaway, watch the line on its rim travel past the balls.',
        ],
        inner: [
          'Inner race and balls',
          'The inner race sits on the axle. The balls normally roll between the races. Here they stay in place for a closer look. The cage and curved grooves are omitted.',
        ],
        axle: [
          'Axle and back cap',
          'The axle runs through the inner race into a socket in the front cap. The axle and back cap are drawn as one piece.',
        ],
      },
    },
    binder: {
      name: 'Binder clip',
      action: 'Squeeze',
      stages: ['Closed', 'Squeeze', 'Open', 'Let go', 'Closed'],
      intro:
        'Turn the clip sideways. Squeeze the wire handles together and watch the jaws move apart.',
      parts: {
        'front-wire': [
          'Front handle',
          'The wire rests on the front fold. Press the loop in and the short ends below the fold pry the rolled edge out.',
        ],
        'front-jaw': [
          'Front jaw',
          'Follow the sloping sheet from the mouth to the spine. The model approximates bending by rotating the jaw about the fold.',
        ],
        'front-curl': [
          'Front curls',
          'The sheet curls into a socket at each end. Choose Cutaway to see the wire ends inside.',
        ],
        'back-wire': [
          'Rear handle',
          'Each handle rocks on its own fold. From the side, compare the distance travelled by the loop and the jaws.',
        ],
        'back-jaw': [
          'Rear jaw',
          'When you let go, the spring steel closes the jaws. In a real clip the two jaws and spine form a single sheet.',
        ],
        'back-curl': [
          'Rear curls',
          'The pins enter the curls from the sides. A little extra clearance makes the two materials easier to see.',
        ],
        spine: [
          'Spine',
          'The wire handles rest on these two rounded folds. The flat strip between them sets the depth of the stack the clip can hold.',
        ],
      },
    },
    pop: {
      name: 'Bubble board',
      intro:
        'Pop a few bubbles and turn the board over. You can press the same ones back from this side.',
      action: 'Pop',
      stages: ['Up', 'Flat', 'Inverted', 'Flat', 'Up'],
      parts: {
        'pop-01': [
          'Coral 1',
          'The top is rounded. Turn the board over and the same skin makes a hollow for a fingertip.',
        ],
        'pop-02': [
          'Coral 2',
          'The edge stays in its seat. Only the middle of the dome turns through the hole.',
        ],
        'pop-03': [
          'Coral 3',
          'Halfway through a press, the dome is lower but the opening is still the same width.',
        ],
        'pop-04': ['Coral 4', 'Look along the edge. The crown stands above the rim.'],
        'lip-01': [
          'Coral lips',
          'Each lip narrows at the middle to meet the edge of a dome. Pull the row out to see all four openings.',
        ],
        'pop-05': [
          'Apricot 1',
          'Sight across the rows. The apricot dome and the coral one behind it are the same height.',
        ],
        'pop-06': [
          'Apricot 2',
          'The centre travels furthest under your finger. The edge barely moves.',
        ],
        'pop-07': [
          'Apricot 3',
          'A short bridge of thicker material separates this bubble from the next opening.',
        ],
        'pop-08': [
          'Apricot 4',
          'Once the dome turns inside out, you can follow the inner curve to the bottom of the hollow.',
        ],
        'lip-02': [
          'Apricot lips',
          'Both sides have a rounded lip so you can press from either face.',
        ],
        'pop-09': [
          'Mint 1',
          'There is no backing plate. A finger on this side can push the bubble back again.',
        ],
        'pop-10': ['Mint 2', 'A real popper can stay inverted after you lift your finger.'],
        'pop-11': [
          'Mint 3',
          'In this model the skin flattens and flips. It leaves out the little folds in real silicone.',
        ],
        'pop-12': [
          'Mint 4',
          'Look from the side after pressing. A darker band runs just inside the lip.',
        ],
        'lip-03': [
          'Mint lips',
          'There is an open hole behind each lip. Nothing blocks the dome from turning through it.',
        ],
        'pop-13': [
          'Lake blue 1',
          'The blue row has the same curved section as the three rows above it.',
        ],
        'pop-14': [
          'Lake blue 2',
          'The skin bends as the dome passes through the board. Two arcs here trace its inside and outside surfaces.',
        ],
        'pop-15': [
          'Lake blue 3',
          'Turn the board around its upright axis. The blue row stays at the bottom, but left and right swap places.',
        ],
        'pop-16': [
          'Lake blue 4',
          'The frame curves around the last bubble. Its dome is the same size as the ones in the middle.',
        ],
        'lip-04': [
          'Lake blue lips',
          'Each ring sits against the wall of a hole, joining the thin skin to the thicker board.',
        ],
        upper: [
          'Upper plate',
          'Each of the sixteen holes goes right through the plate, leaving room for a dome to spring out on the other side.',
        ],
        lower: [
          'Lower plate',
          'A real board can be moulded in one piece. The model splits it in two to show the holes.',
        ],
        border: [
          'Rolled edge',
          'The rim is thicker than the flat plate. Grip it with one hand and press with the other.',
        ],
      },
    },
    counter: {
      name: 'Tally counter',
      intro: 'Press the red button to count one. Stop at 09 and watch both drums on the next press.',
      action: 'Count',
      stages: ['Ready', 'Press', 'Advance', 'Release', 'Return'],
      parts: {
        plunger: [
          'Count button',
          'A crossbar sits below the red button. Press down and its right end pushes the pawl.',
        ],
        ones: [
          'Ones drum',
          'Ten faces run round the drum. One tooth on the ratchet brings the next number into the window.',
        ],
        tens: [
          'Tens drum',
          'Watch 09 turn into 10. The tens drum steps once as the ones drum passes from 9 to 0. The carry gears are omitted.',
        ],
        pawl: [
          'Pawl',
          'The ratchet has ten teeth. As the button rises the tip steps out of the way, then slips behind the next tooth.',
        ],
        spring: [
          'Return spring',
          'The lower end rests on a bracket. Watch the gaps between turns narrow as the crossbar descends.',
        ],
        axle: [
          'Axle',
          'Both drums turn on this axle, but neither is fixed to the other. The side bearings support the ends.',
        ],
        reset: [
          'Reset knob',
          'The side knob returns both drums to 00. The cams and linkage behind it are left out of this model.',
        ],
        case: [
          'Housing',
          'The two sides hold the axle level. The pawl slides down through a guide on the right.',
        ],
        panel: [
          'Faceplate',
          'Only one number on each drum fits in the window. Try the cutaway to see which number comes next.',
        ],
      },
    },
    dial: {
      name: 'Rotary dial',
      intro:
        'Pick a number, turn the dial clockwise to the stop and let go. Compare how long 1 and 0 take to return.',
      action: 'Dial',
      stages: ['Ready', 'Turn', 'Stop', 'Return', 'Rest'],
      parts: {
        finger: [
          'Finger wheel',
          'The holes are 30 degrees apart. A finger in hole 1 moves one pitch before it reaches the stop. In hole 0 it travels ten pitches.',
        ],
        stop: [
          'Finger stop',
          'This metal strip is fixed to the housing. It catches your finger. Once you lift it, the wheel turns freely under the strip.',
        ],
        plate: [
          'Number plate',
          'The plate is fixed. As the finger wheel turns, its rim briefly covers the numbers underneath.',
        ],
        digits: [
          'Raised numerals',
          'Zero comes after nine. On a pulse dial, each digit is sent as a series of brief interruptions. Zero calls for ten.',
        ],
        badge: [
          'Centre cap',
          'The brass bezel holds the paper label. Follow the little handset to see how quickly the wheel returns.',
        ],
        body: [
          'Bakelite housing',
          'The rim supports the number plate. A rubber ring grips the table, and the recess in the middle leaves room for the spring and cam.',
        ],
        shaft: [
          'Spindle',
          'The wheel and cam turn on the same axis. The spindle passes through the centre of the spring into a bearing in the housing.',
        ],
        spring: [
          'Return spring',
          'The outer end catches on the housing and the inner end on the spindle. Turning the dial winds the spring. The illustration keeps its resting outline and omits the speed governor.',
        ],
        cam: [
          'Pulse cam',
          'On the way back, each 30-degree step lifts the contact spring once. The evenly spaced lobes illustrate the pulse spacing.',
        ],
        contact: [
          'Moving contact',
          'Pulses occur on the return stroke. Scrub the second half of the timeline to count the breaks. The leaf slides sideways to illustrate flexing.',
        ],
        roller: [
          'Follower',
          'Each returning lobe pushes the roller and opens the contacts. On the outward stroke this model lifts the roller clear in place of a one-way clutch.',
        ],
        pins: [
          'Contact supports',
          'Insulators hold the two leaves at their roots. Their tips move apart and back together during the return. The wiring below is omitted.',
        ],
      },
    },
    switches: {
      name: 'Toggle bank',
      intro:
        'Flip a lever down and check the lamp above it. Remove the panel to see the contact at the other end meet a metal tab.',
      action: 'Flip',
      stages: ['Up', 'Centre', 'Down', 'Centre', 'Up'],
      parts: {
        'lever-1': [
          'Red lever',
          'Push the wide end down. The red cap swings in a short arc around the cross pin.',
        ],
        'lever-2': [
          'Orange lever',
          'Three ribs run across the cap. They give your finger a grip as you push the lever past the centre.',
        ],
        'lever-3': [
          'Green lever',
          'Follow the copper contact inside the case. The green cap goes down while the contact on the other side of the pin goes up.',
        ],
        'lever-4': [
          'Blue lever',
          'The blue cap stays where you leave it. Two fixed angles stand in for the detent. Its spring is omitted.',
        ],
        'lamp-1': [
          'First lamp',
          'When the lever reaches the lower stop, the contact touches the upper tab and the first lamp lights.',
        ],
        'lamp-2': [
          'Second lamp',
          'Flip the second switch back. Its contact leaves the upper tab and the second lamp goes dark.',
        ],
        'lamp-3': [
          'Third lamp',
          'Each lamp follows just one lever. With the green cap down, the third lamp stays on while its neighbours change.',
        ],
        'lamp-4': [
          'Fourth lamp',
          'Two colours indicate the state of the lamp. The wiring is omitted and the model does not cast light.',
        ],
        collars: [
          'Trim rings',
          'The large rings surround the hinges. The small ones protect the lamps. Look inside a large ring to find the two supports for a pin.',
        ],
        pins: [
          'Pins and supports',
          'A pin passes through two supports and the barrel in each lever. A little clearance inside the bores lets the barrel turn.',
        ],
        contacts: [
          'Fixed contacts',
          'Each short arm can reach two brass tabs. Halfway through the stroke the contact has left one tab but has yet to meet the other.',
        ],
        board: [
          'Contact board',
          'The four sets of supports and tabs share this board. The short copper tracks show the routes to the lamps.',
        ],
        panel: [
          'Ivory panel',
          'Each round opening lines up with a lever. The dark strip groups the lamps in a row. Two short dashes mark each position.',
        ],
        body: [
          'Side rails',
          'The dark rails stand proud of the panel. Each opening clears the hinge so the whole faceplate can lift off.',
        ],
        tray: [
          'Base and feet',
          'Turn the box over. The soft feet keep the screws clear of the table. The four coloured bars match the lever caps.',
        ],
      },
    },
    pinwheel: {
      name: 'Pinwheel',
      intro:
        'Give a blade a flick. As the colours go round, see which pieces in the centre stay still.',
      action: 'Flick',
      stages: ['Start', '¼ turn', 'Half turn', '¾ turn', 'Full turn'],
      parts: {
        'blade-1': [
          'Vermilion blade',
          'Follow the long edge of the red sheet. Its corner folds back and tucks under the round washer.',
        ],
        'blade-2': [
          'Marigold blade',
          'Look from the side to see the curve. There is a pocket of air between the two layers of paper.',
        ],
        'blade-3': [
          'Jade blade',
          'All four sheets curl the same way. Air from the front pushes each curve in the same direction around the pin.',
        ],
        'blade-4': [
          'Indigo blade',
          'This wheel uses four separate sheets. Another way to make one at home is to cut in from the corners of a single square.',
        ],
        rotor: [
          'Hub',
          'The inner corners of the sheets sit between two round washers. Both washers turn with the centre sleeve.',
        ],
        cap: [
          'Pin head',
          'The head is wider than the hub opening. It holds the hub on the pin with a little space to spin.',
        ],
        axle: [
          'Pin',
          'The pin stays fixed to the handle. A little clearance inside the hub lets it turn.',
        ],
        spacer: [
          'Bead',
          'The bead spaces the wheel away from the stick. Watch the lowermost tip sweep past the wood.',
        ],
        stick: [
          'Handle',
          'The pin passes through a hole across the top of the stick. Hold the green end and turn the paper towards the breeze.',
        ],
      },
    },
    capsule: {
      name: 'Capsule machine',
      intro:
        'Turn the white handle and watch the cup. Pull the machine apart to trace the yellow capsule back to the drum.',
      action: 'Turn',
      stages: ['Ready', 'Catch', 'Drop', 'In the cup', 'Next'],
      parts: {
        dome: [
          'Globe',
          'The neck of the globe narrows above the drum. The capsules queue up at the opening.',
        ],
        lid: ['Lid', 'The brass nut holds down the red lid. Lift the lid to refill the globe.'],
        stock: [
          'Capsules',
          'The seam marks the join between two halves. The upper capsules stay still in this model so the exit is easy to follow.',
        ],
        housing: [
          'Body',
          'The red shell holds the globe over the drum. A shallow cup catches the capsule at the foot of the machine.',
        ],
        crank: [
          'Handle and shaft',
          'The grip drives the drum through the short steel shaft. Both make one full turn.',
        ],
        face: [
          'Bezel',
          'The ring stays fixed while the handle spins. The orange mark at the top gives you a reference point.',
        ],
        rotor: [
          'Drum',
          'The two pins leave room for one capsule. As the pocket turns downwards, the capsule drops into the chute.',
        ],
        chute: [
          'Chute',
          'The back of the chute sits higher than the front. The capsule rolls down the ramp into the cup.',
        ],
        prize: [
          'Yellow capsule',
          'Pause halfway to see the capsule leave the drum. The model replaces it after each turn.',
        ],
      },
    },
    roly: {
      name: 'Panda tumbler',
      intro: 'Hold the panda until it leans over, then let go.',
      action: 'Push',
      stages: ['Still', 'Tilt', 'Release', 'Swing', 'Still'],
      parts: {
        head: [
          'Panda head',
          'Hold the panda to one side. The ears and the patches round its eyes tilt with the head.',
        ],
        shell: [
          'Round shell',
          'As the body leans left, its point of contact rolls left along the desk.',
        ],
        weight: [
          'Ballast',
          'Leaning raises the heavy insert. Gravity brings it back down. Keyframes approximate the fading swings.',
        ],
        stand: ['Wooden tray', 'The tray stays still as the rounded shell rolls along the top.'],
      },
    },
    camera: {
      name: 'Rangefinder',
      intro: 'Press the red button and watch the six shutter blades.',
      action: 'Shoot',
      stages: ['Ready', 'Press', 'Open', 'Close', 'Reset'],
      parts: {
        release: [
          'Release',
          'A short stem sits below the red cap. The spring lifts the button when you let go.',
        ],
        barrel: [
          'Lens barrel',
          'Fine ribs give the barrel grip. Lift it away to see how the blades overlap.',
        ],
        finder: [
          'Finder',
          'This window is offset from the lens. At close range the two views differ.',
        ],
        'blade-1': [
          'Shutter blade 1',
          'The opening admits light. Sliding and scaling stand in for pivoting leaves and their drive.',
        ],
        'blade-2': [
          'Shutter blade 2',
          'A slight offset between adjacent leaves lets their tips meet at the centre.',
        ],
        'blade-3': ['Shutter blade 3', 'Hold the release to see this leaf withdraw behind the rim.'],
        'blade-4': ['Shutter blade 4', 'Look past the tip to see the blue glass behind the shutter.'],
        'blade-5': [
          'Shutter blade 5',
          'The leaves slide towards the centre when you release the button.',
        ],
        'blade-6': [
          'Shutter blade 6',
          'Six leaves move together. The cycle is slowed down and the drive ring is omitted.',
        ],
        glass: ['Rear element', 'The two pale marks suggest reflections. Refraction is omitted.'],
        spring: [
          'Return spring',
          'The lower coil is fixed to the top plate. The upper coil follows the release.',
        ],
        cover: [
          'Top plate',
          'The top plate holds the finder and the winding knob. A knurled rim gives your fingers a purchase.',
        ],
        body: ['Camera body', 'The ribbed grip places your index finger near the shutter button.'],
      },
    },
    joystick: {
      name: 'Arcade stick',
      intro: 'Turn the stick. Open the base to see which switch moves first.',
      action: 'Circle',
      stages: ['Right', 'Front', 'Left', 'Back', 'Right'],
      parts: {
        stick: ['Ball top', 'Move the red ball right and the short arm below the pivot swings left.'],
        'contact-1': [
          'Right plunger',
          'The white actuator slides into its housing when the short arm touches it.',
        ],
        'micro-1': ['Switch 1', 'Each switch faces the centre. Brass dots mark the mounting points.'],
        'contact-2': ['Front plunger', 'At a diagonal two adjacent plungers move together.'],
        'micro-2': ['Switch 2', 'Each switch faces the centre. Brass dots mark the mounting points.'],
        'contact-3': ['Left plunger', 'Push the ball to the right to move this left plunger.'],
        'micro-3': ['Switch 3', 'Each switch faces the centre. Brass dots mark the mounting points.'],
        'contact-4': [
          'Back plunger',
          'The plunger returns along a straight path. The leaf spring inside is omitted.',
        ],
        'micro-4': ['Switch 4', 'Each switch faces the centre. Brass dots mark the mounting points.'],
        plate: [
          'Direction plate',
          'Each arrow lines up with a switch. The shaft passes through the middle.',
        ],
        rim: ['Side wall', 'Switch to Cutaway to watch the bottom of the lever describe a circle.'],
        base: ['Base', 'The base supports four switches and rests on a rubber ring.'],
      },
    },
    hourglass: {
      name: 'Brass hourglass',
      intro: 'Turn the glass over. Follow the last trickle of sand, or loop it to keep it flowing.',
      action: 'Flip',
      stages: ['Ready', 'Flow', 'Turn', 'Flow', 'Return'],
      parts: {
        lid: [
          'Upper plate',
          'Three columns fasten to the plate. Turn the glass over and it becomes the base.',
        ],
        foot: [
          'Lower plate',
          'The two wooden plates are the same size so the glass stands on either end.',
        ],
        columns: [
          'Columns',
          'The three brass columns stand clear of the round bulbs. Look from the side to see the gap.',
        ],
        glass: [
          'Glass neck',
          'Both bulbs narrow to one opening. The sand has to pass through the neck.',
        ],
        'sand-a': [
          'First pile',
          'The rising pile is drawn as a cone. Its changing volume approximates the transfer of sand.',
        ],
        'sand-b': [
          'Second pile',
          'Turn the glass over and the piles swap roles. Individual grains are omitted.',
        ],
        stream: ['Sand stream', 'The stream gets shorter as the lower pile builds up.'],
      },
    },
    cradle: {
      name: 'Newton’s cradle',
      intro: 'Tap the left ball and watch the far end swing out.',
      action: 'Swing',
      stages: ['Left', 'Impact', 'Right', 'Impact', 'Left'],
      parts: {
        'ball-1': ['Left ball', 'The right end waits until the left ball hits its neighbour.'],
        'ball-2': [
          'Second ball',
          'Two angled strings meet at the brass cap. They keep each swing in one plane.',
        ],
        'ball-3': [
          'Centre ball',
          'Its neighbours touch both sides. The tiny compression at impact is omitted here.',
        ],
        'ball-4': [
          'Fourth ball',
          'During impact, force passes through the middle balls to the one at the end.',
        ],
        'ball-5': [
          'Right ball',
          'The right ball swings up, then comes back to start the next pass. The idealised swings keep the same height.',
        ],
        frame: [
          'Brass frame',
          'Each rail holds five strings. The two strings for a ball hang from opposite rails.',
        ],
        base: ['Base', 'Look from one side to see how much room there is under the row of balls.'],
      },
    },
    stamp: {
      name: 'Self-inking stamp',
      intro: 'Hold down the red top. Let go to see the star on the paper.',
      action: 'Stamp',
      stages: ['Ink', 'Flip', 'Print', 'Lift', 'Ink'],
      parts: {
        handle: [
          'Handle',
          'The red handle pulls both side arms down. The pins at their ends carry the die.',
        ],
        die: [
          'Turning die',
          'At rest the die faces the ink pad. The pins carry it through half a turn. The curved guide slots are omitted.',
        ],
        pad: ['Ink pad', 'The raised star touches the ink pad every time the die returns.'],
        frame: [
          'Guide frame',
          'The bridge holds the ink pad. Slots between the uprights leave room for the pins.',
        ],
        springs: [
          'Return springs',
          'Two springs compress under the handle. When released they lift the die back to the pad.',
        ],
        paper: [
          'Paper',
          'The star just meets the paper. The ink colour stays the same at every pressure.',
        ],
        mark: [
          'Imprint',
          'The rubber face leaves a star on the paper. The next cycle starts with a fresh sheet.',
        ],
      },
    },
    planet: {
      name: 'Orrery',
      intro:
        'Watch the little moon beside Earth. How many laps does it make in one trip around the Sun?',
      action: 'Orbit',
      stages: ['Start', 'Quarter', 'Half', 'Three quarters', 'Orbit'],
      parts: {
        base: [
          'Orbit scale',
          'Every third dot on the stationary brass ring is red. Use them to follow Earth round the Sun.',
        ],
        sun: [
          'Sun',
          'The Sun sits on the fixed central post. Sizes and distances are adjusted to make all three bodies visible.',
        ],
        arm: [
          'Long arm',
          'Look underneath. The longer end carries Earth while the brass ball counterbalances the arm.',
        ],
        earth: [
          'Earth',
          'The two arms meet on the short post below Earth. The green patches are simple orientation marks.',
        ],
        moon: [
          'Moon and short arm',
          'The short arm makes four turns relative to the base in one year on this model. The ratio is illustrative and its drive gears are omitted.',
        ],
      },
    },
    lock: {
      name: 'Spring padlock',
      intro: 'Hold the side button to pop the shackle up. Release to close.',
      action: 'Unlock',
      stages: ['Latched', 'Release', 'Up', 'Lower', 'Latch'],
      parts: {
        shackle: [
          'Shackle',
          'The long leg stays in the left guide. The short leg lifts clear of the body.',
        ],
        button: [
          'Release button',
          'Press the red button. It pushes the slider to the left in this cutaway demonstrator.',
        ],
        spring: [
          'Spring',
          'The lower end rests on the plate. The top lifts the long leg. The return stroke stands in for a hand pushing down.',
        ],
        latch: [
          'Latch',
          'The tip sits in a groove in the right leg. It moves aside before the shackle rises.',
        ],
        guides: [
          'Guides',
          'The rings guide both legs. The collar at the end of the long leg stops below the left guide.',
        ],
        back: [
          'Back plate',
          'The side bushing supports the button rod. The spring rests on the brass floor.',
        ],
        case: [
          'Brass case',
          'The front badge shows the outline of a keyhole. The key and cylinder are omitted.',
        ],
      },
    },
    lipstick: {
      name: 'Twist lipstick',
      intro: 'Twist the base and watch the colour rise above the brass sleeve.',
      action: 'Twist',
      stages: ['Closed', 'Lift', 'Half', 'Turn', 'Open'],
      parts: {
        base: [
          'Twist base',
          'The fluted edge is easy to grip. The gold stripe marks the turning angle.',
        ],
        wax: [
          'Lip colour',
          'The bottom of the colour stick sits in the carrier. Both move together. The tip has a rounded taper.',
        ],
        sleeve: [
          'Sleeve',
          'The brass sleeve hides the lower section of the stick. A small gap keeps the colour clear of the rim.',
        ],
        carrier: [
          'Carrier',
          'The side pin follows a spiral track. A straight slot prevents the cup rotating. The slot walls are omitted here.',
        ],
        helix: [
          'Spiral guide',
          'One turn raises the cup by one pitch. The fine wire traces the centre of the helical groove.',
        ],
        lid: ['Cap', 'The cap stands beside the tube. Retract the colour before replacing it.'],
      },
    },
    scissors: {
      name: 'Blunt scissors',
      intro: 'Squeeze the handles. Where do the cutting edges meet first?',
      action: 'Snip',
      stages: ['Open', 'Squeeze', 'Closed', 'Release', 'Open'],
      parts: {
        'upper-blade': [
          'Front blade',
          'The thick spine narrows towards the edge. The blades slide past each other.',
        ],
        'upper-grip': [
          'Green grip',
          'Lift this loop and the front tip on the other side swings down.',
        ],
        'lower-blade': [
          'Back blade',
          'The bright edges meet near the pivot first. Watch the crossing point travel towards the tips.',
        ],
        'lower-grip': [
          'Orange grip',
          'Follow the brass rivet towards the tip. Handle and blade turn together.',
        ],
        pivot: ['Pivot screw', 'The screw holds the blade pair together. Its thread is omitted.'],
      },
    },
    tape: {
      name: 'Tape measure',
      intro: 'Pull the tape to the right and follow the red mark on the reel.',
      action: 'Extend',
      stages: ['Home', 'Extend', 'Half', 'More', 'Full'],
      parts: {
        hook: [
          'End hook',
          'The bent end catches the edge of a table. Two rivets secure the tab to the tape.',
        ],
        shell: [
          'Case',
          'Rubber protects the corners. Remove the front shell to see the roll around the axle.',
        ],
        reel: [
          'Reel',
          'The reel turns anticlockwise as the tape moves right. Its effective radius stays fixed in this illustration.',
        ],
        axle: [
          'Axle',
          'The centre post stays fixed to the case. The red line on the dial turns with the tape.',
        ],
        web: [
          'Steel ribbon',
          'The ticks travel with the end hook. A straight strip joins the roll. The scale is illustrative.',
        ],
        ticks: [
          'Graduations',
          'The ticks stay equally spaced. In cutaway view the concealed markings are shown laid out flat.',
        ],
        numbers: [
          'Scale labels',
          'The labels run back from the hook, with five small divisions per step.',
        ],
      },
    },
    punch: {
      name: 'Hole punch',
      intro: 'Squeeze the handle and watch the paper dot fall.',
      action: 'Punch',
      stages: ['Ready', 'Press', 'Punch', 'Lift', 'Rest'],
      parts: {
        handle: [
          'Lever',
          'The handle pivots on the right. Its underside bears down on the roller at the left.',
        ],
        piston: [
          'Punch pin',
          'A guided punch drives a paper disc through the die. Its cutting edge is shown flat.',
        ],
        base: [
          'Base',
          'The die hole below the pin is slightly wider than the cutter, leaving room for the paper dot to drop.',
        ],
        guide: [
          'Guide sleeve',
          'The sleeve keeps the punch vertical. Its support leaves a slot for the sheet.',
        ],
        spring: [
          'Return spring',
          'A spring between the collar and sleeve returns the pin when the handle is released.',
        ],
        sheet: [
          'Sheet',
          'The sheet slides in from the front. When the pin lifts you can see the die below through the hole.',
        ],
        dot: [
          'Offcut',
          'The dot separates near the bottom of the stroke. Its fall is illustrative. Each cycle starts with a fresh sheet.',
        ],
      },
    },
    mokugyo: {
      name: 'Wooden fish',
      intro:
        'Tap the dome, then look from the front. A slot between two round holes opens into the hollow body.',
      action: 'Knock',
      stages: ['Lift', 'Drop', 'Tap', 'Bounce', 'Lift'],
      parts: {
        mallet: [
          'Mallet',
          'The rounded tip rebounds just after contact. Narrow grooves help the fingers grip the handle.',
        ],
        body: [
          'Dome',
          'The mallet strikes the curved wooden shell. Hide the dome to see the hollow space underneath.',
        ],
        belly: ['Belly', 'A small flat area under the belly rests on the centre of the cushion.'],
        slot: [
          'Sound slit',
          'The lips of the opening are joined at the back. A dark inset represents the shadow inside the slot.',
        ],
        handle: [
          'Handle',
          'Look behind the dome to see the gap under the handle. The curved ends join the two sides of the body.',
        ],
        cushion: [
          'Cushion',
          'The cushion compresses under the blow. The movement is exaggerated so it is visible from the side.',
        ],
      },
    },
  };
  scope.InsideToyEnglish = (id, model) => {
    const { parts, ...words } = copy[id];
    return {
      ...model,
      ...words,
      parts: model.parts.map((part) => {
        const [name, note] = parts[part.id];
        return { ...part, name, note };
      }),
    };
  };
})(globalThis);
