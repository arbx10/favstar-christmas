# FREE FOREVER page: scope

Read from the code on 28 Dec 2026. Update this file when the code changes.

## What it does and who uses it

- One static page that lists 28 free skills and apps, with download links.
- This copy also serves the live MUKT app pages and the NODO demo.
- Users: anyone in the places named in the README.

## Stack and hosting

- Plain HTML and CSS. The listing page has no JavaScript.
- Pages in `apps/` and `nodo-demo/` use JavaScript, some with WebAssembly.
- GitHub Pages hosts it at <https://arbx10.github.io/favstar-christmas/>.
- The main address is <https://aestrogreen.github.io/>, from a separate repo.
- This page names that address as the original, for search engines and share cards.

## Data it stores

- The page stores nothing. It has no cookies, trackers or forms that send data.
- The apps keep changes in memory. Exports save to your own device.
- GitHub can log visits, as any web host can.

## Logins, payments and outside APIs

- Logins: none.
- Payments: none.
- Outside APIs: none. Links lead to GitHub, LinkedIn and X.

## What worries us most

- The page links to files in other repos. A rename there breaks a link here.
- Two copies of this page exist, so one can fall behind the other.
- App pages here are copies. A fix in MUKT needs copying across.
- This repo's name is part of the address, so a rename breaks shared links.

## What users should not touch

- The security policy tag in `index.html`. It blocks scripts, forms and outside files.
- `.nojekyll`. It tells GitHub Pages to serve the files as they are.
- The font files and `UBUNTU-LICENCE.txt`. They must stay together.
- App pages in `apps/`. Change them in MUKT first, then copy them here.
- `apps/index.html` lives only here, so edit it here.
- Files in `nodo-demo/`. Change them in the NODO repo first.
