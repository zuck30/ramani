---
layout: default
body_class: prose
title: taste
description: why taste is the core skill for ai assisted design, and how ramani gives an agent a curated reference set.
---

# Taste is a new core skill. Give your AI design taste.

ramani is a map of {{ site.data.links | size }} hand-picked websites. every entry has a one-line note on why it is worth keeping, one category, and tags from a controlled vocabulary.

it exists because generating a page is now cheap. deciding what a page should feel like is not.

# why taste is the bottleneck

models are good at producing options. they are not good at knowing which option is any good in your context.

left alone, an agent reaches for the average of its training data: the same hero, the same gradient, the same three-column feature grid. it can describe a style, but it has no memory of the specific sites that make a style worth using.

taste is the filter between those options. it is knowing that one reference has the right restraint, another has the right rhythm, and a third is impressive but wrong for this project.

that filter used to live in bookmarks, screenshots and instinct. ramani gives it a shape: a bounded set of real sites, each with a note that says what to notice.

# what the tool does

the data is the product. the site, the api, the cli and the mcp server are ways to reach it.

- **browse** the [index]({{ '/' | relative_url }}) for deliberate inspiration.
- **search** by title, note, tag or category.
- **brief** a project with `ramani brief "fintech onboarding"` to get a small set of references and the reason each one fits.
- **expand** a reference with `ramani similar "Mercury"` to find adjacent patterns.
- **capture** a new site with `ramani add <url>` so the next brief is better.
- **give it to an agent** through the [cli]({{ '/cli/' | relative_url }}) or the [mcp server](https://github.com/zuck30/ramani/blob/main/mcp/README.md), so the agent can call real references instead of inventing them.

`ramani brief "onboarding for farmers" --prompt` turns a brief into a ready-to-paste prompt. it includes the references and an instruction to name the concrete pattern worth stealing. no model is called, and no api key is involved.

# what ramani is not

- it is not a design system.
- it is not a ranking algorithm.
- it is not a model.
- it is not a substitute for looking at the work.

it is a curated memory. the judgment stays human. the tool makes that judgment available at the moment an agent or a person needs it.

# the boundary

the cli is local and deterministic. the mcp server exposes the same data to agents. the site chat answers visitors. git stays an explicit human or agent action.

that separation is deliberate. a small, opinionated dataset is more useful than a large, undifferentiated one.

if this sounds like the workflow you want, start with the [cli]({{ '/cli/' | relative_url }}) or read the raw [api]({{ '/api/' | relative_url }}).
