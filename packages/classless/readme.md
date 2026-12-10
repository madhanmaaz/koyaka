# koyaka-classless

Classless CSS for plain HTML. Write normal elements and they look good, with no classes and no JavaScript. It is part of [Koyaka](https://github.com/madhanmaaz/koyaka) and uses the same colors, radius and sizes.

It is one small stylesheet (about 19 KB, less when gzipped) with a dark theme by default and a light theme for people who prefer it.

## Usage

Add the stylesheet to your page with jsDelivr. Nothing else is needed.

```html
<link
    rel="stylesheet"
    href="https://cdn.jsdelivr.net/npm/koyaka-classless/dist/classless.css"
/>
```

Pin a version in production so a new release never changes your page by surprise.

```html
<link
    rel="stylesheet"
    href="https://cdn.jsdelivr.net/npm/koyaka-classless@1/dist/classless.css"
/>
```

A readable, unminified copy is at `https://cdn.jsdelivr.net/npm/koyaka-classless/dist/classless.css`.

### With npm

```bash
npm install koyaka-classless
```

```js
import "koyaka-classless/dist/classless.css";
```

If you use Sass, import the source instead:

```scss
@use "koyaka-classless/src/classless";
```

## A first page

```html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Hello</title>
        <link
            rel="stylesheet"
            href="https://cdn.jsdelivr.net/npm/koyaka-classless/dist/classless.css"
        />
    </head>
    <body>
        <header>
            <nav>
                <ul>
                    <li><a href="/" aria-current="page">Home</a></li>
                    <li><a href="/docs">Docs</a></li>
                </ul>
            </nav>
        </header>

        <main>
            <h1>Hello</h1>
            <p>This page has no classes.</p>
            <button>Get started</button>
        </main>

        <footer><small>Made with koyaka-classless</small></footer>
    </body>
</html>
```

A `header`, `main` and `footer` placed directly inside `body` become a centered column, 65rem wide, with a small margin on narrow screens.

## What is styled

All of these work with no classes.

Text: headings, paragraphs, links, `b`, `strong`, `small`, `mark`, `abbr`, `del`, `ins`, `sub`, `sup`, `q`, `cite`, `code`, `pre`, `kbd`, `samp`, `blockquote`, `hr`, lists and definition lists.

Media: `img`, `video`, `iframe`, `figure` and `figcaption`.

Layout: `section`, `nav`, and `article` and `aside`, which look like cards. An `article` can have its own `header` and `footer`, and they reach the edges of the card.

Forms: `label`, `fieldset`, `legend`, text-like inputs, `select`, `textarea`, file and color inputs, checkbox, radio, switch and range.

Buttons: `button`, `input` of type button, submit or reset, and any element with `role="button"`, such as a link.

Content: `table`, `details` and `summary`, `dialog`, `progress` and `meter`.

## Colors

Every color in Koyaka works as a plain class word: `primary`, `secondary`, `accent`, `neutral`, `info`, `success`, `warning` and `error`. Add one to a button, checkbox, radio, switch, range, progress, alert or badge to change its color. With no color word, primary is used.

```html
<button class="success">Save</button>
<progress class="warning" value="40" max="100"></progress>
<input type="checkbox" class="error" checked />
```

### Button styles

Buttons also take one of three styles: `outline`, `soft` or `ghost`. Combine a style with a color.

```html
<button class="outline">Outline</button>
<button class="soft success">Soft</button>
<button class="ghost info">Ghost</button>
```

A reset button is quiet by default, so `<input type="reset">` looks like a secondary action without a class.

## Switch, alert and badge

These three have no native element, so they use standard accessibility attributes.

A switch is a checkbox with `role="switch"`.

```html
<label><input type="checkbox" role="switch" checked /> Notifications</label>
```

An alert is any element with `role="alert"`. It is blue by default. Add a color word to change it.

```html
<div role="alert">Your changes were saved.</div>
<div role="alert" class="error">Something went wrong.</div>
```

A badge is any element with `role="status"`.

```html
<span role="status" class="success">Active</span>
```

## Forms

Put a checkbox or radio inside its label and the label becomes a row, with the control on the left.

```html
<form>
    <label for="email">Email</label>
    <input id="email" type="email" placeholder="you@example.com" />

    <label><input type="checkbox" /> Remember me</label>

    <button type="submit">Sign in</button>
</form>
```

To show an error, use `aria-invalid="true"` on the field. Browsers that support `:user-invalid` also show the error color after the user has typed something invalid.

```html
<input type="text" value="wrong" aria-invalid="true" />
```

A checkbox can be indeterminate. Set it in JavaScript with `checkbox.indeterminate = true`.

## Dark and light

By default the page is dark. If the visitor's system prefers light, the page switches to light on its own.

To choose a theme yourself, set `data-theme` on `html`. When `data-theme` is present, the automatic switch steps aside, so your theme always wins.

```html
<html data-theme="my-theme"></html>
```

## Customizing

Every color is a CSS variable on `:root`, so you can change them in your own stylesheet. Load yours after the library.

```css
:root {
    --primary: oklch(0.7 0.18 150);
    --primary-fg: oklch(0.2 0.05 150);
    --bg-100: oklch(0.15 0 0);
}
```

The page colors are `--bg-100` to `--bg-400` (from the page to raised surfaces), `--fg` and `--fg-alt`. Each color word has a color and a matching text color, for example `--success` and `--success-fg`.

The library keeps its selectors light, and many of them have zero specificity, so a class of your own on any element will override it without `!important`.

## Using it with Koyaka

Koyaka components and classless can live on the same page. Both read the same color variables, so a theme you set for one applies to the other.

## Browser support

It targets current evergreen browsers. It uses `oklch()`, `color-mix()`, `:has()` and `:where()`. Older browsers that lack them will fall back to the browser's own look for the parts they cannot read.

## Building from source

From the root of the Koyaka repository:

```bash
npm run build:classless
```

This writes `classless.css` and `classless.css` to `packages/classless/dist`. To rebuild while you edit:

```bash
npm run dev:classless
```

## License

MIT, Madhan (Madhanmaaz).
