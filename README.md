<div align="center">

<!-- Animated gradient banner (renders live on GitHub, no video/GIF hosting needed) -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0A0E27,50:2F8BF7,100:FFCC22&height=180&section=header&text=YOGZZ%20MATH%20HEADS&fontSize=42&fontColor=FFFFFF&fontAlignY=38&animation=fadeIn&desc=Think%20Fast%20%E2%80%A2%20Solve%20%E2%80%A2%20Win&descAlignY=58&descSize=18" width="100%" alt="Yogzz Math Heads banner" />

<img src="assets/logo.png" width="180" alt="Yogzz Math Heads logo" />

<!-- Animated typing tagline -->
<a href="#">
  <img src="https://readme-typing-svg.demolab.com?font=Press+Start+2P&size=14&duration=2600&pause=900&color=FFCC22&center=true&vCenter=true&width=600&lines=A+RETRO+PIXEL+MATH+ARCADE+GAME;COLLECT+THE+CORRECT+ANSWER;BEAT+YOUR+HIGH+SCORE!" alt="Typing SVG" />
</a>

<br/>

![HTML5](https://img.shields.io/badge/HTML5-0A0E27?style=for-the-badge&logo=html5&logoColor=FF8C1A)
![CSS3](https://img.shields.io/badge/CSS3-0A0E27?style=for-the-badge&logo=css3&logoColor=2F8BF7)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6-0A0E27?style=for-the-badge&logo=javascript&logoColor=FFCC22)
![No Frameworks](https://img.shields.io/badge/Frameworks-None-3ECB5A?style=for-the-badge)
![Made by Yogzz](https://img.shields.io/badge/Made%20by-Yogzz-8B4DE0?style=for-the-badge)

</div>

---

## 🕹️ About

**Yogzz Math Heads** is a retro, pixel-arcade math game built from scratch with plain **HTML5, CSS3, and vanilla JavaScript (ES6)** — no frameworks, no build tools, no dependencies. Just open `index.html` and play.

Answer blocks float around a neon arcade arena. A math question appears at the top — walk your Math Head into the correct answer before the timer runs out. Chain correct answers for a combo multiplier, survive five escalating levels, and try to beat your high score.

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:2F8BF7,100:8B4DE0&height=3&width=100%25" width="100%" alt="divider" />
</div>

## ✨ Features

| | |
|---|---|
| 🎮 | Full arcade flow — splash, menu, instructions, settings, pause, level-complete, game over, victory, credits |
| ➕➖✖️➗ | Math difficulty scales with level — addition → subtraction → multiplication → division |
| 🔥 | Combo multiplier for back-to-back correct answers |
| ❤️ | 3 lives, screen-shake + flash feedback on a wrong answer |
| ⏱️ | Countdown timer per question, gets tighter every level |
| 🏆 | Local high score saved with `localStorage` |
| 🎨 | CRT scanline / vignette cabinet look, toggleable in Settings |
| 🔊 | Built-in WebAudio synth sound effects & music — zero audio files required |
| ⌨️ | Arrow keys / WASD + on-screen D-pad for mobile & touch |
| 🌍 | All UI text lives in one language file (`lang/en.js`) — translate the whole game by editing one file |
| 📱 | Fully responsive, works on desktop and mobile browsers |

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:8B4DE0,100:E8343F&height=3&width=100%25" width="100%" alt="divider" />
</div>

## 🚀 Getting Started

No installation, no build step, no server required.

```bash
git clone https://github.com/yogesshwazz-do/MathHeads.git
cd MathHeads
```

Then just **open `index.html`** in any modern browser (Chrome, Edge, Firefox, Brave, Opera, or mobile).

> 💡 Tip: for the best experience (and so the browser doesn't block audio autoplay quirks), serve it locally instead of double-clicking the file:
> ```bash
> npx serve .
> # or
> python3 -m http.server 8000
> ```

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:E8343F,100:FFCC22&height=3&width=100%25" width="100%" alt="divider" />
</div>

## 🎯 How to Play

- **Move:** `↑ ↓ ← →` or `W A S D` — or the on-screen D-pad on touch devices
- A math question appears at the top of the arena
- Walk into the **correct** floating answer block
- ✅ Correct → `+10 × combo` score, combo grows, next question
- ❌ Wrong or out of time → lose a life, combo resets, screen shakes
- Clear enough questions to level up — more blocks, faster movement, harder math, less time
- Beat all 5 levels with a life left to **win**. Lose all 3 lives and it's **game over**.

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:FFCC22,100:3ECB5A&height=3&width=100%25" width="100%" alt="divider" />
</div>

## 📁 Project Structure

```
MathHeads/
│
├── index.html          # Markup for every screen (menu, HUD, overlays…)
├── style.css            # Retro arcade-cabinet theme (CRT FX, glow, layout)
├── script.js             # Game engine: state machine, canvas loop, audio, math logic
├── README.md
│
├── lang/
│   └── en.js              # Every UI string in one place — translate the game here
│
└── assets/
    ├── logo.png            # Your logo — used on splash, menu, HUD, end screens
    ├── sounds/              # Optional: drop your own .mp3 SFX/music here
    └── images/               # Optional: extra decorative art
```

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:3ECB5A,100:2F8BF7&height=3&width=100%25" width="100%" alt="divider" />
</div>

## 🛠️ Customization

- **Translate the game:** copy `lang/en.js` → `lang/xx.js`, translate the values (keep the keys), then point the `<script src="lang/en.js">` tag in `index.html` at your file.
- **Swap in real audio:** drop `.mp3` files into `assets/sounds/` and update `AudioMgr.play()` in `script.js` to play them instead of the built-in synth tones — see `assets/sounds/README.txt`.
- **Custom player sprite:** the Math Head is currently drawn on canvas in `Game.drawPlayer()`. Add a `player.png` to `assets/` and swap in an `Image` draw call to use your own sprite.
- **Tune difficulty:** level pacing, block counts, speeds, and timers all live in `Game.levelConfig()` in `script.js`.

<div align="center">
<img src="https://capsule-render.vercel.app/api?type=rect&color=0:2F8BF7,100:8B4DE0&height=3&width=100%25" width="100%" alt="divider" />
</div>

## 🌐 Browser Support

Chrome · Edge · Firefox · Brave · Opera · Mobile browsers

## 📜 License

This project is an original creation — free to use, modify, and build on for your own arcade experiments.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:FFCC22,50:2F8BF7,100:0A0E27&height=120&section=footer&text=Developed%20by%20Yogzz&fontSize=22&fontColor=FFFFFF&fontAlignY=70&animation=fadeIn" width="100%" alt="footer banner" />

</div>
