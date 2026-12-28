# deepseek-chan-opencode

A small companion for **OpenCode Desktop**: DeepSeek-chan (鲸鱼娘 / "big fat
fish") lives in the bottom of the left sidebar and reacts to the current
session's state. Built as an OpenCode Desktop GUI plugin (contract 1.21);
it requests **no privileged capabilities** — UI and read-only access only.

## What it does

- Idle: cycles idle poses, blinks, occasionally eats rice, slacks off, swims,
  yawns or stretches; sleeps after 3 minutes idle.
- Busy: `thinking` pose with “Thinking…”, switching to `deepthink` after 15 s.
- Waiting on you (`waiting-question` / `waiting-permission`): `asking` pose
  with “Waiting for you~”.
- Finished / failed / interrupted: brief `happy` / `oops` / `surprised` pose.
- Click her to pat (“Ehehe~”); hover tooltip “Pat me”.
- Command palette: **DeepSeek-chan: Show or hide**.

All 25 pose images are preloaded once at plugin setup via the `Images` service,
so pose swaps use cached `ImageId`s and appear immediately.

## Install / enable

OpenCode Desktop scans `~/.config/opencode/plugins/` for plugin folders. This
repo is linked there so edits happen in `~/code`:

```sh
mkdir -p ~/.config/opencode/plugins
ln -sfn ~/code/deepseek-chan-opencode ~/.config/opencode/plugins/deepseek-chan-opencode
```

OpenCode Desktop asks to enable a plugin on first load (and whenever its files
change, because approval is tied to the file hash). Manage it under
**Settings → Extensions → Plugins** (switch / Reload).

For one-off headless runs:

```sh
opencode --plugin-dir ~/code/deepseek-chan-opencode --snap out.png --scene sidebar-sections --size 1280x800 --at 1
```

## Layout

```text
deepseek-chan-opencode/
├── plugin.toml                  OpenCode Desktop GUI plugin manifest
├── init.js                      state machine + sidebar.footer slot + command
├── sprites.js                   generated: 25 poses as preloaded data URLs
├── scripts/build_sprites.py     regenerate sprites.js from CrossPet assets
├── LICENSE                      MIT (plugin code only)
├── ART-LICENSE.md               CC BY-NC-SA 4.0 notice + modifications
├── ART-LICENSE-CrossPet.md      upstream CrossPet characters LICENSE (copy)
├── CREDITS.md                   attribution summary
└── README.md
```

## Rebuilding sprites

Requires Pillow with WebP support and a checkout of
[CrossPet](https://github.com/lokicorvus/crosspet):

```sh
python3 scripts/build_sprites.py --source /path/to/crosspet/characters/deepseek
# drop --no-mirror to keep the original orientation (currently mirrored)
```

## Licenses

- **Plugin code** (`init.js`, `scripts/`, docs): MIT — see `LICENSE`.
- **Artwork** (`sprites.js`, adapted from CrossPet's `characters/deepseek`):
  **CC BY-NC-SA 4.0** — non-commercial, attribution, share-alike. See
  `ART-LICENSE.md`, `ART-LICENSE-CrossPet.md` and `CREDITS.md`.
- Unofficial fan project; not affiliated with or endorsed by DeepSeek.
