# Artwork license and attribution

The character sprites embedded in `sprites.js` are adapted from **CrossPet**
(`lokicorvus/crosspet`), directory `characters/deepseek/`, fetched 2026-12-28.
Only the DeepSeek character's poses are used (25 of its 68 files).

- Source: https://github.com/lokicorvus/crosspet
- Upstream character license: https://github.com/lokicorvus/crosspet/blob/main/characters/LICENSE.md
  (a copy is included as `ART-LICENSE-CrossPet.md`)
- License: **CC BY-NC-SA 4.0** —
  https://creativecommons.org/licenses/by-nc-sa/4.0/

## Attribution

- Character design, DeepSeek / 鲸鱼娘: original 「溟月」 design by 上善无形
  (Shangshan Wuxing, 2025-06, CC BY-NC-SA 4.0); deep-sea maid whale girl
  (「大肥鱼」, Da Fei Yu) by Bilibili creator ZipZipPipe.
- Poses: CrossPet (`lokicorvus/crosspet`), AI-generated re-interpretations of
  those community designs, contributed by its authors and contributors.
- Local adaptation by pum (2026).

## Changes made

- Downscaled each pose to 360 px height with Lanczos resampling.
- Re-encoded as lossy WebP (quality 82, alpha quality 90).
- Horizontally mirrored (flipped left-to-right).
- Embedded as base64 `data:image/webp` URLs in `sprites.js` for preloading
  inside the OpenCode Desktop GUI plugin sandbox.

These adapted sprites remain under **CC BY-NC-SA 4.0**. They may be reused or
shared non-commercially with attribution to CrossPet and the original
character creators above, and any derivative must be released under the same
license. The plugin code itself is MIT-licensed (see `LICENSE`).

DeepSeek is a trademark of its respective owner. This is an unofficial fan
project, not affiliated with or endorsed by DeepSeek.
