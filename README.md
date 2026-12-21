# UltraWide for Steam

Got a 4K or ultrawide monitor? Tired of Steam looking like it was made for a phone? Me too.

**UltraWide for Steam** is a Millennium theme that makes better use of all that extra screen space without trying to turn Steam into something completely different.

The goal is simple: keep the familiar Steam look and feel, but make the Store actually feel at home on ultrawide and high-resolution displays.

UltraWide is also designed to adapt dynamically to different window sizes and resolutions. You do not need to run Steam at one exact resolution for the theme to work.

![UltraWide Store homepage](assets/screenshots/homepage.png)

## What UltraWide changes

UltraWide currently focuses on the parts of the Steam Store that benefit the most from having extra screen space:

- The main Steam Store homepage
- Individual game Store pages

The Store homepage expands to make better use of the space available, while game pages become wider and more spacious instead of leaving large areas of the screen unused.

The layout adjusts dynamically as the Steam window changes size, so it can work across a range of ultrawide, 4K, and other high-resolution setups.

Homepage shelves and their immediate native wrappers use the width of their assigned column, including wrappers used during seasonal sales. Empty account sections release their reserved space and expand again when Steam inserts game capsules.

The Steam Library already works pretty well on larger displays, so UltraWide intentionally leaves it alone.

Not every Steam page has been redesigned yet. Category pages, discovery pages, Community pages, and some other parts of Steam will still use their normal layout.

Support for more pages may be added over time.

## Features

- A wider Steam Store designed for ultrawide and high-resolution displays.
- Dynamic layouts that adapt to different window sizes and resolutions.
- Two homepage columns from 1901 CSS pixels and three from 3001. The recommendation feed can use a fourth column from 4200 CSS pixels.
- Recommendations load as you scroll. Related strips share a tile, and artwork has reserved space while it downloads.
- Back returns you to the selected game in a cached feed, including after resizing the window.
- Larger and more spacious individual game pages.
- Purchase options kept neatly together on the right side of game pages.
- Customer reviews displayed directly on the game page instead of being squeezed into a small section.
- Review filters stay visible while you browse reviews.
- Load more reviews without leaving the game page.
- Steam's normal full Reviews page is still available whenever you want it.
- Steam's built-in review graph remains fully functional.
- Normal Steam page scrolling still works as expected.
- Designed to keep as much of Steam's original look and behavior as possible.

![UltraWide individual game page](assets/screenshots/app-page.png)

## Designed to still feel like Steam

UltraWide isn't meant to completely reskin Steam.

I like Steam's existing design — I just don't like how much empty space it wastes on a large monitor.

The idea behind UltraWide is to take the Steam Store you already know and make it feel like it was actually designed for modern ultrawide and high-resolution displays.

The layout is dynamic rather than being built around one specific monitor resolution, so resizing the Steam window or using a different large display does not mean you need a different version of the theme.

Wherever possible, UltraWide also keeps Steam's normal buttons, menus, reviews, controls, and other features instead of replacing them with custom versions.

## Installation

### Install through Millennium

UltraWide is available directly through Millennium.

You can install it from the official theme page:

[**Install UltraWide on Millennium**](https://steambrew.app/theme/wCiYCoLDv2QwZA6taI6m)

Once installed, enable **UltraWide** in Millennium and reload Steam.

### Manual installation

If you prefer to install the theme manually, place the **UltraWide** folder in your Millennium themes directory.

On a normal Windows Steam installation, that is:

```text
C:\Program Files (x86)\Steam\millennium\themes\UltraWide
```

Then enable **UltraWide** through Millennium and reload Steam.

## What isn't redesigned yet

UltraWide currently concentrates on the main Store experience.

Some parts of Steam will still look completely normal, including:

- Many Store category and discovery pages
- Some special Store pages
- Steam Community pages
- Other less commonly used Steam pages

That's intentional.

Steam has a huge number of different page layouts, and I'd rather add support for them carefully than make broad changes that accidentally break something.

## Requirements

- [Millennium](https://steambrew.app/)
- Steam desktop client
- An ultrawide or high-resolution display is recommended

UltraWide is designed to scale with the space available, so there is no single required resolution.

It is most useful on displays where the normal Steam Store leaves a lot of unused space.

## Homepage settings

Open UltraWide’s theme settings in Millennium and select **Store homepage**.

| Setting | Default | Effect |
| --- | --- | --- |
| Four-column recommendations | On | Adds a fourth feed column at 4200 CSS pixels. Upper shelves keep their existing layout. |
| Compact seasonal banners | On | Shortens the seasonal banner and reduces the size of the promotion beneath Featured on wide windows. |
| Measure recommendation loading | Off | Adds a timing panel. Enable before opening the signed-in homepage. Scroll normally, open **Timings** to see the samples, or select **Save report** to export local JSON. |

The report samples new batches 5, 25 and 50. The panel finishes early if Steam runs out of recommendations. Cached batches do not count as new requests. The report contains timing and viewport measurements. The theme sends nothing to a server.

The breakpoints use the Store window’s width in CSS pixels. Display scaling and Steam zoom affect how many columns fit.

## Troubleshooting

### Store is black when first loading

Very occasionally, the Steam Store may appear as a black page the first time UltraWide is enabled or after Steam has been restarted.

If that happens:

- Switch to your **Library** and then back to the **Store**, or
- Wait a few seconds and let the Store finish loading.

Once the Store has loaded normally, it should generally continue working normally.

I'm still investigating this and will continue improving the startup behavior in future versions.

## Repository files

For anyone interested in modifying or contributing to UltraWide:

```text
UltraWide/
├── skin.json
├── home.css
├── home.js
├── options/
├── webkit.css
├── webkit.js
├── README.md
├── CHANGELOG.md
├── LICENSE
└── assets/
    └── screenshots/
```

The CSS files handle the appearance of the Store, while the JavaScript files handle the additional page behavior.

## Contributors

- **guyonphone** — Creator and maintainer.
- **[OpenAI Codex](https://github.com/codex)** — AI-assisted development, troubleshooting, and testing.
