# Inside · 拆开看

**[Play in your browser](https://zhengqiuyang.github.io/inside-toys/?lang=en)** · [Take apart a pen](https://zhengqiuyang.github.io/inside-toys/?lang=en#pen) · [Download for offline use](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/Inside.html) · [中文](README.md)

Tap the [wooden fish](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-mokugyo) with your mouse, finger or space bar. Tap **Warm** to cycle through Deep and Bright. The first knock makes a sound unless you mute it with the speaker button.

[![Choose from 31 objects](images/picker.png)](https://zhengqiuyang.github.io/inside-toys/?lang=en)

## 26 desk toys

| Pick a group | Open a toy |
| --- | --- |
| Tap and press | [Wooden fish](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-mokugyo) · [Desk bell](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-bell) · [Tally counter](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-counter) · [Bubble board](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-pop) |
| Flick and flip | [Rotary dial](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-dial) · [Toggle bank](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-switches) · [Arcade stick](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-joystick) · [Fidget spinner](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-spinner) · [Paper pinwheel](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-pinwheel) |
| Toy shelf | [Ferris wheel](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-wheel) · [Pecking bird](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-bird) · [Panda tumbler](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-roly) · [Capsule machine](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-capsule) |
| Desk curios | [Hourglass](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-hourglass) · [Newton’s cradle](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-cradle) · [Orrery](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-planet) · [Swatch fan](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-fan) |
| Buttons and levers | [Rangefinder](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-camera) · [Self-inking stamp](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-stamp) · [Hole punch](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-punch) · [Padlock](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-lock) |
| Everyday tools | [Tape measure](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-tape) · [Scissors](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-scissors) · [Lipstick](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-lipstick) · [Clothespin](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-clothespin) · [Binder clip](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-binder) |

[![Turn the crank to make the bird peck](images/play.png)](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-bird)

## Inside the mechanism

| Object | Try this |
| --- | --- |
| [Click pen](https://zhengqiuyang.github.io/inside-toys/?lang=en#pen) | Choose Close-up, set the speed to 0.25× and compare two releases. |
| [Planetary gears](https://zhengqiuyang.github.io/inside-toys/?lang=en#gears) | Drag around the rim of the dial. Follow the black dot on a brass gear. |
| [Lens iris](https://zhengqiuyang.github.io/inside-toys/?lang=en#iris) | Change the aperture one stop at a time. Look at the pin slots in Cutaway. |
| [Key switch](https://zhengqiuyang.github.io/inside-toys/?lang=en#switch) | Find the instant when the contacts touch. How much travel is left? |
| [Rocker switch](https://zhengqiuyang.github.io/inside-toys/?lang=en#rocker) | Look at the copper blade as you press the opposite end. |

Select **Explode** to pull a single part out of the assembly. Let go to return it. **Focus** hides the reading panel. The camera button saves a transparent PNG at the current angle.

[![A click pen in section with its spring, refill, cam and plunger labelled](images/inside.png)](https://zhengqiuyang.github.io/inside-toys/?lang=en#pen)

## Run locally

Save [Inside.html](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/Inside.html) and open it in your browser. Select **EN** for English. All 31 models work offline.

To work from source, open `index.html` in the extracted repository or clone it first.

```sh
git clone https://github.com/zhengqiuyang/inside-toys.git
cd inside-toys
```

If local files are restricted, serve the root folder on loopback.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`.

[Model skill](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/inside-explainer.zip) · [Model checks](docs/review-model.md) · [Roadmap](ROADMAP.md#english) · [Contributing](CONTRIBUTING.md)

## Play

Press **G** for the shelf, **/** to search and **Enter** to open the first match. Select the star on a card to save it. Stars and recent toys stay in your browser. Use the toy box to back up painted copies.

**My stats** lists each toy you played and how many times. Tap a row to play again. A shared device has four player slots with separate counts. Stars, recent toys and the toy box are shared. You can pause tracking or clear one player's counts. Clear on the wooden fish resets only the current run.

Each manual press or drag counts once. A swipe counts each bubble or lever once. Autoplay, camera changes, tone previews and imported models are excluded. Counts stay in this browser and disappear if you clear site data. Single-toy exports contain no player history.

Open the [pecking bird](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-bird). Turn the orange dial or press Space. Keys 1–9, 0, `[` and `]` select the first twelve toys in the tray. Press **G** to browse the full collection.

- **Rangefinder** · Hold the red button and watch six leaves open inside the lens.
- **Self-inking stamp** · Slow the action down to see the star turn over before it touches the paper.
- **Rotary dial** · Tap a number or drag its hole to the stop. Compare the return times for 1 and 0.
- **Toggle bank** · Each lever has its own lamp. Swipe across the row to flip all four.
- **Paper pinwheel** · Flick a blade and watch the wheel coast. Tap the rivet to stop.
- **Bubble board** · Swipe a row. Each bubble flips once per gesture. Lift and swipe again to reverse it. Space pops the next bubble and resets a full board.
- **Tally counter** · Hold the red button to count once. After 99 the drums roll to 00. Tap the brass knob to clear.
- **Swatch fan** · Slide right to spread the twelve cards, left to read the numbered tabs. Drag the background to see the colour wheel on the back.
- **Fidget spinner** · Flick the rim either way and let it coast. Tap to stop. With reduced motion on, press the dial for a quarter turn.
- **Binder clip** · Hold the wire handles together and watch the jaws open. Release to snap them shut.

Press **F** to hide the controls. Press **Esc** to return.

Open **Toy box** to keep a named copy with its colours. You can undo the last removal until you close the box. Back up the box before switching browsers or closing a session without storage. Imports append copies and number duplicate names. The limit is 100 toys or 16 MiB per box. Counts and bubble positions are temporary.

To see the striker at work, open the [desk bell](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-bell), choose **Explode**, switch to **Cutaway** and press the plunger. Sound starts off.

Choose **Paint**, pick a part and select one of its swatches. This works with your own imported models too. Use **Save as** before reloading.

- **Offline viewer** gives a friend the current model and its interactive viewer in a single HTML file.
- **Editable model** saves an `.inside.json` file. Drop it back into Inside to edit again. Identical colors on the same part share a swatch on reimport.
- **Make an eight-page zine** renders the new colors for editing and printing in OneSheet.

## Make a model

The [inside-explainer skill](skills/inside-explainer/SKILL.md) works with assistants that support SKILL.md. Use the complete skill folder, or point your assistant to the file in this repository. For example, ask “Use $inside-explainer to make an interactive clothespin. I'd like to hold the jaws open and see the spring.”

You can also edit the [clothespin](examples/clothespin.inside.json) or [key switch](skills/inside-explainer/assets/example.inside.json) directly. Drop the JSON file into the page. The viewer keeps it in memory until you reload. Use Node.js 18+ to validate and build a single offline HTML page.

```sh
node skills/inside-explainer/scripts/build.cjs examples/clothespin.inside.json --check
node skills/inside-explainer/scripts/inspect.cjs examples/clothespin.inside.json
node skills/inside-explainer/scripts/build.cjs examples/clothespin.inside.json clothespin.html
```

Pick a new output filename. A standalone model also offers its JSON file under Sources. Each model can contain up to 32 parts and 180 primitives within 512 KiB. Authored text stays in its original language. See the [format reference in Chinese](skills/inside-explainer/references/format.md) for dimensions, pivots and keyframes.

## Keyboard and display

- Focus the canvas with Tab. Use arrow keys to orbit, Shift + arrows to pull the selected part in Explode, and Space to operate.
- Use + and − to zoom. R resets the view. F toggles Focus. Esc leaves Focus or closes a dialog.
- Full interaction needs WebGL. Without WebGL, all 31 exhibits have stills and all models have a parts list. With reduced motion on, a click advances the bird, wheel or spinner by a quarter turn. You can still drag the dial for finer control. Looping starts only on request.

## Fold a paper copy

Use **Zine** to make a new OneSheet project for any object, including an imported model. It includes seven local renders and editable captions. Long notes are abridged and up to four parts receive individual plates.

The hand-composed pen edition includes a separate comparison of the guide slots. Print the [A4 sheet](print/pen-a4.pdf) in landscape at actual size, single-sided. Cut the middle red line and follow the [folding steps](print/README.md). The [reader PDF](print/pen-reader.pdf) is in page order. The [OneSheet project](print/pen.onesheet.json) has all eight illustrations embedded. Text is in Chinese.

## License

Original code, models and text are under [MIT](LICENSE). [Three.js](vendor/three-LICENSE.txt), [fonts](fonts/README.md) and the [booklet fonts](print/README.md) carry their own notices. Dimensions and timings are illustrative.
