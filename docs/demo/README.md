# Demo Assets

## Current demos

| File | Description |
|------|-------------|
| `veriroot-demo.gif` | Dashboard tour — fleet registration, command signing, block landing live in the ticker |

## Adding more demos

GitHub renders committed `.gif` files inline. Record with any screen
recorder, convert to GIF, and drop the file here, then update the
`<img>` reference in `README.md`.

### Convert MP4 → GIF

```bash
ffmpeg -i recording.mp4 \
  -vf "fps=15,scale=820:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" \
  -loop 0 veriroot-demo.gif
```

### Tips

- Keep the GIF under ~8 MB for snappy GitHub rendering.
- Use a dark background — Veriroot's theme is slate/indigo and reads
  well against #0b1220.
- Script the demo: register robot → sign command → watch block land
  in the ticker → open the explorer → click into a robot's detail
  page.
