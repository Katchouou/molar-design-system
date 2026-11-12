# Molar Design System

A dark-theme, information-dense **B2B workflow / data-platform** component library, replicated **1:1 from the Molar Figma source**. Pure **HTML + external CSS** with a `.m-` class prefix — no build step, no framework. Designed to be consumed by developers directly and by large models generating high-fidelity prototypes.

## What's here

```
molar-design/
├── assets/css/
│   ├── fonts.css           # Inter webfont (@import) — load FIRST
│   ├── tokens.css          # design tokens → CSS variables (the only source of colors/sizes)
│   └── design-system.css   # every .m-* component
├── assets/icons/           # real SVG icons exported from Figma (currentColor)
├── examples/               # _accept-<component>.html — standalone page per component, every variant + state
├── references/
│   ├── components.md       # authoritative markup catalog (copy these templates)
│   ├── patterns.md         # how to compose components into full screens
│   ├── tokens.md           # every token and when to use it
│   └── checklist.md        # quality bar to self-verify against
├── manifest.json           # machine-readable component catalog (for MCP / LLM queries)
└── SKILL.md                # instructions for an LLM generating Molar pages
```

## Quick start

Link the three stylesheets in order, then use the `.m-` classes:

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <link rel="stylesheet" href="assets/css/fonts.css">
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/design-system.css">
</head>
<body>
  <button class="m-btn m-btn--primary"><span>新建任务</span></button>
</body>
</html>
```

Icons: inline the SVG from `assets/icons/<name>.svg`. They use `fill`/`stroke="currentColor"`, so the parent's CSS `color` drives them.

## Rules for consumers (developers and LLMs)

1. **Dark theme only.** Base background `#0B0D0E`; surfaces step up `#101112` → `#17191A` → `#242628`. Light colors are text/icons.
2. **Never hardcode values.** Every color, radius, spacing comes from `tokens.css` variables. Pull from them.
3. **Reuse, don't reinvent.** If a `.m-` component exists, use it. Compose components; don't write new primitives. Larger components (Side Panel, Tool Container) are compositions of smaller ones.
4. **Copy markup verbatim** from `references/components.md`, swap in real content, keep the classes.
5. **Body text 12px / weight 400**; 14px for emphasis. `8px` radius, `1px` borders, subtle shadows. `#006AFF` is the single accent.
6. **Complete states.** Use the provided `:hover` / `.is-*` classes; show realistic states.

## For large models

- `manifest.json` is the machine-readable index: 25 components with their classes, variants, states, icons, and a markup template each.
- `SKILL.md` is the generation playbook (archetypes, rules, workflow).
- The `examples/_accept-*.html` pages are the ground-truth render of every variant — when in doubt, match them.

## Coverage

25 components, all pixel-replicated from Figma: Button, Input, Checkbox/Radio, Switcher, Toggle, Table, Dropdown/Menu, Dialog, Node Card, Search/Filter, Navigation+Header, Toast, Action bar, Pagination, Date picker, Tooltip, Tab, and the Tool suite (type icons, operating-panel item, toolbar, container, questionnaire, audio/video player, header toolbar) + Side Panel (workflow / in-tool / tool-config).

## License / source

Internal Molar design system. Generated from the Figma library `🔹 Molar重构组件库`.
