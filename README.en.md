# Inside · 拆开看

A 3D toy box with nine working models. Turn the crank to make the wooden bird peck, then choose **Explode** to see the roller under its tail.

[Download Inside](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/Inside.html) · [中文](README.md) · [Model skill](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/inside-explainer.zip) · [Roadmap](ROADMAP.md#english) · [Contributing](CONTRIBUTING.md)

![Pecking bird with a hand crank and a tray of four toys](images/play.png)

## Run locally

Save `Inside.html` to your computer. Open it in a browser, select **EN** and click the spinning top in the header. Turn the orange dial or press Space. All models, scripts and fonts are local.

To work from source, download and extract the repository or clone it. Open `index.html` from the extracted folder. On GitHub, HTML links show the source.

```sh
git clone https://github.com/zhengqiuyang/inside-toys.git
cd inside-toys
```

If local files are restricted, serve the root folder on loopback.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open `http://127.0.0.1:8000/`. Sound starts off. Use the orange button, a touch screen or the keyboard. All nine exhibits are available in Chinese and English.

![A click pen in section with its spring, refill, cam and plunger labelled](images/inside.png)

| Object | Try this |
| --- | --- |
| Click pen | Choose Close-up, set the speed to 0.25× and compare two releases. |
| Planetary gears | Drag around the rim of the dial. Follow the black dot on a brass gear. |
| Lens iris | Change the aperture one stop at a time. Look at the pin slots in Cutaway. |
| Key switch | Find the instant when the contacts touch. How much travel is left? |
| Rocker switch | Look at the copper blade as you press the opposite end. |

Select **Explode** to pull a single part out of the assembly. Let go to return it. **Focus** hides the reading panel. The camera button saves a transparent PNG at the current angle.

## Play

Choose the spinning top in the header. Turn the handle of the [wooden bird](index.html#play-bird) and watch its beak tap the mushroom. The [Ferris wheel](index.html#play-wheel), [desk bell](index.html#play-bell) and [clothespin](index.html#play-clothespin) are in the bottom tray. Switch toys with 1–4, choose **Explode** to see the mechanism or press Escape to leave.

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
- Full interaction needs WebGL. Without WebGL, all nine exhibits have stills and all models have a parts list. With reduced motion on, a click advances the bird or the wheel by a quarter turn. You can still drag the dial for finer control. Looping starts only on request.

## Fold a paper copy

Use **Zine** to make a new OneSheet project for any object, including an imported model. It includes seven local renders and editable captions. Long notes are abridged and up to four parts receive individual plates.

The hand-composed pen edition includes a separate comparison of the guide slots. Print the [A4 sheet](print/pen-a4.pdf) in landscape at actual size, single-sided. Cut the middle red line and follow the [folding steps](print/README.md). The [reader PDF](print/pen-reader.pdf) is in page order. The [OneSheet project](print/pen.onesheet.json) has all eight illustrations embedded. Text is in Chinese.

## License

Original code, models and text are under [MIT](LICENSE). [Three.js](vendor/three-LICENSE.txt), [fonts](fonts/README.md) and the [booklet fonts](print/README.md) carry their own notices. Dimensions and timings are illustrative.
