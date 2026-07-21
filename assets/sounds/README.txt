Drop your own sound effects here to replace the built-in synthesized
WebAudio sounds (see AudioMgr.play() in script.js):

  click.mp3     - button click
  correct.mp3   - correct answer
  wrong.mp3     - wrong answer
  levelup.mp3   - level complete
  gameover.mp3  - game over
  victory.mp3   - victory
  music.mp3     - background music loop

Then update AudioMgr.play() / startMusic() in script.js to play these
files with `new Audio('assets/sounds/<name>.mp3').play()` instead of
the synth tones.
