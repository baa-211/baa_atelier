# Commit & Branch Conventions · baa atelier

These are the house rules for branching and committing on this project. Keep to them so the
history stays readable for non-developers while still carrying the technical detail engineers need.

---

## Branch naming

Format: `baa_<mon><dd>_v<n>`

- `baa_` is the project prefix
- `<mon><dd>` is the lowercase 3-letter month + zero-padded day (e.g. `jun09`)
- `v<n>` is the version of work for that day, starting at `v1`

Examples: `baa_jun09_v1`, `baa_jun09_v2`, `baa_dec24_v1`

---

## Commit philosophy

- **One group per commit.** Each commit covers a single concern (setup, design system, a
  page, etc.). Never mix unrelated changes.
- **Friendly first, technical second.** The top of the message is written for anyone, Baha
  included, to understand what changed and why. The technical detail lives in a clearly
  separated section at the bottom.
- **Bullets, one per line.** No run-on paragraphs.
- **A minimalist emoji leads every group**, as a quick visual tag for the kind of change.

---

## Commit message format

```
<emoji> <Group title in plain language>

- <friendly bullet: what changed, in human terms>
- <friendly bullet>
- <friendly bullet>

---
Technical notes:
- <file/module-level detail, libraries, decisions, gotchas>
- <data shapes, config, build implications>

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
```

Rules:
- The first line (subject) is `<emoji> <Group title>`, kept short, with no trailing period.
- Leave one blank line, then the friendly bullets.
- Separate the technical section with a `---` divider and a `Technical notes:` heading.
- End every commit with the `Co-Authored-By` trailer.

---

## Emoji legend (minimalist set)

| Emoji | Group |
|-------|-------|
| 🏗️ | Project setup / tooling / config |
| 🎨 | Design system, styling, fonts, layout foundations |
| 🧩 | Reusable components / building blocks |
| 🗂️ | Content & data |
| 🖼️ | Images & media assets |
| 🏠 | Home page |
| 🧱 | Projects section |
| 🛋️ | Collection section |
| ✍️ | About / Contact / FAQ / forms |
| 🔍 | SEO, metadata, icons, performance |
| 📄 | Documentation |
| 🐛 | Bug fix |
| ♻️ | Refactor / cleanup |

Add new rows here if a genuinely new kind of work appears, but keep the set small and obvious.

---

## Quick checklist before committing

- [ ] On a correctly named branch (`baa_<mon><dd>_v<n>`)
- [ ] Changes staged belong to **one** group
- [ ] Subject line starts with the right emoji
- [ ] Friendly bullets are readable by a non-developer
- [ ] `Technical notes:` section present with real detail
- [ ] `Co-Authored-By` trailer at the bottom
