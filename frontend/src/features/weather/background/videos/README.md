# SkyCast Weather Background Video Assets

This directory documents and indexes the atmospheric video footage assets used by SkyCast's full-screen dynamic video engine.

## Asset Directory & Serving Strategy

- **Static Serving Path:** `/public/videos/`
- **Component Access:** `<video src="/videos/[filename].mp4" />`
- **Encoding Standard:** MP4 container, H.264 video codec, AAC or no audio, 24-30 FPS.
- **Mobile Optimizations:** Continuous loop, muted, `playsinline`, `object-fit: cover`.

---

## Video Category Mapping

| Category | Filename | Description | File Size |
| :--- | :--- | :--- | :--- |
| **RAIN** | `rain.mp4` | Realistic falling rainfall and water droplets | ~2.5 MB |
| **SUNNY** | `sunny.mp4` | Daylight scenery with blue skies and sunlight | ~20 MB |
| **CLOUDY** | `cloudy.mp4` | Moving grey cloud layer with atmospheric depth | ~447 KB |
| **THUNDERSTORM** | `thunderstorm.mp4` | Dark storm clouds, active lightning, and rain | ~1.5 MB |
| **SNOW** | `snow.mp4` | Realistic falling snow and cold scenery | ~905 KB |
| **FOGGY** | `fog.mp4` | Moving mist, low visibility, and rolling fog | ~191 KB |
| **CLEAR NIGHT** | `clear-night.mp4` | Night skies, stars, and moonlit environment | ~5.3 MB |
| **PARTLY CLOUDY** | `partly-cloudy.mp4` | Moving clouds with sunlight breaking through | ~502 KB |

---

## Crossfade Transitions & Fallback

The `WeatherVideoBackground` component utilizes a dual-layer video crossfade system (`layerA` & `layerB`). When the active weather condition updates:

1. The standby layer loads the target video asset.
2. The layer begins playback safely without interrupting the active video.
3. Once valid video frames are decoded, a CSS 1.2s opacity transition crossfades the layers.
4. If a video fails to load, browser autoplay policy blocks media, or the user enables reduced-motion preferences, atmospheric CSS gradients (`fallbackGradient`) guarantee a beautiful experience.
