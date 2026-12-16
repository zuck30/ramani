<div align="center">
  <img src="assets/ramani-wordmark-dark.png#gh-light-mode-only" alt="ramani" width="420">
  <img src="assets/ramani-wordmark-light.png#gh-dark-mode-only" alt="ramani" width="420">
  <br><br>
  <a href="https://zuck30.github.io/ramani/"><img src="assets/nav-logo.png#gh-light-mode-only" alt="ramani" width="96"></a>
  <a href="https://zuck30.github.io/ramani/"><img src="assets/nav-logo-light.png#gh-dark-mode-only" alt="ramani" width="96"></a>
</div>

[![deploy](https://img.shields.io/badge/deploy-github%20pages-black)](https://github.com/zuck30/ramani/actions/workflows/jekyll.yml)
[![website](https://img.shields.io/website?url=https%3A%2F%2Fzuck30.github.io%2Framani%2F&label=website)](https://zuck30.github.io/ramani/)
[![jekyll](https://img.shields.io/badge/jekyll-3.9-cc0000?logo=jekyll&logoColor=white)](https://jekyllrb.com/)
[![ruby](https://img.shields.io/badge/ruby-3.x%20%7C%204.x-cc342d?logo=ruby&logoColor=white)](https://www.ruby-lang.org/)
[![links](https://img.shields.io/badge/links-660-161616)](data/links.json)
[![email](https://img.shields.io/badge/email-mwalyangashadrack%40gmail.com-3b5cf6)](mailto:mwalyangashadrack@gmail.com)
[![license](https://img.shields.io/badge/license-mit-black)](LICENSE)
[![prs welcome](https://img.shields.io/badge/prs-welcome-black)](CONTRIBUTION.md)

## a map of the good, unsloppy, tasteful web: landing pages, saas dashboards, fintech, portfolios, developer tools, and sites across global, africa and tanzania.

visit the [website](https://zuck30.github.io/ramani/) or browse the [tags](https://zuck30.github.io/ramani/tags/)

<p align="center">
  <a href="https://zuck30.github.io/ramani/">
    <img src="assets/ramani-2.png?v=a6493d86" alt="ramani, a map of the good, unsloppy, tasteful web" width="800">
  </a>
</p>

**660 links**, last updated 2026-12-16

> the link tables below are generated from [data/links.json](data/links.json). edit that file, not the tables.

see [coding style](CODINGSTYLE.md) for the design language and code conventions.

## getting started

ramani is a static [jekyll](https://jekyllrb.com/) site backed by a single json data file. there is no database and no application server: the browser only loads html, one stylesheet and a few small vanilla-js scripts for search, filtering and the command palette. the same data is published as static json and plain text for agents.

## why jekyll and ruby?

- **github pages builds it natively.** pushing to `main` runs jekyll in github actions and publishes the result, so hosting is free and requires no server.
- **liquid keeps content and layout separate.** `data/links.json` is the only place links live; the home page, tag page and readme are all rendered from it.
- **ruby is build-time only.** the language choice is about a mature static-site toolchain, not runtime dependencies. visitors download plain html, css and a few lines of javascript.
- **it stays small and fast.** no bundler, hydration, cdn runtime or database means fast loads and easy long-term maintenance.

## requirements

- ruby 3.0+ and bundler (`gem install bundler`). ruby 4 works through the included compatibility shim.
- node.js 20+ for the cli, mcp server, validation and generation. there are no npm dependencies.

## run it locally

```bash
bundle install
RUBYOPT="-r./scripts/ruby4-compat.rb" bundle exec jekyll serve --baseurl "" --port 4000
```

open **[localhost](http://localhost:4000)**: the development server runs on **port 4000** by default. `--baseurl ""` drops the production `/ramani` prefix so local asset urls resolve.

if jekyll stops with `cannot load such file -- webrick` (ruby 3+ no longer ships it), install it once:

```bash
gem install webrick
```

or build the site and serve the output with any static server:

```bash
RUBYOPT="-r./scripts/ruby4-compat.rb" bundle exec jekyll build --baseurl ""
python3 -m http.server 4000 --directory _site
```

## add a link

1. add an object to [data/links.json](data/links.json):

```json
{
  "url": "https://example.com",
  "title": "example",
  "why": "one line on what makes it worth keeping.",
  "tags": ["minimal", "saas"],
  "category": "landing-pages",
  "added": "2026-11-19",
  "favorite": false
}
```

2. validate the data and regenerate the readme and static api:

```bash
node scripts/validate.js
node scripts/build-api.js
node scripts/build-readme.js
```

optional fields are `screenshot`, `palette`, `stack`, `fonts` and `region`. add them only when they are accurate.

3. commit the data and every regenerated file, then push to `main`. github actions builds and deploys the site automatically.

for a one-off suggestion, the [submit a link form](https://github.com/zuck30/ramani/issues/new?template=submit-a-link.yml) is enough.

## for agents

the map is also a machine-readable dataset. every surface is static, versioned in git and free of auth:

- [llms.txt](https://zuck30.github.io/ramani/llms.txt): a short index for language models, with the data pointers, favourites and vocabulary.
- [llms-full.txt](https://zuck30.github.io/ramani/llms-full.txt): every link with its note, tags and date.
- [api/links.json](https://zuck30.github.io/ramani/api/links.json): the full dataset as json, newest first, with a stable id per link.
- [api/tags.json](https://zuck30.github.io/ramani/api/tags.json) and [api/categories.json](https://zuck30.github.io/ramani/api/categories.json): counts and vocabulary.
- [api/search-index.json](https://zuck30.github.io/ramani/api/search-index.json): compact arrays for local search.
- [api/feed.json](https://zuck30.github.io/ramani/api/feed.json): the 30 newest links as json feed.
- [api/boards.json](https://zuck30.github.io/ramani/api/boards.json): named collections of links.
- [data/links.schema.json](data/links.schema.json): the json schema for the source data.
- [cli](https://zuck30.github.io/ramani/cli/): install and full command reference for the command line tool.
- [taste](https://zuck30.github.io/ramani/taste/): why the directory exists and why taste matters for agents.

coding agents should start with [AGENTS.md](AGENTS.md), which lists the commands and invariants. run `node scripts/validate.js` before committing.

## cli and mcp

the repo ships a dependency-free cli and a local stdio mcp server. both read `data/links.json` directly.

```bash
node bin/ramani search "fintech dashboard" --limit 5
node bin/ramani random --tag minimal
node bin/ramani brief "onboarding for farmers"
node bin/ramani brief "onboarding for farmers" --prompt
node bin/ramani export "fintech onboarding" --out brief.md
node bin/ramani digest --since 7d
node bin/ramani board add fintech-onboarding "Mercury"
node bin/ramani add https://example.com
node mcp/server.js
```

`add` is a dry run by default. add `--write` to append the entry and regenerate the api and readme. `brief --prompt` prints a ready-to-paste prompt without calling a model. `export` writes markdown for notes or a brief. `digest` shows new links in a time window. boards are named collections, published at `api/boards.json` and shareable as `/?board=name`. `mcp/server.js` exposes search, get, similar, random, brief, boards, stats, validation and add to any mcp client. see [mcp](mcp/README.md) for the config.

## project layout

<div align="center">

<table align="center">
  <thead>
    <tr><th>path</th><th>what it is</th></tr>
  </thead>
  <tbody>
    <tr><td><code>data/links.json</code></td><td>source of truth for every site, tag and note.</td></tr>
    <tr><td><code>data/links.schema.json</code></td><td>json schema for the source data.</td></tr>
    <tr><td><code>data/boards.json</code></td><td>named collections of links for a project or a brief.</td></tr>
    <tr><td><code>data/boards.schema.json</code></td><td>json schema for the board file.</td></tr>
    <tr><td><code>api/</code></td><td>generated read-only json for agents and other programs.</td></tr>
    <tr><td><code>llms.txt</code></td><td>generated short index for language models; <code>llms-full.txt</code> has every link.</td></tr>
    <tr><td><code>AGENTS.md</code></td><td>the contract and commands for coding agents.</td></tr>
    <tr><td><code>index.html</code></td><td>home page: hero, search, tag filters, command palette and the link grid.</td></tr>
    <tr><td><code>cli.md</code></td><td>public command line reference at <code>/cli/</code>.</td></tr>
    <tr><td><code>taste.md</code></td><td>why the directory exists and why taste matters.</td></tr>
    <tr><td><code>tags.md</code></td><td>controlled tag vocabulary and live counts.</td></tr>
    <tr><td><code>_layouts/</code></td><td>jekyll layout (head, theme boot, page frame).</td></tr>
    <tr><td><code>_includes/</code></td><td>sidebar navigation and footer.</td></tr>
    <tr><td><code>assets/css/style.css</code></td><td>the opencode.ai-inspired design system.</td></tr>
    <tr><td><code>assets/for-card.png</code></td><td>mascot used as the card background.</td></tr>
    <tr><td><code>assets/nav-logo.png</code></td><td>navbar logo.</td></tr>
    <tr><td><code>assets/icons/</code></td><td>line icons for the sidebar navigation.</td></tr>
    <tr><td><code>assets/js/chat.js</code></td><td>the kambarage chat panel. vanilla js, no build step.</td></tr>
    <tr><td><code>assets/js/palette.js</code></td><td>the command palette behind `⌘K` and `ctrl K`.</td></tr>
    <tr><td><code>assets/js/scroll-jump.js</code></td><td>the jump-to-top and jump-to-footer buttons.</td></tr>
    <tr><td><code>feed.xml</code></td><td>atom feed of the 30 newest links.</td></tr>
    <tr><td><code>bin/ramani</code></td><td>dependency-free cli for search, random, brief and add.</td></tr>
    <tr><td><code>mcp/server.js</code></td><td>local stdio mcp server; config in <code>mcp/README.md</code>.</td></tr>
    <tr><td><code>scripts/lib/search.js</code></td><td>shared ranking, filters, digest and export.</td></tr>
    <tr><td><code>scripts/lib/prompt.js</code></td><td>shared brief prompt for the cli and mcp server.</td></tr>
    <tr><td><code>scripts/lib/add.js</code></td><td>url capture and candidate entries.</td></tr>
    <tr><td><code>scripts/lib/boards.js</code></td><td>named board collections.</td></tr>
    <tr><td><code>scripts/test-search.js</code></td><td>search, filter, digest and export checks.</td></tr>
    <tr><td><code>scripts/test-mcp.js</code></td><td>mcp handshake, tools and resource checks.</td></tr>
    <tr><td><code>scripts/check-links.js</code></td><td>report-only link liveness check.</td></tr>
    <tr><td><code>package.json</code></td><td>npm scripts and the global bin mapping.</td></tr>
    <tr><td><code>privacy.md</code></td><td>plain-language note on analytics and the chat.</td></tr>
    <tr><td><code>.github/</code></td><td>build workflows and the submit a link issue form.</td></tr>
    <tr><td><a href="supabase/README.md">supabase</a></td><td>the edge function that answers the chat panel.</td></tr>
    <tr><td><code>supabase/sql/rate-limit.sql</code></td><td>the shared rate limit table and function.</td></tr>
    <tr><td><a href="CODINGSTYLE.md">coding style</a></td><td>design language and code conventions.</td></tr>
    <tr><td><code>scripts/validate.js</code></td><td>checks fields, tags, duplicates and dates against the contract.</td></tr>
    <tr><td><code>scripts/build-readme.js</code></td><td>rebuilds this readme from the json data.</td></tr>
    <tr><td><code>scripts/build-api.js</code></td><td>writes the static json api and the llms.txt files.</td></tr>
    <tr><td><code>scripts/lib/</code></td><td>shared taxonomy, site config and data helpers.</td></tr>
    <tr><td><code>scripts/env.js</code></td><td>turns the gitignored .env into a local jekyll override.</td></tr>
    <tr><td><code>.env.example</code></td><td>the shape of .env, without the values.</td></tr>
    <tr><td><code>scripts/ruby4-compat.rb</code></td><td>local shim for jekyll 3.9 on ruby 4.</td></tr>
  </tbody>
</table>

</div>

## kambarage

the site has a small chat panel called kambarage in the bottom right corner. it recommends links from the map and answers questions about the project itself. the page ranks the links in the browser and sends only a handful of candidates to a supabase edge function, which holds the api key and calls the model. the widget stays hidden until `chat.endpoint` is set in `_config.yml`. see [supabase](supabase/README.md) for the deploy steps.

<div align="center">
  <img src="assets/shot-1.png" alt="asking kambarage to introduce itself" width="760">
  <br><br>
  <img src="assets/shot-2.png" alt="kambarage recommending tanzanian fintech links in swahili" width="760">
  <br><br>
  <img src="assets/shot-3.png" alt="kambarage continuing in swahili and pointing to the tags page" width="760">
</div>

## analytics

page views and card clicks are measured with [goatcounter](https://www.goatcounter.com/) when `analytics.goatcounter` holds a site code in `_config.yml`. the script is only included in production builds, so analytics stays off locally and stays off in production until a code is set. the counts are aggregate and cookie-free; no ip addresses, cookies or cross-site identifiers are stored. the [privacy page](https://zuck30.github.io/ramani/privacy/) has the full note.

## deployment

pushing to `main` triggers [.github/workflows/jekyll.yml](.github/workflows/jekyll.yml), which builds the site with `actions/jekyll-build-pages` and deploys it to github pages. the production base url is `/ramani`, matching `baseurl` in `_config.yml`.

## contributing

suggestions and new links are welcome. use the [submit a link form](https://github.com/zuck30/ramani/issues/new?template=submit-a-link.yml), see [contribution](CONTRIBUTION.md), or open a pull request. please keep tags to the vocabulary listed on the [tags page](https://zuck30.github.io/ramani/tags/).

## credits

built with these, and grateful for them.

<p align="center">
  <a href="https://www.ruby-lang.org/"><img src="assets/header-ruby-logo.png" alt="ruby" height="30"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://jekyllrb.com/"><img src="assets/jekyll.png#gh-dark-mode-only" alt="jekyll" height="24"></a>
  <a href="https://pages.github.com/"><img src="assets/github-pages.png#gh-light-mode-only" alt="github pages" height="26"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://supabase.com/"><img src="assets/supabase-logo-green-black-transp.png#gh-light-mode-only" alt="supabase" height="20"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://www.deepseek.com/"><img src="assets/deepseek.png" alt="deepseek" height="20"></a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://nodejs.org/"><img src="assets/nodejs_logo_icon_168945.svg#gh-light-mode-only" alt="node.js" height="20"></a>
  &nbsp;&nbsp;
  <a href="https://inkscape.org/"><img src="assets/inkscape_logo_icon_145169.svg#gh-light-mode-only" alt="inkscape" height="26"></a>
  <a href="https://www.flaticon.com/"><img src="assets/flaticon-color-negative.png#gh-dark-mode-only" alt="flaticon" height="18"></a>
  &nbsp;&nbsp;
  <a href="https://opencode.ai/"><img src="assets/opencode-wordmark-light.svg#gh-light-mode-only" alt="opencode" height="20"></a>
</p>

- [jekyll](https://jekyllrb.com/) generates the site, with [kramdown](https://kramdown.gettalong.org/) for markdown and the [seo tag](https://github.com/jekyll/jekyll-seo-tag) and [sitemap](https://github.com/jekyll/jekyll-sitemap) plugins.
- [ruby](https://www.ruby-lang.org/) is the language underneath.
- [github pages](https://pages.github.com/) hosts the site and [github actions](https://github.com/features/actions) builds and deploys it.
- [ibm plex mono](https://www.ibm.com/plex/) and [inter](https://rsms.me/inter/) are the typefaces, served by [google fonts](https://fonts.google.com/).
- [flaticon](https://www.flaticon.com/) supplied the icons across the interface.
- [inkscape](https://inkscape.org/) drew the logo.
- [node.js](https://nodejs.org/) runs the small scripts that generate this readme and the local config.
- [supabase](https://supabase.com/) hosts the edge function behind the chat panel.
- [goatcounter](https://www.goatcounter.com/) measures page views without cookies or personal data.
- [deepseek](https://www.deepseek.com/) is the model it calls.
- [shields.io](https://shields.io/) renders the badges at the top.

the interface takes its design language from [opencode](https://opencode.ai/).

## license

released under the [mit license](LICENSE).

beautifully made with love by [shadrackovsky](https://github.com/zuck30).

---

## start here

| site | why | tags |
|------|-----|------|
| [anduril](https://www.anduril.com/) | dark cinematic defence ui; great scroll reveals. | `defence` `dark` `cinematic` `motion` |
| [apify](https://apify.com/) | web scraping platform; playful yet technical brand. | `tool` `dev` `saas` `oss` |
| [learn anything](https://learn-anything.xyz) | maps of what to learn; exactly what it says. | `education` `oss` `tool` `minimal` |
| [palantir](https://www.palantir.com) | dark industrial data platform; the defence aesthetic to beat. | `defence` `dark` `ai` `saas` |
| [porsche racing](https://racing.porsche.com/?locale=en) | motorsport storytelling; cinematic scroll-driven pages. | `cinematic` `motion` `scroll-driven` `editorial` `dark` |
| [saaspo](https://saaspo.com) | saas design inspiration gallery; hand-picked selection. | `reference` `saas` `minimal` `tool` |
| [the odin project](https://www.theodinproject.com/) | free full-stack curriculum; the gold standard path. | `education` `dev` `oss` |
| [untitled ui](https://www.untitledui.com/react/components) | best-in-class ui kit reference; every pattern solved. | `template` `reference` `minimal` `saas` |

## landing pages

| site | why | tags |
|------|-----|------|
| [7-eleven careers](https://careers.7-eleven.com/) | retail careers site; plain listing pages and a strong brand block. | `editorial` `global` |
| [aim india](https://www.aimincorp.com/) | india-based wealth advisory firm offering accounting, tax, insurance and internships. | `fintech` `global` |
| [airis:net](https://airisnet.com/) | computer vision company; restrained technical presentation. | `ai` `global` |
| [ajazz store](https://ajazzstore.com/) | keyboard gear store; enthusiast hardware shop. | `ecommerce` `hardware` |
| [alcor life extension foundation](https://www.alcor.org/) | cryonics nonprofit founded in 1972; a plain, information-dense site about cryopreservation. | `nonprofit` `health` `reference` `global` |
| [amazon careers](https://www.amazon.jobs/en) | large-scale job board; search-first header and three clear pathways. | `editorial` `global` |
| [antaira](https://www.antaira.com/) | industrial networking gear; engineering-spec landing. | `hardware` `global` |
| [awana digital](https://awana.digital/) | non-profit studio; co-developing technology for social justice. | `nonprofit` `design` `global` |
| [bairesdev](https://www.bairesdev.com/) | software development outsourcing firm connecting companies with nearshore engineering teams. | `agency` `dev` `global` |
| [barrick gold](https://www.barrick.com/English/home/default.aspx) | gold miner corporate; investor-grade storytelling. | `global` `editorial` |
| [beak & skiff](https://beakandskiff.com/) | apple orchard brand; warm seasonal marketing. | `food` `light` `minimal` |
| [beta.gouv.fr](https://beta.gouv.fr/) | french public services incubator; plain, civic design. | `gov` `design` `global` |
| [cape union mart](https://www.capeunionmart.co.za/) | sa outdoor chain; solid retail merchandising. | `ecommerce` `africa` |
| [city of sydney](https://www.cityofsydney.nsw.gov.au/) | council site; service-first navigation at scale. | `gov` `reference` `global` |
| [coco wyo](https://cocowyo.com/) | cozy coloring brand; gentle, playful commerce. | `playful` `ecommerce` `colorful` |
| [codiste](https://www.codiste.com) | dev agency landing; clear services storytelling. | `agency` `ai` `dev` |
| [cofounder](https://cofounder.co/) | startup product pitch; confident, minimal type. | `minimal` `saas` |
| [costco](https://www.costco.com/) | membership warehouse chain; bulk groceries, electronics and home goods at warehouse prices, with delivery online. | `ecommerce` `global` |
| [craft](https://www.craft.do/) | notes and docs app; soft product-led storytelling with a disciplined visual system. | `saas` `design` `minimal` |
| [dear audio twin](https://dearaudiotwin.com/) | spotify wrapped companion; add clues about your audio twin and check for a match when they join, with a private card. | `playful` `global` |
| [deeplead](https://www.deeplead.io/) | lead timeline predictor; one input, one blunt promise. | `saas` `tool` |
| [digitalocean](https://www.digitalocean.com/) | ai-native cloud pitch; technical storytelling and a clean developer funnel. | `cloud` `ai` `dev` `global` |
| [eigen robotics \| real-home training data for physical ai](https://eigenrobotics.ai/) | research-quality human data from real homes. egocentric video, hand pose, and 3d space, synced for training physical ai. | `ai` `hardware` `global` |
| [enhanced](https://www.enhanced.com/) | the enhanced games; a bold, editorial pitch for science-led sport and higher human performance. | `sports` `health` `global` |
| [f.lux](https://justgetflux.com/) | software that warms your display at night to match indoor lighting. | `tool` `global` |
| [finn.no](https://www.finn.no/) | norwegian classifieds marketplace; dense listings with clear hierarchy. | `ecommerce` `global` `minimal` |
| [fintie](https://www.fintie.com/) | device case store; clear category merchandising and a light product grid. | `ecommerce` `colorful` `global` |
| [first orion](https://firstorion.com/) | branded calling and caller id; a dense b2b product site. | `saas` `global` |
| [flux 1 ai](https://flux-1.ai/) | free online image generator built on the flux.1 model. | `ai` `tool` `global` |
| [foundable](https://foundable.com/) | ai employee service; tell it your idea and it builds and runs the business for you. | `ai` `saas` `global` |
| [gemini](https://gemini.google/about/) | google's ai assistant with real-time conversation and task handling. | `ai` `ml` `global` |
| [general intelligence company](https://www.generalintelligencecompany.com/) | ai outfit; sharp, modern product landing. | `ai` `minimal` `global` |
| [geo jobe](https://geo-jobe.com/) | gis consultancy simplifying esri cloud migration, geospatial data and application development. | `agency` `tool` `global` |
| [getmyboat](https://www.getmyboat.com/) | boat rental marketplace; map-first browsing done well. | `ecommerce` `global` |
| [glovo](https://glovoapp.com/en) | delivery app marketing; energetic color-blocked sections. | `food` `ecommerce` `colorful` `global` |
| [grovemade](https://grovemade.com/) | premium desk accessories and workspace goods; refined materials and minimal craft. | `ecommerce` `hardware` `minimal` `global` |
| [gumroad](https://gumroad.com/) | creator commerce platform; playful, confident marketing. | `ecommerce` `saas` `playful` `colorful` |
| [hello run](https://helloenjoy.itch.io/hellorun) | hypnotic 3d runner game built around speed and rhythm. | `playful` `motion` `design` |
| [heraclos](https://heraclosgame.com/) | webgl adventure game; gobelins student project with cinematic atmosphere. | `playful` `motion` `design` |
| [ikea](https://www.ikea.com/) | retail giant; product and wayfinding patterns worth study. | `ecommerce` `global` `light` |
| [instagram, about](https://about.instagram.com/) | corporate about site; oversized editorial type and a gradient-outlined cta. | `editorial` `minimal` `global` |
| [instagram, careers](https://about.instagram.com/about-us/careers) | careers page in the same system; eyebrow labels and a photo collage. | `editorial` `minimal` `global` |
| [instant](https://instant.ai/) | at-cost domains, a website builder and analytics launching with no renewal markup. | `tool` `global` |
| [intellibar](https://intellibar.app/) | menu bar ai assistant for mac; focused product page. | `ai` `tool` `saas` `global` |
| [inter miami cf](https://www.intermiamicf.com/) | official club site with news, roster, schedule, tickets, and fan content for inter miami cf. | `sports` `global` `media` |
| [james joyce tower](https://joycetower.ie/) | literary museum; collection-led storytelling with confident editorial pacing. | `editorial` `global` `reference` |
| [jarrett](https://www.gojarrett.com/) | logistics and supply chain site; dense corporate storytelling. | `global` |
| [jenga](https://www.jenga.com/index.php) | official jenga site; classic block-stacking game brand with products, videos, and shop links. | `playful` `global` |
| [jiji africa](https://www.jiji.africa/) | african classifieds marketplace; dense listings with a direct, utility-first layout. | `ecommerce` `africa` `global` |
| [katharos](https://katharos.syncwhite.com/) | mac cleanup utility that reviews caches and leftovers before removing anything. | `tool` `global` |
| [kid disco](https://kiddisco.asmallgame.com/) | webgl browser game with a boy vs bacteria soundtrack; playful arcade energy. | `playful` `colorful` `motion` |
| [kpmg](https://kpmg.com/xx/en.html) | big four global; sober professional identity at scale. | `global` `editorial` |
| [kuzachap](https://kuzachap.com/) | social media marketing panel selling likes, followers and views for instagram, tiktok, facebook, youtube and x. | `marketing` `global` `saas` |
| [logitech g](https://www.logitechg.com/) | gaming gear brand site; product lineup and category merchandising for mice, keyboards, and racing setups. | `hardware` `ecommerce` `gaming` `global` |
| [machinetutors](https://machinetutors.com/) | ai consultancy; quiet, engineering-led presentation. | `ai` `agency` `global` |
| [madison's country q106](https://www.q106.com/) | country radio station for madison, wisconsin; playlists, local news and station updates from wwqm. | `media` `global` |
| [mailtape](https://www.mailta.pe/) | music discovery; illustrated weekly playlists. | `media` `colorful` `playful` |
| [mall of the emirates](https://www.malloftheemirates.com/en) | mall site; store directories and wayfinding patterns. | `ecommerce` `global` |
| [mckesson careers](https://careers.mckesson.com/en) | healthcare careers site; search-led hero and clear role categories. | `editorial` `global` |
| [micron](https://www.micron.com/) | memory chip maker; precise engineering corporate site. | `hardware` `global` |
| [midjourney](https://www.midjourney.com/home) | image generator that turns text prompts into stylized images from a research lab. | `ai` `design` `global` |
| [mindmarket](https://mindmarket.com/) | global qualitative research agency; one-partner positioning and clean sector navigation. | `agency` `global` |
| [modern meadow](https://modernmeadow.com/) | biofabricated leather from plant proteins and recycled rubber, presented in a clean science-led layout. | `design` `global` |
| [moma](https://www.moma.org/) | museum of modern art; exhibition-led editorial layout. | `editorial` `global` |
| [moniker](https://www.moniker.com/en/) | domain registrar built for investors managing large portfolios at wholesale pricing. | `tool` `global` |
| [nékter juice bar](https://www.nekterjuicebar.com/) | juice bar chain; fresh, colorful franchise marketing. | `food` `colorful` `playful` |
| [netflix](https://www.netflix.com/tz/) | streaming landing page; poster-led rows and a dark canvas. | `media` `cinematic` `dark` |
| [orkas](https://orkas.ai/) | ai workspace homepage with tabbed work examples that show what each workflow produces and link to the complete walkthrough. | `ai` `tool` `open-source` `reference` |
| [outlier](https://outlier.ai/) | expert marketplace from scale ai; humans writing and grading the prompts that train models. | `ai` `saas` `global` |
| [palmeiras](https://palmeiras.com.br/) | brazilian football club; bold editorial matchday storytelling. | `sports` `global` `media` `editorial` |
| [passion labs](https://www.passionlabs.ai/) | applied ai laboratory; agentic systems and custom machine learning models for enterprise clients. | `ai` `ml` `global` |
| [pingo ai](https://pingo.ai/) | ai product; clean, modern pitch page. | `ai` `saas` |
| [porsche racing](https://racing.porsche.com/?locale=en) | motorsport storytelling; cinematic scroll-driven pages. | `cinematic` `motion` `scroll-driven` `editorial` `dark` |
| [rabbit](https://www.rabbit.tech/) | rabbit os3 and r1; pocket ai hardware with an agentic web interface. | `hardware` `ai` `minimal` |
| [realtor.ca](https://www.realtor.ca/) | canadian listings; map-driven search ux reference. | `ecommerce` `global` |
| [reelshort](https://www.reelshort.com/) | streaming app for short vertical dramas, from werewolf romances to billionaire tales. | `media` `global` |
| [relay](https://www.relay.com/) | lagardère travel retail brand; station and airport shops for books, snacks, tech accessories and local souvenirs. | `ecommerce` `travel` `global` |
| [roblox](https://about.roblox.com/) | roblox's company page for its platform of user-built 3d worlds and experiences. | `gaming` `global` |
| [rocket](https://www.rocket.new/) | ai app builder; bold launch-style landing. | `ai` `saas` `tool` |
| [runna](https://www.runna.com/) | personalized running coach app with training plans for every distance and level. | `health` `saas` `global` |
| [savanna fibre](https://www.savannafibre.co.tz/) | tanzanian home fibre internet provider with unlimited plans and coverage checks. | `tanzania` `africa` |
| [sequoia capital](https://sequoiacap.com/) | vc site with editorial calm; type-driven pages. | `editorial` `minimal` `fintech` |
| [slush](https://slush.org/) | founder-focused startup event; dense editorial grid and a bold countdown. | `editorial` `global` |
| [somewhere](https://somewhere.com/) | remote talent hiring platform; confident saas marketing. | `saas` `global` `marketing` |
| [speedtest by ookla](https://www.speedtest.net/) | ookla's global broadband speed test with apps across desktop and mobile. | `tool` `global` |
| [subquadratic](https://subq.ai/) | frontier ai research company building a new class of efficient language models. | `ai` `ml` `global` |
| [sydney new year's eve](https://www.sydneynewyearseve.com/) | event site; cinematic countdown and a bold typographic lockup. | `cinematic` `colorful` `global` |
| [teguar](https://teguar.com/) | industrial computers; spec-driven hardware catalogue. | `hardware` `global` |
| [tighten](https://tighten.com/) | laravel consultancy; a confident services site with clear writing and strong client proof. | `dev` `agency` `software-engineer` `global` |
| [toppa solutions](https://toppa.vn/) | software studio site; a straightforward services story with a clean technical tone. | `agency` `dev` `global` |
| [trappers](https://www.trappers.co.za/) | south african outdoor retailer; rugged catalogue pages. | `ecommerce` `africa` |
| [twitchcon](https://www.twitchcon.com/) | creator convention site; loud, event-first energy. | `playful` `colorful` `global` |
| [uber eats](https://www.ubereats.com/) | delivery giant; appetite-first commerce patterns. | `food` `ecommerce` `colorful` `global` |
| [vesterheim](https://vesterheim.org/) | norwegian-american museum; collection-led storytelling. | `editorial` `global` |
| [walmart](https://www.walmart.com/) | commerce at scale; checkout and listing patterns. | `ecommerce` `global` |
| [webflow](https://webflow.com/) | no-code builder; the marketing bar for saas sites. | `saas` `tool` `dev` `motion` |
| [wordware](https://www.wordware.ai/) | natural-language ai workflows for teams; now part of sauna. | `ai` `saas` `dev` `global` |
| [world statistics day](https://unstats.un.org/unsd/wsd/2025/index.html) | un campaign microsite; editorial data storytelling. | `gov` `editorial` `global` |
| [xiaomi africa](https://www.mi.com/africa-en/) | xiaomi's africa site; phones, wearables, and smart devices showcase. | `hardware` `ecommerce` `africa` `global` |
| [yango](https://yango.com/) | ride and delivery superapp; bold global brand pages. | `global` `playful` |

## saas dashboards

| site | why | tags |
|------|-----|------|
| [3cx](https://www.3cx.com/) | self-hosted pbx; utilitarian software marketing. | `saas` `tool` `dev` |
| [abacus ai](https://abacus.ai/) | enterprise ai platform; dense but confident. | `ai` `saas` |
| [activecampaign](https://www.activecampaign.com/) | marketing automation platform now built around ai agents for email, sms and whatsapp. | `saas` `marketing` `ai` `global` |
| [adalat ai](https://www.adalat.ai/) | ai for legal systems; mission-led startup page. | `ai` `saas` |
| [aerotalon](https://aerotalon.com/) | aviation operations software for airline scheduling, charter flights and duty compliance. | `saas` `tool` `travel` `global` |
| [africa's talking](https://africastalking.com) | african communications platform; sms, voice, ussd and payments apis for developers. | `saas` `dev` `africa` `tool` |
| [air](https://air.ai/) | enterprise readiness platform that treats readiness as a continuous, real-time condition. | `ai` `saas` `global` |
| [ajua](https://ajua.com/) | african customer experience and analytics firm focused on nps and voice of the customer. | `africa` `saas` `marketing` |
| [amazon web services](https://aws.amazon.com/?nc2=h_home) | amazon's cloud platform; the default breadth of infrastructure and ai services. | `cloud` `dev` `tool` `global` |
| [amp](https://ampcode.com/) | coding agent aimed at how companies build, ship and operate software. | `ai` `dev` `saas` `global` |
| [arize ai](https://arize.com/) | agent observability and evaluation platform; trace, eval, and improve ai systems. | `ai` `saas` `dev` `tool` |
| [ashby](https://www.ashbyhq.com/) | all-in-one recruiting suite; ats, scheduling and analytics in one place. | `saas` `tool` `global` |
| [audiense](https://www.audiense.com/) | audience intelligence platform for smarter campaigns, location strategy and ai marketing. | `saas` `marketing` `ai` `global` |
| [base44](https://base44.com/) | ai app builder; colorful vibecoding energy. | `ai` `saas` `playful` |
| [basecamp](https://basecamp.com/) | 37signals' project management tool; plainspoken copy and a calm case for simple, organized work. | `saas` `tool` `global` |
| [bayesian health](https://www.bayesianhealth.com/) | clinical ai; trustworthy healthcare enterprise pages. | `ai` `saas` |
| [betterup](https://www.betterup.com/) | leadership development platform blending human and ai coaching with behavioral science. | `saas` `ai` `global` |
| [bloomreach](https://www.bloomreach.com/en) | ai personalization platform; real-time customer experiences across channels. | `ai` `saas` `ecommerce` |
| [bolna](https://www.bolna.ai/) | voice agents for phone calls in indian languages; pay per minute. | `ai` `saas` `communications` `global` |
| [braintrust](https://www.braintrust.dev/) | ai eval platform; developer-grade design. | `ai` `dev` `saas` |
| [brevo](https://www.brevo.com/) | email, sms and crm platform; clear product ladder and confident saas marketing. | `saas` `marketing` `global` |
| [builder.io](https://www.builder.io/) | visual development platform where engineers, designers and ai agents share one codebase. | `dev` `frontend` `ai` `saas` |
| [c3 ai](https://c3.ai/) | enterprise ai suite; dense but polished b2b. | `ai` `saas` |
| [calendly](https://calendly.com/) | scheduling standard; frictionless onboarding flows. | `saas` `tool` `minimal` |
| [cartesia](https://www.cartesia.ai/) | voice ai models; sleek research-flavored landing. | `ai` `saas` `dev` |
| [cerebras](https://www.cerebras.ai/) | wafer-scale ai compute; bold technical branding. | `ai` `hardware` `saas` |
| [chatbot](https://www.chatbot.com/) | live chat and customer support platform; clean saas marketing. | `saas` `tool` `global` |
| [chatdesk](https://www.chatdesk.com/) | customer support and engagement platform for ecommerce brands. | `saas` `ecommerce` `ai` |
| [close](https://close.com/) | crm with a built-in ai teammate that calls leads and keeps records updated. | `saas` `ai` `marketing` `global` |
| [cloudflare](https://www.cloudflare.com/) | internet infrastructure; the reference for scale. | `cloud` `dev` `saas` `global` |
| [cobit solutions](https://cobit-solutions.com/en) | business software vendor; practical b2b pages. | `saas` `tool` `dev` |
| [coco ai](https://coco.rs/en) | ai search across connected workplace tools; tidy product page. | `ai` `saas` `tool` `global` |
| [coderabbit](https://www.coderabbit.ai/) | ai code review on pull requests; clear triage and security pitch. | `ai` `dev` `saas` `software-engineer` `global` |
| [context](https://www.context.dev/) | dev tool; lean, terminal-flavored landing. | `dev` `ai` `saas` |
| [convey health solutions](https://conveyhealthsolutions.com/) | medicare health plan software for enrollment, benefits, agent management and risk adjustment. | `saas` `health` `gov` |
| [cortical labs](https://corticallabs.com/) | biological computers; wild frontier research story. | `ai` `hardware` |
| [customer.io](https://customer.io/) | customer engagement platform; messaging automation for saas. | `saas` `tool` `marketing` |
| [databalk](https://databalk.nu/) | dutch grip platform for housing associations, built on dynamics 365 and copilot. | `saas` `tool` `global` |
| [datarobot](https://www.datarobot.com/) | enterprise ai platform for building and running models with impact and risk controls. | `ai` `ml` `saas` `cloud` `global` |
| [deepgram](https://deepgram.com/) | voice ai apis for speech to text, text to speech and voice agents at scale. | `ai` `api` `dev` `saas` `global` |
| [deepnote](https://deepnote.com/) | data notebooks; collaborative, polished product tour. | `saas` `dev` `tool` |
| [devin](https://devin.ai/) | autonomous coding agent for engineering teams; bold product page. | `ai` `saas` `dev` `software-engineer` `cloud` `global` |
| [dify](https://dify.ai/) | build and monitor ai agents across teams; flexible deployment. | `ai` `saas` `dev` `open-source` `global` |
| [dingtalk](https://www.dingtalk.com/) | enterprise workspace from alibaba; dense but organized marketing. | `saas` `communications` `ai` `global` |
| [domyn](https://www.domyn.com/) | ai company; sleek enterprise positioning. | `ai` `saas` |
| [doordash](https://www.doordash.com/) | food delivery marketplace; polished consumer app and brand. | `saas` `global` |
| [elevenlabs](https://elevenlabs.io) | ai voice generator and voice agents; lifelike speech in 90+ languages. | `ai` `saas` `tool` |
| [fernand](https://getfernand.com/) | shared inbox and customer support tool; clean support ux. | `saas` `tool` |
| [fleetbase](https://fleetbase.io/) | open-source logistics platform for fleets, fulfillment and warehouses with no per-delivery fee. | `oss` `saas` `tool` `global` |
| [flux](https://www.flux.ai/p) | ai hardware engineer that designs electronics, mechanics and firmware from an idea. | `ai` `hardware` `tool` `global` |
| [fly.io](https://fly.io/) | infra marketing with actual taste; docs-like vibe. | `dev` `cloud` `saas` `dark` |
| [giga](https://giga.ai/) | ai platform; modern agent and automation tooling. | `ai` `saas` `tool` |
| [glide](https://www.glideapps.com/) | no-code app builder; turn spreadsheets into apps. | `saas` `tool` `dev` |
| [gohighlevel](https://www.gohighlevel.com/) | all-in-one sales and marketing platform agencies can white-label and resell. | `saas` `marketing` `agency` `global` |
| [granola](https://www.granola.ai/) | ai notepad for back-to-back meetings; on-device audio with no bot, and notes enhanced from your own typing. | `ai` `saas` `tool` `global` |
| [greenhouse](https://www.greenhouse.com/) | hiring platform; structured interviews and pipeline tracking. | `saas` `tool` `global` |
| [griffin](https://www.griffin.com/) | banking-as-a-service platform; embedded finance apis. | `saas` `dev` `cloud` |
| [gumloop](https://www.gumloop.com/) | no-code ai workflow builder; automate tasks with llms. | `ai` `saas` `tool` `dev` |
| [gusto](https://gusto.com/) | payroll and hr; friendly, human saas marketing. | `saas` `fintech` `playful` `light` |
| [helpware](https://helpware.com/) | outsourced support; polished bpo marketing. | `saas` `agency` |
| [hio](https://hio.ai/) | ai business partner for small businesses; handles messages, marketing, and insights. | `ai` `saas` `tool` |
| [hubspot](https://www.hubspot.com/) | marketing suite; orange brand done at scale. | `saas` `colorful` `playful` `global` |
| [ideogram](https://ideogram.ai/) | image generation that actually nails typography. | `ai` `saas` `playful` |
| [imagen](https://imagen-ai.com/) | ai photo culling and editing for photographers, trained on your own style. | `ai` `tool` `design` `global` |
| [instantly](https://instantly.ai/) | sales engagement platform for automated outreach, lead data and email deliverability. | `saas` `marketing` `ai` `global` |
| [intelligence lab](https://intelligencelab.net/) | italian ai studio; content, image and agent tools for small teams in one platform. | `ai` `saas` `tool` `global` |
| [interviewpal](https://interviewpal.com/) | ai interview prep with ats resume scans and practice questions. | `ai` `tool` `education` `global` |
| [khazana](https://www.khazanapos.com/) | free pos and inventory app for shops with offline billing in 23 languages. | `tool` `saas` `global` |
| [kilo](https://kilo.ai/) | ai coding platform; agent marketplace energy. | `ai` `dev` `saas` |
| [kimi code](https://www.kimi.com/code/en) | kimi's coding agent; clean dev-facing landing. | `ai` `dev` `saas` |
| [landoffer](https://landoffer.ai/) | ai job search; resume-based alerts and autofilled applications. | `ai` `saas` `tool` |
| [langfuse](https://langfuse.com/) | open-source tracing and evals for ai agents; developer-first docs. | `ai` `open-source` `dev` `saas` `global` |
| [lattice](https://lattice.com/) | hr platform; structured, people-first marketing. | `saas` `tool` `global` |
| [lever](https://www.lever.co/) | recruiting software; ats and crm in a calm, readable interface. | `saas` `tool` `global` |
| [librechat](https://www.librechat.ai/) | open-source chat ui for several ai providers; self-hostable. | `ai` `open-source` `saas` `dev` `global` |
| [lindy](https://www.lindy.ai/) | ai employee that connects to your tools and does real work across the whole team. | `ai` `saas` `tool` `global` |
| [linger](https://heylinger.com/) | open-source personal agent workspace; bring your tools, keep your context and run ai on your own computer. | `ai` `saas` `dev` `global` `open-source` |
| [lobehub](https://lobehub.com/) | ai agents that pick up chat requests and hand off coding work. | `ai` `saas` `dev` `global` |
| [localcan](https://www.localcan.com/) | local tunneling tool; expose localhost to the internet. | `dev` `tool` |
| [ludo.ai](https://ludo.ai/) | ai game asset pipeline; sprites, icons, textures, music and 3d in one place. | `ai` `tool` `dev` |
| [meetkai](https://meetkai.com/) | conversational ai; friendly product tour. | `ai` `saas` |
| [mindcloud](https://mindcloud.co/) | integration platform; tidy b2b pitch. | `saas` `tool` `dev` |
| [minimax](https://www.minimax.io/) | chinese ai lab; slick global product pages. | `ai` `saas` `global` |
| [miro](https://miro.com/) | collaboration canvas; friendly colorful saas marketing. | `saas` `tool` `colorful` `playful` |
| [mistral ai](https://mistral.ai/) | frontier ai company; model, cloud, and enterprise product pages with strong technical branding. | `ai` `saas` `dev` `global` |
| [neural4d](https://www.neural4d.com/home) | text and image to 3d generator; fast, production-ready assets. | `ai` `tool` `design` |
| [newly](https://newly.app/) | ai app builder that turns a description into native react native apps for ios and android. | `ai` `saas` `dev` `tool` `global` |
| [notion](https://www.notion.com/) | ai workspace; documents, databases and agents on one surface. | `saas` `tool` |
| [odoo](https://www.odoo.com/) | open erp suite; clean modular product pages. | `saas` `oss` `tool` |
| [openai codex](https://openai.com/codex/) | openai's coding agent; big-lab product polish. | `ai` `dev` `saas` |
| [optimizerx](https://www.optimizerx.com/) | pharma marketing platform; a dense healthcare-tech site that still reads clearly. | `health` `marketing` `saas` `global` |
| [palo alto networks](https://www.paloaltonetworks.com/) | zero trust and network security for enterprises; dense corporate marketing. | `security` `cloud` `saas` `privacy` `global` |
| [papermark](https://www.papermark.com/) | secure virtual data room and document sharing for m&a and fundraising. | `saas` `tool` `security` |
| [pawa ai](https://pawa-ai.com/) | ai for african languages and voices; chat, agents, and builder platform. | `ai` `saas` `dev` `africa` |
| [planetscale](https://planetscale.com/) | serverless mysql; crisp developer infra brand. | `saas` `dev` `cloud` |
| [podium](https://www.podium.com/) | ai employees for local businesses that answer conversations and book more appointments. | `ai` `saas` `marketing` `global` |
| [poolside](https://poolside.ai) | ai code models; sleek dark landing. | `ai` `dark` `saas` |
| [power bi consulting services](https://powerbiconsultingservices.com/) | bi consultancy; niche services, dashboards focus. | `saas` `agency` `tool` |
| [primefold](https://primefold.ai/) | ai tool; compact modern launch page. | `ai` `saas` |
| [proton](https://proton.me/) | privacy-first suite of email, vpn and cloud services used by over 100 million people. | `privacy` `security` `saas` `global` |
| [protopie](https://www.protopie.io/) | prototyping tool; motion-first product story. | `tool` `motion` `saas` |
| [qwen](https://qwen.ai/home) | alibaba's open models; research-brand landing. | `ai` `saas` `global` |
| [regal](https://www.regal.ai/) | agent platform for customer experience, built to handle long-running business work. | `ai` `saas` `global` |
| [relume](https://www.relume.ai/) | ai website builder; assembles marketing sites from human-built components. | `ai` `saas` `tool` |
| [render](https://render.com/) | cloud platform for deploying and scaling apps; developer-first infrastructure. | `cloud` `dev` `saas` |
| [retell ai](https://www.retellai.com/) | voice agent platform for inbound and outbound calls that books appointments and updates crms. | `ai` `dev` `saas` `tool` `global` |
| [rezi](https://www.rezi.ai/) | ai resume builder; sharp conversion-focused pages. | `ai` `tool` `saas` |
| [robin ai](https://robinai.com/) | legal ai copilot; confident enterprise pitch. | `ai` `saas` |
| [roommaster](https://www.roommaster.com/) | all-in-one hotel management software; pms, booking, and revenue tools. | `saas` `tool` |
| [salesforce](https://www.salesforce.com/) | ai crm that unifies customer data, apps and agents across the business. | `saas` `ai` `marketing` `global` |
| [samsara](https://www.samsara.com/) | fleet iot platform; crisp enterprise saas site. | `saas` `hardware` |
| [sarvam ai](https://www.sarvam.ai/) | india-first ai models; confident research brand. | `ai` `saas` `global` |
| [sauce labs](https://saucelabs.com/) | cross-browser and mobile test automation on real devices, now with agentic ai. | `dev` `tool` `ai` `saas` |
| [sauna](https://www.sauna.ai/) | agents that research, follow up and build apps; chat-first workspace. | `ai` `saas` `tool` `global` |
| [scaleway](https://www.scaleway.com/en/) | french cloud; playful violet infra marketing. | `cloud` `saas` `dev` |
| [sentry](https://sentry.io/welcome/) | error tracking; great developer dx branding. | `dev` `saas` `tool` |
| [simplismart](https://simplismart.ai/) | llm fine-tuning and inference deployment; multi-cloud pitch. | `ai` `cloud` `saas` `ml` `global` |
| [skypilot](https://skypilot.ai/) | multi-cloud gpu orchestration for ai workloads; sharp product page. | `ai` `cloud` `saas` `dev` `global` |
| [sloyd](https://www.sloyd.ai/) | ai 3d model generator; controllable assets for games, design and 3d printing. | `ai` `tool` `dev` |
| [supportyourapp](https://supportyourapp.com/) | support-as-a-service; bold, loud agency branding. | `saas` `agency` |
| [tally](https://tally.so/) | free form builder; unlimited forms and a typing-first editor. | `saas` `tool` `minimal` |
| [ticketpro](https://www.ticketonline.pro/) | event ticketing over whatsapp; scanning and check-in for door staff. | `saas` `tool` `tanzania` |
| [toonbee](https://toonbee.ai/) | ai cartoon maker; playful toy-like landing. | `ai` `playful` `saas` |
| [topaz labs](https://www.topazlabs.com/) | ai photo and video enhancement; benefit-led pages with strong before-and-after proof. | `ai` `saas` `tool` `global` |
| [trackingmore](https://www.trackingmore.com/) | multi-carrier shipment tracking api and dashboard for ecommerce and logistics. | `saas` `dev` `tool` `global` |
| [tractian](https://tractian.com/en) | sensors and software for predictive maintenance; industrial focus. | `ai` `saas` `hardware` `global` |
| [trae ai](https://www.trae.ai/) | ai coding assistant and ide for building software faster. | `ai` `dev` `tool` |
| [twin](https://twin.so/) | ai agent platform; build and run autonomous agents. | `ai` `saas` `tool` |
| [typeform](https://www.typeform.com/) | form builder with ai automation; conversational one-question flow. | `saas` `tool` |
| [valoris](https://www.valoris.ro/) | romanian bpo; clean corporate services presence. | `agency` `global` |
| [vapi](https://vapi.ai/) | developer platform to build, test and deploy voice ai agents in minutes. | `ai` `dev` `api` `saas` |
| [veria labs](https://verialabs.com/) | autonomous pentesting agent that maps attack surfaces, proves exploits and drafts fixes. | `security` `ai` `saas` `global` |
| [vesence](https://www.vesence.com/) | agent-native cloud computer; agents work across email, files and terminal while you review. | `ai` `saas` `cloud` `tool` |
| [vestra](https://vestra.ai/) | ai teammates for your own ai office; proactive agent-led workflows. | `ai` `saas` `tool` |
| [virtual sales](https://www.virtual-sales.com/) | virtual sales outsourcing; legacy b2b presence. | `saas` `agency` |
| [voiceflow](https://www.voiceflow.com/) | conversational agent builder; clean chat-first ux. | `ai` `saas` `tool` |
| [wispr flow](https://wisprflow.ai/) | voice dictation and ai notetaker that makes typing by voice quick and clear. | `ai` `tool` `saas` `global` |
| [world labs](https://www.worldlabs.ai/) | spatial ai lab; research-forward landing. | `ai` `saas` `global` |
| [z code](https://zcode.z.ai/en) | z.ai coding product; glm-powered ide play. | `ai` `dev` `saas` |
| [zamp](https://www.zamp.ai/) | ai employee that learns your business and handles ongoing work within your guardrails. | `ai` `saas` `tool` `global` |
| [zoho](https://www.zoho.com/) | app suite empire; sprawling but consistent branding. | `saas` `tool` `global` |
| [zoominfo](https://zoominfo.com/) | b2b data platform; assertive enterprise sales site. | `saas` `tool` `global` |

## fintech

| site | why | tags |
|------|-----|------|
| [agentaos](https://agentaos.ai/) | agentic billing and tax os; cross-border billing and tax so you can sell saas and digital products in over 190 countries. | `fintech` `ai` `global` `saas` |
| [akoya](https://akoya.com/) | financial data network; understated b2b design. | `fintech` `saas` `dev` |
| [alan](https://alan.com/) | french insurer pairing prevention and health cover in one member experience. | `fintech` `health` `saas` `global` |
| [atfinity](https://www.atfinity.swiss/) | swiss regtech; calm, rule-based compliance ui. | `fintech` `saas` `minimal` |
| [bank of america](https://www.bankofamerica.com/) | mega-bank; study the scale and accessibility. | `fintech` `global` |
| [breet](https://breet.io/) | crypto-to-cash for africa; clean swap flows. | `fintech` `africa` `saas` |
| [cardtonic](https://cardtonic.com/) | gift card trading; bright african fintech brand. | `fintech` `africa` `ecommerce` |
| [chain](https://chain.com/) | stablecoin infrastructure; cards, wallets and payouts over one api. | `fintech` `api` `global` |
| [clickpesa](https://clickpesa.com/) | tanzanian payment platform; collections, payouts and risk management for smes and microfinance. | `fintech` `tanzania` `africa` `api` |
| [dpo group](https://dpogroup.com/) | african payment gateway; practical merchant pages. | `fintech` `africa` `saas` |
| [envestnet](https://www.envestnet.com/) | wealth-tech platform; corporate but refined. | `fintech` `saas` `global` |
| [firstbase](https://www.firstbase.io/) | company formation and banking; crisp founder onboarding. | `fintech` `saas` `minimal` |
| [flinks](https://www.flinks.com/) | open banking data; enterprise api pages. | `fintech` `saas` `dev` |
| [itrust finance](https://itrust.co.tz/) | tanzanian investment, brokerage, loans and payments platform; one-stop finance marketing. | `fintech` `tanzania` `africa` |
| [j.p. morgan](https://www.jpmorgan.com/global) | banking giant; dense, disciplined finance ui. | `fintech` `global` |
| [jigsol](https://jigsol.com/) | accountancy practice with its own real-time analytics, rota and payroll software for hospitality teams. | `fintech` `saas` `tool` |
| [mercury](https://mercury.com/) | startup banking; the calm, precise fintech look. | `fintech` `saas` `minimal` |
| [method](https://methodfi.com/) | debt repayment api; clean modern fintech pitch. | `fintech` `saas` `dev` |
| [mx](https://www.mx.com/) | financial data platform; quiet enterprise polish. | `fintech` `saas` `dev` |
| [nmb bank](https://www.nmbbank.co.tz/) | tanzania's bank; practical everyday banking ui. | `fintech` `tanzania` `africa` |
| [paypal tanzania](https://www.paypal.com/tz/home) | global payments brand's tanzania home; a dense, localized reference for transfers and checkout flows. | `fintech` `global` |
| [plaid](https://plaid.com/en-gb/) | bank api standard; developer-first finance design. | `fintech` `saas` `dev` |
| [relay](https://relayfi.com/) | business banking; friendly, clear money ui. | `fintech` `saas` `minimal` |
| [relay payments](https://www.relaypayments.com/) | digital payment network for logistics, covering fuel, scales and lumper fees. | `fintech` `saas` `global` |
| [selcom developers](https://developers.selcommobile.com/%23introduction) | tanzanian payment api docs; local fintech in the open. | `fintech` `tanzania` `dev` `africa` |
| [senjaropay](https://senjaropay.com/) | payment platform; simple transaction flows. | `fintech` `saas` |
| [smile id](https://smile.id/) | african identity verification; bold, confident brand. | `fintech` `africa` `saas` |
| [stripe](https://stripe.com/) | the reference for developer-first finance design. | `fintech` `saas` `dev` `minimal` |
| [stripe financial connections](https://stripe.com/financial-connections) | bank-linking product; great feature page anatomy. | `fintech` `saas` `dev` |
| [teller](https://teller.io/) | bank api startup; sparse, precise developer story. | `fintech` `dev` `minimal` |
| [textify africa](https://textify.africa/) | white-label bulk sms platform; launch branded messaging with your own domain, pricing and payments in tanzania, uganda and nigeria. | `africa` `fintech` `saas` `communications` `tanzania` |
| [tiger brokers](https://www.itiger.com/) | global stock and options brokerage; bright trading-app marketing. | `fintech` `saas` `global` |
| [truelayer](https://truelayer.com/) | open banking apis; bold, confident fintech brand. | `fintech` `saas` `dev` |
| [upstart](https://www.upstart.com/) | ai lending marketplace; credit decisions and partner origination. | `fintech` `ai` `global` |
| [yodlee](https://www.yodlee.com/) | og data aggregation; enterprise finance veteran. | `fintech` `saas` `global` |

## corporate defence

| site | why | tags |
|------|-----|------|
| [anduril](https://www.anduril.com/) | dark cinematic defence ui; great scroll reveals. | `defence` `dark` `cinematic` `motion` |
| [exida](https://www.exida.com/) | functional safety firm; dense spec-heavy corporate site. | `hardware` `reference` |
| [iacp](https://www.theiacp.org/) | police leadership association; formal institutional site. | `gov` `defence` `global` |
| [lockheed martin](https://www.lockheedmartin.com/) | classic defence contractor; structured and serious. | `defence` `gov` |
| [palantir](https://www.palantir.com) | dark industrial data platform; the defence aesthetic to beat. | `defence` `dark` `ai` `saas` |
| [rtx](https://www.rtx.com/) | aerospace defence giant; clean engineering grids. | `defence` `gov` `global` |
| [scout ai](https://scoutco.ai/) | defence robotics foundation model; dark mission-console framing for autonomous vehicles. | `defence` `ai` `hardware` |

## agriculture farms

| site | why | tags |
|------|-----|------|
| [access agriculture](https://www.accessagriculture.org/) | farmer training videos; practical global-south resource. | `farm` `nonprofit` `africa` `education` |
| [bee worthy farms](https://www.beeworthyfarms.com/) | bee farm brand; warm local produce story. | `farm` `food` `playful` |
| [bloom ranch of acton](https://bloomranchofacton.com/) | ranch shop; sunny produce-driven commerce. | `farm` `food` `colorful` |
| [deck family farm](https://www.deckfamilyfarm.com/) | regenerative family farm; honest pastoral layout. | `farm` `food` `editorial` |
| [edenmoor](https://www.edenmoor.com/) | farm estate; calm pastoral branding. | `farm` `minimal` |
| [farm africa](https://www.farmafrica.org/) | agri ngo; credible field programs, clear comms. | `farm` `nonprofit` `africa` |
| [great lakes farms](https://www.greatlakesfarms.ca/) | orchard farm; cheerful apple-season marketing. | `farm` `food` `playful` |
| [halter](https://www.halterhq.com/) | satellite-connected cattle collars; a warm, photo-led agtech site that makes virtual fencing feel simple. | `farm` `hardware` `global` |
| [magicland farms](https://www.magiclandfarms.com/) | family farm market; friendly seasonal info. | `farm` `food` `playful` |
| [positively grown](https://www.positivelygrownllc.com/) | small grower; simple, sincere farm page. | `farm` `food` `minimal` |
| [pure land organic](https://www.purelandorganic.com/) | organic farm; earthy, straightforward offering. | `farm` `food` |
| [soul food farm](https://www.soulfoodfarm.com/) | family farm; rustic personal storytelling. | `farm` `food` `editorial` |
| [winter spring csa](https://www.winterspringcsa.com/) | csa farm; honest seasonal simplicity. | `farm` `food` `minimal` |
| [winter spring farm on csa coalition](https://www.csacoalition.org/farms/winterspring-farm) | farm directory listing; how csas get discovered. | `farm` `reference` |
| [woodstock farm sanctuary](https://woodstocksanctuary.org/) | farm sanctuary; compassionate, story-led design. | `farm` `nonprofit` `editorial` |

## food beverage

| site | why | tags |
|------|-----|------|
| [burn stoves](https://www.burnstoves.com/) | clean cookstoves; mission-driven product pages. | `food` `africa` `minimal` |
| [concept catering](https://www.concept-catering.de/) | german caterers; refined event presentation. | `food` `minimal` `editorial` |
| [gg catering](https://www.ggcatering.com/) | catering service; appetizing event galleries. | `food` `editorial` |
| [juice press](https://www.juicepress.com/) | juice brand; loud, confident retail energy. | `food` `colorful` `playful` |
| [nourish cold pressed](https://nourishcoldpressed.com/) | cold-pressed juice; clean wellness branding. | `food` `minimal` |
| [pedals](https://drinkpedals.com/) | non-dairy milk; bright fun packaging site. | `food` `playful` `colorful` |
| [pizza hut tanzania](https://www.pizzahut.co.tz/) | pizza hut's tanzanian site for ordering pizza online and booking delivery. | `food` `tanzania` `africa` |
| [the little sicilian](https://thelittlesicilian.net/) | family pizzeria; warm, homely menu site. | `food` `playful` |

## education

| site | why | tags |
|------|-----|------|
| [academy of art university](https://www.academyart.edu/) | art and design university site showcasing creative programs, admissions, and student work. | `education` `design` `reference` |
| [adelphi university](https://www.adelphi.edu/) | private university site featuring academics, admissions, research, and campus resources. | `education` `reference` |
| [agnes scott college](https://www.agnesscott.edu/) | women's liberal arts college site covering academics, admissions, and campus life in atlanta. | `education` `reference` |
| [ai advent calendar](https://ai-advent-calendar.replit.app/lesson/models) | bite-size ai lessons; friendly advent format. | `ai` `education` `dev` |
| [air force institute of technology](https://www.afit.edu/) | graduate school and research institution for the u.s. air and space forces with degree and research programs. | `education` `reference` |
| [alabama state university](https://www.alasu.edu/) | public hbcu site highlighting academics, admissions, student life, and research. | `education` `reference` |
| [albertus magnus college](https://www.albertus.edu/) | catholic liberal arts college site for academics, admissions, and campus life in new haven. | `education` `reference` |
| [alfred state college](https://www.alfredstate.edu/) | suny college site focused on applied learning programs, admissions, and student life. | `education` `reference` |
| [allen college](https://www.allencollege.edu/) | healthcare-focused college site for nursing and health sciences programs and admissions. | `education` `health` `reference` |
| [alverno college](https://www.alverno.edu/) | women's college site highlighting ability-based education, programs, and admissions. | `education` `reference` |
| [amberton university](https://amberton.edu/) | university site offering flexible, affordable degree programs for working adults. | `education` `reference` |
| [aquinas college](https://www.aquinas.edu/) | liberal arts college site in grand rapids covering academics, admissions, and student life. | `education` `reference` |
| [berta codes](https://www.bertacodes.com/) | practical ai adoption sessions; bring a real task, practise together and leave knowing what to try next. | `ai` `education` `global` |
| [building multimodal data pipelines](https://www.deeplearning.ai/courses/building-multimodal-data-pipelines) | multimodal pipelines course; practical short format. | `ai` `education` `dev` |
| [caltech](https://www.caltech.edu/) | california institute of technology's site highlighting research, academics, news, and campus resources. | `education` `reference` `global` |
| [chowan university](https://www.chowan.edu/) | faith-centered university site in north carolina with academics, admissions, and campus life. | `education` `reference` |
| [clarke university](https://www.clarke.edu/) | liberal arts university site in dubuque featuring academics, admissions, and student life. | `education` `reference` |
| [cleveland state university](https://www.csuohio.edu/) | cleveland state university's main site for academics, admissions, research, and campus life. | `education` `reference` `global` |
| [codecrafters](https://codecrafters.io/) | hands-on programming challenges to build redis, git, sqlite, and other systems from scratch in your own language. | `dev` `education` `tool` |
| [columbia university](https://www.columbia.edu/) | columbia university's main site covering academics, research, admissions, and campus news. | `education` `reference` `global` |
| [duolingo](https://www.duolingo.com/) | language learning at consumer scale; mascot-led onboarding that never feels like homework. | `education` `playful` `global` |
| [fawe tanzania](https://fawetanzania.or.tz/) | girls' education ngo; mission-driven local chapter. | `tanzania` `nonprofit` `education` `africa` |
| [fe training](https://www.fe.training/) | financial engineering training; deep structured learning. | `education` `fintech` `reference` |
| [freecodecamp](https://www.freecodecamp.org/) | free coding curriculum with hands-on projects and certifications. | `education` `dev` `oss` |
| [full stack open](https://fullstackopen.com/) | university of helsinki's free modern web development course. | `education` `dev` `oss` |
| [globaledge](https://globaledge.msu.edu/) | michigan state’s international business knowledge hub with country insights, trade data, and learning resources. | `education` `reference` `global` |
| [hack frontend](https://www.hackfrontend.com/en) | frontend interview prep platform with javascript, react, and typescript articles, coding problems, and flashcards. | `dev` `education` `tool` |
| [handong global university](https://www.handong.edu/eng/) | korean university portal; tidy academic layout. | `education` `global` |
| [harvard business publishing](https://hbsp.harvard.edu/) | harvard case studies; serious academic storefront. | `education` `reference` `global` |
| [harvard business school](https://www.hbs.edu/) | business school site covering programs, faculty research, insights, and alumni resources. | `education` `reference` `global` |
| [harvard university](https://www.harvard.edu/) | harvard's main site showcasing academics, research, campus life, and institutional storytelling. | `education` `reference` `global` |
| [harvey mudd college](https://www.hmc.edu/) | undergraduate science and engineering college known for a rigorous, collaborative curriculum. | `education` `global` |
| [iced book](https://book.iced.rs/) | iced gui book; rust ui in chaptered docs. | `dev` `oss` `education` `reference` |
| [kira learning](https://www.kira-learning.com/) | ai operating system for schools; instruction, assessment and intervention as one loop. | `education` `ai` `saas` |
| [learn anything](https://learn-anything.xyz) | maps of what to learn; exactly what it says. | `education` `oss` `tool` `minimal` |
| [learn anything: django](https://learn-anything.xyz/django) | django path; structured learning graph. | `education` `dev` `reference` |
| [learning rust](https://learning-rust.github.io/) | rust from scratch; gentle structured chapters. | `dev` `education` `reference` |
| [learning rust labs](https://learning-rust.github.io/labs/building-a-containerized-restful-api/) | containerized rust api lab; hands-on walkthrough. | `dev` `education` `reference` |
| [maranatha baptist university](https://www.mbu.edu/) | christian university site covering academics, admissions, online programs, and campus life. | `education` `reference` |
| [mastersportal](https://www.mastersportal.com/) | search platform for comparing master's programs and universities worldwide. | `education` `tool` `reference` `global` |
| [mcknight brain institute](https://mbi.ufl.edu/) | university of florida neuroscience institute site with research, training, and news. | `education` `reference` `health` |
| [mest africa](https://meltwater.org/) | pan-african tech entrepreneurship training, incubation, and seed funding. | `education` `africa` `dev` `nonprofit` |
| [middlesex university](https://www.mdx.ac.uk/) | london university; solid course marketing. | `education` `global` |
| [mit](https://web.mit.edu/) | massachusetts institute of technology's main site for academics, research, admissions, and campus life. | `education` `reference` `global` |
| [mit designx](https://designx.mit.edu/) | mit design and entrepreneurship program; quiet academic layout with a clear program structure. | `education` `design` `global` |
| [musiquest](https://app.musiquest.com/welcome) | creative, game-like way to learn music online. | `education` `tool` `playful` |
| [njit](https://www.njit.edu/) | new jersey institute of technology's site for stem academics, research, admissions, and campus life. | `education` `reference` `global` |
| [penn state](https://www.psu.edu/) | pennsylvania state university's main site covering academics, admissions, research, and campus life. | `education` `reference` `global` |
| [princeton university](https://www.princeton.edu/) | princeton's main site featuring academics, research, admissions, and university news. | `education` `reference` `global` |
| [relingo](https://relingo.net/en) | highlights unfamiliar words while you browse and watch videos. | `education` `edtech` `ai` `tool` `global` |
| [scaler](https://www.scaler.com/) | tech upskilling academy; structured engineering and ai curriculum. | `education` `dev` `ai` |
| [scout](https://www.scoutforschools.com/) | agentic student information system; enrollment, compliance and reporting in one record. | `education` `saas` `ai` |
| [shule direct](https://www.shuledirect.co.tz/) | tanzanian digital learning platform with curriculum-aligned content, revision tools, and resources for students and teachers. | `tanzania` `africa` `education` `edtech` |
| [skillshare](https://www.skillshare.com/en/) | creative classes; friendly course marketplace. | `education` `playful` `global` |
| [sqlbolt](https://sqlbolt.com/) | interactive sql lessons; a plain, focused learning interface that gets out of the way. | `education` `tool` `dev` `global` |
| [the odin project](https://www.theodinproject.com/) | free full-stack curriculum; the gold standard path. | `education` `dev` `oss` |
| [the rust book](https://doc.rust-lang.org/book/) | the canonical free rust text. | `dev` `oss` `education` `reference` |
| [todai weblab](https://weblab.t.u-tokyo.ac.jp/en/) | tokyo web lab; academic but sharp portfolio. | `education` `dev` |
| [ubongo](https://www.ubongo.org/) | tanzania-founded edutainment organization creating research-led learning media for children across africa. | `tanzania` `africa` `education` `nonprofit` `playful` |
| [university of chicago](https://www.uchicago.edu/) | university of chicago's site for academics, research, admissions, and campus life. | `education` `reference` `global` |
| [wat english](https://www.wojsko-polskie.pl/wat/en/) | polish military tech academy; institutional english page. | `education` `gov` `defence` |
| [west point](https://www.westpoint.edu/) | us military academy; disciplined institutional design. | `education` `gov` `defence` |
| [western washington university](https://www.wwu.edu/) | public university site in bellingham with academics, admissions, and campus life. | `education` `reference` |
| [westfield state university](https://www.westfield.ma.edu/) | public university site in massachusetts with academics, admissions, and campus resources. | `education` `reference` |
| [wheaton college](https://wheatoncollege.edu/) | private liberal arts college site in massachusetts with academics, admissions, and campus life. | `education` `reference` |
| [wheeling university](https://wheeling.edu/) | catholic university site in west virginia with academics, admissions, and student success. | `education` `reference` |
| [whittier college](https://www.whittier.edu/) | private liberal arts college site in california with academics and admissions. | `education` `reference` |
| [wilson college](https://www.wilson.edu/) | private college site in pennsylvania with academics, admissions, and student resources. | `education` `reference` |
| [winona state university](https://www.winona.edu/) | public university site in minnesota with academics, admissions, and campus life. | `education` `reference` |
| [winston-salem state university](https://www.wssu.edu/) | historically black public university site in north carolina with academics and student life. | `education` `reference` |
| [winthrop university](https://www.winthrop.edu/) | public university site in south carolina with academics, admissions, and campus resources. | `education` `reference` |
| [wisconsin lutheran college](https://www.wlc.edu/) | christian liberal arts college site in milwaukee with academics and admissions. | `education` `reference` |
| [wittenberg university](https://www.wittenberg.edu/) | liberal arts university site in ohio with academics, admissions, and student experience. | `education` `reference` |
| [wofford college](https://www.wofford.edu/) | liberal arts college site in south carolina with academics, admissions, and campus life. | `education` `reference` |
| [woodbury university](https://woodbury.edu/) | private university site in southern california with design, architecture, and business programs. | `education` `reference` |
| [worcester polytechnic institute](https://www.wpi.edu/) | stem-focused university site in massachusetts highlighting project-based learning and research. | `education` `reference` |
| [xavier university](https://www.xavier.edu/) | jesuit university site in cincinnati with academics, admissions, and student life. | `education` `reference` |
| [xavier university of louisiana](https://www.xula.edu/) | historically black catholic university site in new orleans with academics and admissions. | `education` `reference` |
| [yeshiva university](https://www.yu.edu/) | private research university site in new york city with academics, admissions, and campus resources. | `education` `reference` |
| [york college of pennsylvania](https://www.ycp.edu/) | private college site in pennsylvania featuring programs, admissions, and student experience. | `education` `reference` |
| [youmind](https://youmind.com/) | turns saved sources into notes, slides and pages; study workspace. | `ai` `education` `edtech` `tool` `global` |
| [young harris college](https://www.yhc.edu/) | private liberal arts college site in the north georgia mountains with academics and admissions. | `education` `reference` |
| [youngstown state university](https://ysu.edu/) | public university site in ohio with academics, admissions, research, and campus life. | `education` `reference` |
| [youth employment uk](https://www.youthemployment.org.uk/) | youth careers nonprofit; friendly, clear guidance. | `nonprofit` `education` |

## portfolios creative

| site | why | tags |
|------|-----|------|
| [and walsh](https://andwalsh.com/) | design studio; bold, colorful identity work. | `agency` `colorful` `editorial` |
| [artcraft](https://getartcraft.com/) | studio portfolio; crafted case-study layouts. | `agency` `colorful` `playful` |
| [chris stapleton](https://chrisstapleton.com/) | artist site; compressed type, muted photography and a stark tour list. | `editorial` `dark` `global` |
| [colin.day](https://colin.day/) | personal site; tiny, sharp, ownable. | `minimal` `dev` |
| [collins](https://wearecollins.com/) | brand agency; confident type-driven case studies. | `agency` `design` `editorial` |
| [daginatsuko](https://daginatsuko.com/) | personal portfolio showcasing web projects, builds, vrchat worlds, hardware, and photography. | `portfolio` `dev` `editorial` |
| [dika](https://hamardikan.com/) | personal site of a jakarta software engineer and sre focused on reliable systems. | `portfolio` `dev` `software-engineer` `global` |
| [evan bacon](https://evanbacon.dev/) | personal site of an artist and engineer working on mobile software with expo. | `portfolio` `dev` `frontend` `global` |
| [facet interactive](https://facetinteractive.com/) | interactive studio; refined case-study design. | `agency` `minimal` `editorial` |
| [future processing](https://www.future-processing.com/) | software house; enterprise-grade agency site. | `agency` `dev` `global` |
| [good web solutions](https://goodweb.com.au/) | australian wordpress studio; straightforward small-business site design. | `agency` `design` `global` |
| [hacker.works](https://hacker.works/) | digital product and innovation studio building software, growth, and ai solutions for teams and ventures. | `agency` `dev` `global` |
| [happy cog](https://www.happycog.com/) | full-service digital agency for web design, branding, development and marketing. | `agency` `design` `global` |
| [hey clicky](https://www.heyclicky.com/) | little interactive toy; cursor and click delight. | `playful` `cursor` |
| [hytz](https://www.hytz.co.in/) | independent marketing agency; strategy and craft told as one clear story. | `agency` `marketing` `design` `global` |
| [innocent masuki](https://innocentmasuki.me/) | software engineer from dar es salaam, tanzania, with expertise in front-end development (react, react native, swift, kotlin), typescript, and various technologies. currently working at jigsol applied intelligence in london. | `developer` `portfolio` `frontend` `tanzania` `software-engineer` |
| [jackson dean](https://www.jacksondeanmusic.com/) | artist site; tour dates and records for a country act. | `editorial` `global` |
| [lance alexander](https://www.lance-alexander.net/) | recruitment firm; clean executive branding. | `agency` `minimal` |
| [luke combs](https://www.lukecombs.com/) | country star site; tour-first music marketing. | `editorial` `playful` |
| [matt grey](https://himatt.com/) | product design consultant; restrained case studies and clear writing. | `portfolio` `design` `minimal` |
| [mirko.in.ua](https://mirko.in.ua/) | personal dev page; small and direct. | `minimal` `dev` |
| [monks](https://www.monks.com/) | global content, data, media and tech agency; bold digital brand work. | `agency` `global` `design` |
| [morgan wallen](https://morganwallen.com/home/) | artist site; bold tour and merch push. | `editorial` `global` |
| [neal.fun](https://neal.fun/) | web toys done right; endless playful experiments. | `playful` `dev` `colorful` |
| [nest studio](https://neststudio.netlify.app) | portfolio site for a design studio; clean grid and calm type. | `portfolio` `minimal` `global` |
| [pablo the flamingo](https://pablotheflamingo.com/) | music-driven illustrated toy; matter.js and three.js mischief. | `playful` `colorful` `motion` |
| [pinnacle consulting group](https://pinnacleconsultingroup.co.ke/) | kenyan consultancy; straightforward corporate identity. | `kenya` `africa` `agency` |
| [reenbit](https://reenbit.com/) | software house; modern studio landing. | `agency` `dev` |
| [rehan butt](https://rehanbutt.com/) | ui and ux portfolio; wide-ranging work and speaking archive. | `portfolio` `design` |
| [rome](https://rome.mrdoob.com/) | interactive 3d film for danger mouse's rome; scrolling cinematic webgl. | `motion` `cinematic` `design` |
| [sabertooth marketing](https://sabertoothmarketing.co.ke/) | kenyan marketing agency; bold local branding. | `agency` `kenya` `africa` |
| [serhant.](https://serhant.com) | real estate as showbiz; loud cinematic listings. | `editorial` `motion` `colorful` |
| [shadrackovsky](https://zuck30.github.io/zuck30) | ai/ml & software engineer from tanzania, obsessed with chinese open-source ai (deepseek, qwen, etc.). builds web applications, ml systems, rag pipelines, and has pre-trained swahili-gpt. self-taught with a focus on chinese ai tools. | `ai` `ml` `software-engineer` `portfolio` `tanzania` `chinese-ai` `open-source` |
| [shadrinsky](https://www.shadrinsky.com/) | paris creative duo making cinematic music videos and commercials with surreal storytelling and stunt-driven filmmaking. | `design` `portfolio` `cinematic` `global` |
| [six feet up](https://sixfeetup.com/) | python dev shop; confident, colorful agency site. | `agency` `dev` |
| [the web kitchen](https://www.thewebkitchen.co.uk/) | uk studio; restrained, typographic agency site. | `agency` `minimal` `editorial` |
| [toolbox creative](https://toolboxcreative.com/) | creative agency; bold work showcase. | `agency` `colorful` |
| [uberviz](https://www.uberviz.io/) | creative data visualization studio; code-driven motion experiments. | `design` `motion` `agency` |
| [vaalentin 2015](https://vaalentin.github.io/2015/) | french creative developer's webgl experiments; playful browser visuals. | `motion` `dev` `playful` |
| [vansita addanki](https://vansita.design/) | product designer portfolio; ai and b2b case studies beside a playful experiments shelf. | `design` `minimal` |
| [wavemaker by the web kitchen](https://www.thewebkitchen.co.uk/web-design/wavemaker/) | case study; nice scroll-driven work. | `agency` `motion` `scroll-driven` `editorial` |

## local tanzania

| site | why | tags |
|------|-----|------|
| [air tanzania](https://www.airtanzania.co.tz/) | national airline website for bookings, destinations, fleet, and travel information. | `tanzania` `africa` `travel` `global` |
| [antera](https://antera.co.tz) | tanzanian firm; clean corporate presence. | `tanzania` `africa` |
| [azzaman tanzania](https://azzaman.tz/) | tanzanian outfit; unclassified - revisit. | `tanzania` `reference` |
| [bahari web](https://bahariweb.com/) | tanzanian web studio; bold local portfolio. | `tanzania` `africa` `agency` |
| [blacksand adventures](https://blacksandadventures.com/) | tanzanian safari operator; cinematic full-bleed hero, serif display panel and a simba ai concierge. | `tanzania` `africa` `travel` `cinematic` |
| [bonga](https://bonga.co.tz/) | tanzanian platform; one to watch. | `tanzania` `africa` |
| [bongasms](https://bongasms.com/) | tanzanian sms gateway; simple messaging api. | `tanzania` `dev` `africa` |
| [brela](https://www.brela.go.tz/) | tanzania’s business registrations and licensing agency; official portal for company, business, and ip services. | `tanzania` `gov` `africa` `reference` |
| [briq](https://briq.tz/) | tanzanian communications platform offering bulk sms, sms api, and otp services for businesses. | `tanzania` `saas` `api` `communications` |
| [chipsi kitaa](https://chipsikitaa.com/) | whatsapp-based chipsi ordering platform for customers and food vendors in tanzania. | `tanzania` `africa` `food` `ecommerce` |
| [datamanics](https://datamanics.co.tz/) | dar data and software shop; practical services. | `tanzania` `dev` `africa` |
| [deloitte tanzania](https://www.deloitte.com/tz/en.html) | big four, local lens; polished advisory pages. | `tanzania` `africa` `global` |
| [eacop](https://www.eacop.com/) | pipeline project; corporate infrastructure comms. | `tanzania` `africa` |
| [fayen](https://fayen.co.tz/) | tanzanian travel booking; flights and trip planning in one flow. | `tanzania` `africa` `travel` |
| [feza schools](https://fezaschools.org/) | tanzanian school network site spanning nursery to a-level programs across multiple campuses. | `tanzania` `education` `africa` |
| [flashnet exotel](https://flashnet.co.tz/exotel/) | tanzanian network firm reselling cloud telephony. | `tanzania` `cloud` `africa` |
| [funguo tanzania](https://funguo.org/) | tanzania innovation programme funding and supporting startups and msmes. | `tanzania` `africa` `nonprofit` |
| [habari](https://www.habari.co.tz/) | tanzanian telecom group; corporate but local. | `tanzania` `africa` |
| [hungry lion tanzania](https://hungrylion.co.tz/) | fried chicken chain in tanzania; menu, store finder, and bold fast-food branding. | `food` `ecommerce` `tanzania` `africa` |
| [hype interactive](https://hype.co.tz/) | dar es salaam studio for product strategy, ui/ux, and web/mobile builds for local and regional clients. | `tanzania` `africa` `agency` `dev` |
| [ifs consulting](https://ifsconsulting.co.tz/) | dar consulting firm; straightforward corporate pages. | `tanzania` `africa` |
| [immigration passport services](https://eservices.immigration.go.tz/online/web/passport) | passport application portal; government forms flow. | `tanzania` `gov` `africa` |
| [ligi kuu](https://ligikuu.co.tz/) | tanzania premier league board; fixtures, results, and league news. | `tanzania` `africa` `sports` |
| [luxury tours and safaris](https://www.luxurytoursandsafaris.com/) | tanzanian safari operator; serengeti, zanzibar and kilimanjaro itineraries. | `tanzania` `africa` `travel` |
| [manka](https://manka.tz/) | tanzanian brand; promising local site. | `tanzania` `africa` |
| [marie stopes tanzania](https://www.mariestopes.or.tz/) | health nonprofit; warm, accessible local site. | `tanzania` `nonprofit` `africa` |
| [ministry of natural resources and tourism](https://maliasili.go.tz/) | tanzanian ministry site; official tourism and conservation information. | `tanzania` `africa` `gov` |
| [mnrt portal](https://portal.maliasili.go.tz/) | ministry of natural resources and tourism portal; sector services and notices. | `tanzania` `africa` `gov` |
| [nawwi wellness](https://nawwiwellness.com/) | dar es salaam candle studio; scent-led storytelling with a calm, tactile brand. | `tanzania` `africa` `health` `design` |
| [netpoa](https://netpoa.com/) | dar isp; direct packages and pricing. | `tanzania` `africa` |
| [nhif self service](https://selfservice.nhif.or.tz/home) | government self-service portal; practical forms. | `tanzania` `gov` `africa` |
| [nilipe](https://nilipe.co.tz/) | swahili-named payments play; watch this space. | `tanzania` `africa` `fintech` |
| [notify africa](https://notify.africa/) | tanzanian messaging platform; bulk sms, whatsapp api and chatbots. | `tanzania` `africa` `dev` `saas` |
| [pi tech](https://pitech.co.tz/) | dar-based it firm; no-frills services layout. | `tanzania` `dev` `africa` |
| [platinum credit](https://platinumcredit.co.tz/) | east african microloans; direct service pages. | `fintech` `tanzania` `africa` |
| [pmbet](https://pmbet.co.tz/sw/home) | swahili betting portal; quick local flows. | `tanzania` `africa` `playful` |
| [power computers](https://powercomputers.co.tz/) | local tech retailer; dense product catalogue. | `tanzania` `hardware` `ecommerce` `africa` |
| [restova](https://www.restova.co.tz/) | tanzanian brand; promising local product. | `tanzania` `africa` |
| [sido](https://www.sido.go.tz/) | small-industry support; useful local programs. | `tanzania` `gov` `africa` |
| [tanzajob](https://www.tanzajob.com/) | local job board; functional listing ux. | `tanzania` `africa` `tool` |
| [tanzania bureau of standards](https://www.tbs.go.tz/) | standards bureau; institutional and formal. | `tanzania` `gov` `africa` |
| [tausi](https://tausi.tamisemi.go.tz) | government jobs portal; dense but functional. | `tanzania` `gov` `africa` |
| [toppa ai](https://toppai.co.tz/) | tanzanian ai cv builder; a focused template flow that gets you to a finished export fast. | `tanzania` `africa` `ai` `tool` `saas` |
| [utel](https://utel.co.tz/) | tanzanian isp; straightforward telecom services. | `tanzania` `africa` |
| [vf tanzania](https://www.vftz.co.tz/) | tanzanian outfit; unclassified - revisit. | `tanzania` `reference` |
| [wazo host](https://wazohost.co.tz/) | tanzanian hosting; no-frills local infrastructure. | `tanzania` `dev` `africa` |
| [wazo tanzania](https://www.wazotz.com/) | tanzanian maker of teak furniture, toys, and prefab homes with a clean local brand site. | `tanzania` `ecommerce` `design` `africa` |
| [wazoefu](https://www.wazoefu.com/) | tanzanian business; worth a closer look. | `tanzania` `africa` |
| [wezatek](https://www.wezatek.pro/) | tanzanian digital product engineering company offering software development, ux design, and ai solutions. | `tanzania` `africa` `agency` `dev` |

## resources

| site | why | tags |
|------|-----|------|
| [.net](https://dotnet.microsoft.com/en-us/) | microsoft's developer platform and libraries for web, mobile, cloud and games. | `dev` `developer` `oss` `reference` |
| [1001 fonts](https://www.1001fonts.com/) | free font archive; old-school but useful. | `reference` `tool` `global` |
| [302.ai](https://302.ai/) | pay-as-you-go ai toolbox; utilitarian aggregator. | `ai` `cloud` `dev` `saas` |
| [99designs](https://99designs.com/) | design marketplace; crowdsourcing at scale. | `tool` `global` `ecommerce` |
| [afl-cio](https://aflcio.org/) | labor federation; solid civic storytelling. | `nonprofit` `reference` `global` |
| [alpine.js](https://alpinejs.dev/) | minimal javascript framework for adding behavior directly in your markup. | `frontend` `oss` `tool` `dev` |
| [apiframe](https://apiframe.ai/) | generative media api; one endpoint for image, video, and music models. | `ai` `api` `dev` `saas` |
| [apify](https://apify.com/) | web scraping platform; playful yet technical brand. | `tool` `dev` `saas` `oss` |
| [apitemplate.io](https://apitemplate.io/) | document templating api; niche tool done simply. | `tool` `saas` `dev` |
| [appflowy](https://appflowy.com/) | open notion alternative; clean productivity tool. | `oss` `tool` `dev` `minimal` |
| [appsumo](https://appsumo.com/) | lifetime software deals; a marketplace of tools sold without monthly fees. | `saas` `ecommerce` `tool` `global` |
| [art institute of chicago api](https://api.artic.edu/docs/) | museum rest api; documented endpoints for collection data. | `api` `design` `reference` |
| [art search](https://artsearch.io/) | semantic art search api; a million works filterable by epoch and material. | `api` `design` `tool` |
| [astro](https://astro.build/) | web framework for fast content sites, web apps and server apis. | `frontend` `oss` `dev` `tool` |
| [auth0](https://auth0.com/) | authentication platform; developer-first docs and product pages. | `dev` `api` `saas` |
| [bear blog](https://bearblog.dev/) | minimal blogging; radical lightness done right. | `oss` `minimal` `dev` `tool` `privacy` |
| [bitcoin](https://bitcoin.org/en/) | reference site for bitcoin; plain explainers and downloads. | `reference` `reading` |
| [bored.com](https://www.bored.com/) | entertainment portal; games, quizzes and playful time-wasting. | `playful` `media` `global` |
| [cal.com](https://cal.com/) | open scheduling; calendly's open rival, well branded. | `oss` `tool` `dev` `minimal` |
| [cap](https://cap.so/) | open screen recorder; friendly indie product. | `oss` `tool` `minimal` `dev` |
| [charm](https://charm.land/) | terminal tooling with taste; tuis as brand. | `dev` `oss` `tool` `playful` |
| [cloudcannon](https://cloudcannon.com/) | git-backed cms; visual editing for static sites. | `dev` `saas` `tool` |
| [cloudmersive](https://www.cloudmersive.com/) | api suite; document conversion, validation and security endpoints. | `api` `tool` `dev` |
| [comma](https://comma.surf/) | open-source 24/7 personal ai agent; always-on and self-hostable. | `ai` `oss` `tool` |
| [conductor](https://www.conductor.build/) | claude code manager; tidy multi-agent ui. | `ai` `dev` `tool` |
| [cosmic](https://system76.com/cosmic) | system76's rust desktop; bold open de design. | `oss` `dev` `hardware` |
| [crabnebula](https://crabnebula.dev/) | rust and dx tooling company; sharp open-source branding. | `oss` `dev` `tool` |
| [cyanite](https://cyanite.ai/) | ai music tagging and similarity search; clear product framing for a technical api. | `ai` `api` `dev` `media` |
| [daytona](https://www.daytona.io/) | dev environments; fast, dark infra marketing. | `dev` `cloud` `oss` `tool` |
| [deepinfra](https://deepinfra.com/) | model inference api; plain, cheap, developer-first. | `ai` `dev` `cloud` |
| [developpp](https://www.developpp.de/en/) | german development partnership programme funding sustainable private-sector projects. | `global` `reference` `nonprofit` |
| [e2b](https://e2b.dev/) | sandboxes for ai agents; hacker-flavored infra. | `dev` `ai` `oss` `cloud` |
| [eden ai](https://www.edenai.co/) | ai gateway and llm router; one api across roughly a thousand models. | `ai` `api` `tool` |
| [egui](https://www.egui.rs/) | immediate-mode gui in rust; fast to ship. | `dev` `oss` `tool` |
| [eleutherai](https://www.eleuther.ai) | open-source ai research collective; plain and honest. | `ai` `oss` `dev` |
| [encode ai](https://encodeai.org/) | ai policy org; advocacy with clean civic design. | `ai` `nonprofit` `reference` |
| [ente](https://ente.com/) | end-to-end encrypted photos; privacy with polish. | `privacy` `oss` `minimal` `tool` |
| [fandom](https://www.fandom.com/) | wiki empire; massive community knowledge base. | `reference` `global` `playful` |
| [feed.fm](https://www.feed.fm/) | licensed music api and sdks for apps; clear b2b pitch with live player demos. | `api` `saas` `media` `dev` |
| [fireship](https://fireship.dev/) | developer education site with short, fast-paced javascript and web dev videos. | `dev` `frontend` `media` |
| [flaticon](https://www.flaticon.com/) | icon library; huge searchable catalogue with colour and style filters. | `tool` `reference` `design` `global` |
| [flexjobs](https://www.flexjobs.com/) | remote job board; functional and calm. | `reference` `tool` `global` |
| [flutter](https://flutter.dev/) | google's toolkit for building mobile, web and desktop apps from one codebase. | `dev` `frontend` `oss` `reference` |
| [foia.gov](https://www.foia.gov/) | public records portal; plain language and clear steps. | `gov` `reference` `global` |
| [free3d](https://free3d.com/) | free 3d model archive; useful asset source. | `tool` `reference` `global` |
| [gandr](https://gandr.ai/) | text-to-speech and voice cloning; flat per-stream pricing across 23 languages. | `ai` `tool` `saas` |
| [geekflare](https://geekflare.com/) | scraping, search and screenshot apis; one key across three endpoints. | `dev` `api` `tool` |
| [gitapp](https://gitapp.dancodes.online/) | desktop github client; notifications and quick review outside the browser. | `dev` `tool` `global` |
| [google ai studio](https://aistudio.google.com/welcome) | playground for gemini; fastest way to test prompts. | `ai` `tool` `dev` `global` |
| [google labs](https://labs.google/) | google's experiments hub; playful product grid. | `ai` `global` `playful` |
| [gov.uk](https://www.gov.uk/) | uk government services and information portal; benchmark for clear public digital design. | `reference` `global` `minimal` |
| [gpui kit](https://gpui-kit.com/) | zed's gpui components; native ui kit for rust. | `dev` `oss` `tool` `minimal` |
| [health vietnam](https://healthvietnam.com/) | multilingual evidence-based clinical encyclopedia and free browser-private who asia-pacific bmi, nutrition, and health calculators across 15 languages. | `health` `reference` `tool` `api` `global` |
| [hotwire](https://hotwired.dev/) | 37signals' html-over-the-wire toolkit; clear docs for turbo and stimulus without heavy javascript. | `dev` `open-source` `frontend` `reference` `global` |
| [icann](https://www.icann.org/en) | internet governance body; dry but authoritative. | `gov` `reference` `global` |
| [iced](https://iced.rs/) | rust gui library; elm-inspired and tidy. | `dev` `oss` `tool` |
| [imagga](https://imagga.com/) | image and video recognition apis; tagging, moderation and visual search. | `ai` `api` `tool` |
| [inference.net](https://inference.net/) | gpu inference provider; straightforward dev pricing. | `ai` `cloud` `dev` `saas` |
| [intellij translation plugin](https://intellij-translation.yiiguxing.top/) | translation plugin for jetbrains ides; multilingual docs and speech. | `dev` `tool` `reference` `global` |
| [jikan](https://jikan.moe/) | unofficial myanimelist api; clean open data. | `dev` `oss` `reference` |
| [justsketchme](https://justsketch.me/) | poseable figure tool; handy for artists. | `tool` `playful` `dev` |
| [keen](https://keen.io/) | event streaming platform on apache kafka; managed and quick to start. | `dev` `api` `cloud` `tool` |
| [kilo cli](https://kilo.ai/cli) | kilo's cli; agents in the terminal. | `ai` `dev` `tool` |
| [kittl](https://www.kittl.com/) | ai design platform; image generation, mockups and curated type in one editor. | `design` `ai` `tool` `saas` |
| [kobotoolbox](https://www.kobotoolbox.org/) | field data collection toolkit; humanitarian and free. | `tool` `nonprofit` `oss` `reference` |
| [kotlin](https://kotlinlang.org/) | jetbrains' concise, multiplatform language for backend, mobile, web and desktop. | `dev` `developer` `oss` `reference` |
| [kyoto travel](https://kyoto.travel/en/) | kyoto city official guide; deep wayfinding across areas, seasons and itineraries. | `travel` `reference` `global` |
| [lalal.ai](https://www.lalal.ai/) | stem splitter and vocal remover; one upload, one job, no clutter. | `ai` `tool` |
| [land-book](https://land-book.com/) | landing page gallery; hand-picked design references. | `reference` `minimal` `tool` |
| [lanfrica](https://lanfrica.com/en) | open catalog mapping ai in africa; the languages, datasets, models and research shaping the continent in one place. | `ai` `africa` `reference` |
| [liners](https://liners.com/) | ai reading assistant; highlight-and-summarize tool. | `ai` `tool` `saas` |
| [llm4ad](https://www.llm4ad.com/) | open-source llm framework for algorithm design; research docs and papers. | `ai` `open-source` `dev` `ml` `reference` `global` |
| [llvm](https://llvm.org/) | open compiler infrastructure project behind a modular toolchain used across the industry. | `oss` `dev` `reference` `global` |
| [lummi](https://www.lummi.ai/) | ai stock image library; generous and fast. | `ai` `tool` |
| [macports ports](https://ports.macports.org/) | package browser; utilitarian dev reference. | `dev` `oss` `reference` `tool` |
| [made in webflow: agriculture](https://webflow.com/made-in-webflow/agriculture) | hand-picked farm sites built in webflow. | `reference` `farm` `tool` |
| [markdown guide](https://www.markdownguide.org/) | reference guide for markdown; plain, searchable docs. | `reference` `reading` `tool` |
| [meiro](https://meiro.elianiva.com/) | lightweight native desktop player for youtube music with synced lyrics and no browser engine. | `tool` `oss` `media` `global` |
| [mobbin](https://mobbin.com/) | ui and ux reference library; searchable mobile and web app screenshots. | `design` `reference` `tool` `global` |
| [nekos api](https://nekosapi.com/) | open-source anime image api; reference for small api docs done well. | `api` `tool` `open-source` |
| [neovim](https://neovim.io/) | hyperextensible vim-based text editor built for modern plugin ecosystems. | `tool` `oss` `dev` `global` |
| [nixos](https://nixos.org/) | reproducible os; docs-driven, principled site. | `oss` `dev` `reference` `minimal` |
| [npm](https://www.npmjs.com/) | the package registry and cli at the center of the javascript ecosystem. | `dev` `oss` `tool` `reference` |
| [nvchad](https://nvchad.com/) | neovim config; fast, beautiful terminal setup. | `dev` `oss` `minimal` `tool` `dark` |
| [obsidian](https://obsidian.md/) | local-first markdown notes; calm typography and a deep plugin ecosystem. | `tool` `minimal` |
| [onorca](https://www.onorca.dev/) | agent orchestration workspace; promising dev tool. | `dev` `ai` `tool` |
| [open source pledge](https://opensourcepledge.com/) | funding pledge for oss; simple, principled page. | `oss` `reference` `minimal` |
| [openart](https://openart.ai/) | all-in-one ai studio for images, video and audio using models from google and openai. | `ai` `tool` `global` |
| [opencode](https://opencode.ai/) | open coding agent; the terminal ai workhorse. | `ai` `dev` `oss` `tool` |
| [openspeedtest](https://speedtest.uen.net/) | self-hosted html5 network speed test you can run on your own server. | `tool` `oss` `global` |
| [panda css](https://panda-css.com/) | build-time, type-safe css-in-js framework for modern websites. | `frontend` `oss` `tool` `dev` |
| [pico css](https://picocss.com/) | classless css framework; minimalism as a feature. | `dev` `oss` `minimal` `tool` |
| [picsart](https://picsart.com/) | image and video editor; a full creative suite inside the browser. | `design` `tool` `saas` |
| [pinetools: invert colors](https://pinetools.com/invert-image-colors) | tiny online utilities; utilitarian tool pages. | `tool` `reference` |
| [porkbun](https://porkbun.com/) | domain registrar with a playful, distinct brand. | `tool` `playful` `dev` |
| [pot](https://pot-app.com/) | cross-platform screen translation and ocr; offline option. | `tool` `reference` `privacy` `global` |
| [pygments](https://pygments.org/) | syntax highlighter; workhorse of code colors. | `dev` `oss` `reference` `tool` |
| [quasar](https://quasar.dev/) | vue framework; thorough docs and component kit. | `dev` `oss` `tool` |
| [ragflow](https://ragflow.io/) | open-source rag engine with an agent platform; enterprise docs. | `ai` `open-source` `dev` `ml` `global` |
| [react native](https://reactnative.dev/) | meta's framework for building native android and ios apps with react. | `dev` `frontend` `oss` `reference` |
| [refero](https://refero.design/) | curated ui and ux screenshot library; searchable patterns from shipped products. | `design` `reference` `tool` |
| [reflex](https://reflex.dev/) | pure-python web apps; framework done cleanly. | `dev` `oss` `tool` |
| [relay evals](https://relayevals.com/) | llm eval tooling; pragmatic testing reference. | `ai` `dev` `tool` `reference` |
| [resend](https://resend.com/) | transactional email api for developers; docs-first product page. | `api` `dev` `saas` `tool` `global` |
| [rpcs3](https://rpcs3.net/) | open-source playstation 3 emulator; builds, compatibility lists and progress reports. | `gaming` `oss` `tool` |
| [ruby](https://www.ruby-lang.org/) | the language itself; a programmer's best friend, docs and community in one calm place. | `dev` `oss` `reference` `tool` |
| [ruby on rails](https://rubyonrails.org/) | the framework that made ruby famous; convention over configuration. | `dev` `oss` `tool` |
| [rubygems](https://rubygems.org/) | official ruby gem registry; the default package source for bundler and most rails projects. | `dev` `oss` `tool` `global` |
| [saaspo](https://saaspo.com) | saas design inspiration gallery; hand-picked selection. | `reference` `saas` `minimal` `tool` |
| [savefrom](https://en1.savefrom.net) | video downloader; quick save from the web. | `tool` `global` |
| [screensdesign](https://screensdesign.com/) | app design library; onboarding flows and paywalls with revenue context. | `design` `reference` `tool` `global` |
| [serpapi](https://serpapi.com/) | search results api with proxies and parsing handled; clear developer docs. | `api` `dev` `tool` `reference` `global` |
| [setapp](https://setapp.com/) | mac app subscription; a curated catalogue of tools for one monthly fee. | `tool` `saas` `global` |
| [siteleaf](https://www.siteleaf.com/) | friendly cms for static sites; jekyll-first publishing. | `dev` `tool` `saas` |
| [sketch](https://www.sketch.com/) | design and prototyping app; a calm, work-first interface. | `design` `tool` `saas` |
| [slint](https://slint.dev/) | rust and embedded ui toolkit; declarative and lean. | `dev` `oss` `tool` |
| [sniffnet](https://sniffnet.app/) | rust network monitor; gorgeous open-source gui. | `oss` `dev` `tool` |
| [sphinx](https://sphinx-doc.org/en/master/index.html) | docs generator; quietly powers half the ecosystem. | `dev` `oss` `reference` `tool` |
| [spotify for developers](https://developer.spotify.com/) | developer portal; clear api docs and a strong dark theme. | `dev` `media` `api` |
| [stable diffusion xl](https://stablediffusionxl.com/) | home of the sdxl image model, tuned for photorealistic and detailed images. | `ai` `ml` `global` |
| [start.me](https://start.me/) | personal start page and bookmark manager for links, feeds, and tools. | `tool` `reference` `global` |
| [strawberry browser](https://strawberrybrowser.com/) | indie browser; fresh take on browsing tools. | `tool` `dev` `playful` |
| [streamline](https://home.streamlinehq.com/) | icon and illustration sets; fast design resources. | `tool` `reference` `dev` |
| [t3 code](https://t3.codes/) | open ai code editor; terminal-first tooling. | `ai` `dev` `tool` |
| [tailadmin](https://tailadmin.com/) | free tailwind dashboard templates; handy starting kit. | `template` `saas` `tool` `dev` |
| [tinyhumans](https://tinyhumans.ai/) | open-source ai agents for desktop and coding; openhuman and medulla. | `ai` `oss` `dev` `tool` |
| [traccar](https://www.traccar.org/) | open gps tracking platform; honest docs-first site. | `oss` `tool` `reference` `dev` |
| [trancy](https://www.trancy.org/) | bilingual subtitles and page translation for language learning. | `ai` `education` `edtech` `tool` `global` |
| [tvmaze](https://www.tvmaze.com/) | tv database and api; no-nonsense data reference. | `reference` `tool` `global` |
| [twitch developers](https://dev.twitch.tv/) | developer portal; api docs for live streaming. | `dev` `media` `api` |
| [typst](https://typst.app/) | modern document system that compiles markup into pdfs with a focus on speed and automation. | `tool` `reference` `oss` `global` |
| [typst universe](https://typst.app/universe/) | curated package registry of templates and plugins for the typst document system. | `tool` `reference` `oss` `global` |
| [unkey](https://www.unkey.com/) | api infra; dark, fast, developer-credible. | `dev` `oss` `tool` `dark` |
| [untitled ui](https://www.untitledui.com/react/components) | best-in-class ui kit reference; every pattern solved. | `template` `reference` `minimal` `saas` |
| [wagtail](https://wagtail.org/) | open-source django cms; python-based, flexible and well documented. | `dev` `oss` `tool` |
| [yahoo! japan](https://www.yahoo.co.jp/) | japanese portal; dense info hierarchy worth studying. | `global` `colorful` |
| [yeoman](https://yeoman.io/) | scaffolding tool for modern web apps; docs that get to the point. | `dev` `oss` `tool` |
| [zamzar](https://www.zamzar.com/) | free online converter for video, audio, images and ebooks without an account. | `tool` `global` |
| [zod](https://zod.dev/) | typescript schema validation; tiny, essential, beloved. | `dev` `oss` `tool` `minimal` |
| [zotero](https://www.zotero.org/) | free reference manager for collecting and citing research. | `reference` `tool` `open-source` `global` |

## reading

| site | why | tags |
|------|-----|------|
| [aap](https://www.aap.ph/) | unclassified - revisit. | `reference` |
| [adec kenya](https://www.adec-kenya.com/) | unclassified - revisit. | `reference` |
| [ageimmune](https://ageimmune.com/) | unclassified - revisit. | `reference` |
| [altalogy](https://www.altalogy.com/) | unclassified - revisit. | `reference` |
| [anime news network](https://www.animenewsnetwork.com/) | anime news and encyclopedia; dense, long-running editorial archive. | `media` `editorial` `global` |
| [axum](https://axum.earth/) | unclassified - revisit. | `reference` |
| [byg advantage](https://www.bygadvantage.com/) | unclassified - revisit. | `reference` |
| [bytes](https://bytes.dev/) | twice-weekly javascript newsletter with a playful take on web dev news. | `dev` `frontend` `reading` |
| [deepseek harness](https://www.deepseek.com/en/harness/) | deepseek agent harness writeup; technical reading. | `ai` `dev` |
| [earendil](https://earendil.com/) | unclassified - revisit. | `reference` |
| [fair](https://fair.io/) | unclassified - revisit. | `reference` |
| [flint](https://www.flint.com/) | unclassified - revisit. | `reference` |
| [gci world 2026 student guide](https://curved-rambutan-a71.notion.site/GCI-World-2026-September-Student-Guide-971cfa7cece78245925781c15c64559b) | student guide doc; keep for reference. | `education` `reference` |
| [hugo](https://hugoinc.com/) | unclassified - revisit. | `reference` |
| [human.md](https://www.human-md.ai/) | briana may's manifesto on what humans bring to creative work with ai. | `ai` `reading` |
| [lobsters](https://lobste.rs/) | computing-focused link aggregator with a quiet, text-first interface and an engaged community. | `dev` `reading` `global` |
| [lucumr](https://lucumr.pocoo.org/) | armin ronacher's blog; essential longform on software. | `dev` `editorial` `oss` |
| [macrumors](https://www.macrumors.com/) | apple news, rumors, and product coverage; long-running enthusiast pulse. | `editorial` `reference` `global` |
| [mental models](https://mentalmodels.co/) | mental models reference; clear thinking tool. | `reference` `reading` |
| [mozilla release management](https://release.mozilla.org/) | engineering blog; shipping notes from the firefox team. | `dev` `editorial` |
| [nela healthcare](https://nelahealthcare.com/) | unclassified - revisit. | `reference` |
| [note](https://note.com/) | japanese platform for essays, manga, photos and audio; creator-first publishing. | `reading` `editorial` `global` |
| [pontem innovations](https://www.ponteminnovations.ca/) | unclassified - revisit. | `reference` |
| [radish](https://www.myradish.com/) | unclassified - revisit. | `reference` |
| [rustify](https://rustify.rs/) | unclassified - revisit. | `reference` |
| [sensiq](https://sensiq.co/) | unclassified - revisit. | `reference` |
| [shared drive folder](https://drive.google.com/drive/folders/14cuJTWCwVaVJ3yaxUMExBY0dCkZFwMXj) | shared folder; contents unclassified - revisit. | `reference` |
| [siren](https://siren.io/) | unclassified - revisit. | `reference` |
| [slate demo](https://demo.slate-app.online/app/demo) | unclassified - revisit. | `reference` |
| [spark x2.5 heretic](https://ollama.com/maternion/spark-x2.5-heretic) | uncensored model experiment on ollama; worth a poke. | `ai` `dev` `oss` |
| [stephen's blog](https://stuxf.dev/) | personal blog on cybersecurity and other curious technical topics. | `security` `reading` `dev` |
| [technobrain group](https://www.technobraingroup.com/) | unclassified - revisit. | `reference` |
| [tekateki studios](https://www.tekatekistudios.com/) | unclassified - revisit. | `reference` |
| [the drop times](https://www.thedroptimes.com/) | web and dev news outlet; daily industry pulse. | `editorial` `dev` |
| [untitled figma file](https://www.figma.com/design/zuCrG2w3959zW2lWhojHge/Untitled?node-id=0-1) | own figma canvas; working reference file. | `tool` `reference` |
| [ved-net](https://www.ved-net.com/en/) | unclassified - revisit. | `reference` |
| [vidi corp](https://vidi-corp.com/) | unclassified - revisit. | `reference` |
| [world labs: atlas](https://www.worldlabs.ai/blog/atlas) | spatial ai writeup; worth a slow read. | `ai` `reading` |
| [you could have trained the kimi k1.5](https://morluto.bearblog.dev/you-could-have-trained-the-kimi-k1-5/) | essay on training kimi; worth the read. | `ai` `reading` |
