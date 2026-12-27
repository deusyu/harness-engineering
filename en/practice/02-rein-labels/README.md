---
description: "Why did four labels overlap a curve? See how we set a minimum gap, checked it in SVG and measured the result in the browser."
sourceHash: "8fbb1c87d7dbb6e72bc505d7a23a3f1fc0541e93fb3d68da99485ed54d314185"
---

# Why did the labels keep crossing the curve in the reins diagram?

> This account of [PR #33 (in Chinese)](https://github.com/deusyu/harness-engineering/pull/33) follows the [version merged on November 23, 2026](https://github.com/deusyu/harness-engineering/commit/e5cb576f925bc19dc7442cc82878679d0d5e819c). The measurements below refer to the homepage and slide deck as they stood then.

A curve runs from the lower left of the homepage diagram to the upper right. Four labels follow it. Translated from the original Chinese, they read “Human,” “AGENTS.md,” “Custom linter” and “CI feedback loop.” Before the fix, the curve intersected the bounding boxes of all four labels at every desktop and tablet width we tested in the browser.

Moving the text a little to the right could still leave the line running through it. With the labels above and to the right of the dots, the text and the curve extended in the same direction. A different font could change the width of the text and bring the problem back.

## Start with a placement rule

Place each label below and to the right of its dot so the curve passes above the text. We moved the starting label, “Human / Set limits · Steer,” below its anchor. The endpoint was the exception. “Agent / As agreed” went above the arrowhead.

While editing `HomeArchive.vue`, we found that the centers of three dots were off the curve by 7.2, 5.1 and 0.3 units, respectively. We kept each x-coordinate and calculated the corresponding y-coordinate from the curve to put the centers back on it. To make room for the starting label, we increased the height of the SVG `viewBox` from 250 to 266.

We also outlined the letters in the page background color. With `paint-order: stroke`, the browser draws the outline first and fills in the letters afterward. The color comes from `--he-paper`, so it follows the light or dark theme. Even if the browser switches to a fallback font, the outline masks the line behind the text.

## How do we keep the gap on the next edit?

Run the check from the repository root.

```sh
npm run docs:verify:rein
```

The [check script](../../../scripts/verify-rein-labels.mjs) we added at the time reads the SVG and font sizes from the component and the labels from `home-copy.mjs`. It samples points along the curve and arrowhead. To estimate each label’s bounding box conservatively, it allows 1em per Chinese, Japanese or Korean character and 0.66em per ASCII character, then adds letter spacing. We included the check in the `docs-build` workflow.

- Each label must clear the edge of the stroke by at least 6 units.
- The center of each dot must be within 1.5 units of the curve.
- Labels must stay inside the `viewBox` without overlapping each other.

On the old diagram, the check flagged all four labels that crossed the curve. Two of the three dot centers were outside the tolerance. After the fix, the gaps for the seven pieces of text, from start to finish, were 12.0, 33.4, 10.3, 10.9, 11.4, 27.0 and 10.2 units. All the dot centers lay on the curve.

## Is there still enough room after rendering?

The script estimates text widths. A browser can measure the rendered text directly. In Chromium, we used `getBBox` to get each text element’s bounding box and `getPointAtLength` to sample the path. Both distance columns below use SVG `viewBox` units.

| Viewport width (px) | Minimum gap from label to curve | Dot center offset |
|---|---:|---:|
| 1440 | 9.8 | ≤ 0.3 |
| 1024 | 10.8 | ≤ 0.3 |
| 768 | 9.8 | ≤ 0.3 |
| 641 | 10.4 | ≤ 0.3 |
| 390 / 320 | At the time, the homepage hid the diagram at widths ≤ 640px | — |

## Where else did the same curve appear?

The three labels on the slide deck cover were already below and to the right of their dots. We only had to move the starting text box from `(138, 461)` to `(136, 473)`. We exported a new 1600 × 900 cover from the updated source file, keeping the original Chinese caption “档案快照 · 2026-08” (archive snapshot). On the exported image, the labels cleared the curve by 7.8–9.5 pixels, and the centers of the dots were at most 1.2 pixels off the curve.

The PowerPoint download was unavailable at the time. In the archived `deck.pptx`, only the coordinates of the text box on the first slide changed. The other 59 parts were byte-for-byte identical, the fades were intact, and the ZIP integrity check passed. We couldn’t render the PPTX to check it because LibreOffice wasn’t installed locally. We also checked the other nine slides and the poster and found no text crossing the line.

We laid out the two social sharing images separately at 1200 × 630 and 1280 × 640. We removed the date and added no padding. The measured gaps were 7.4–9.5 pixels. One of the images, `public/og.png`, was handled separately in [PR #31 (in Chinese)](https://github.com/deusyu/harness-engineering/pull/31).

[Try the reins diagram lab](../../concepts/02-mechanical-enforcement.md#rein-lab). Lower the minimum gap, then move the label past the edge of the canvas. Which error slips through?
