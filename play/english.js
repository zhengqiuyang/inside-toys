/* Only editorial text is localized. The source geometry stays shared across languages. */
(function (scope) {
  'use strict';
  const copy = {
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
