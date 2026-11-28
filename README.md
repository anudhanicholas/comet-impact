# Comet Impact

A pixel-art space theme for the Claude desktop app. Behind the chat, a comet streaks toward Earth, and how close it gets follows your 5-hour usage limit: at 0% it is far away, and as you use Claude it moves closer. When you reach 100% it hits Earth and shatters it into glowing pieces. Earth is rebuilt when the limit resets.

The scene is fully animated: planets go round a sun on full orbits, an asteroid belt turns, stars drift in layers, shooting stars cross the sky and a satellite circles Earth. A GPU shader draws it all as chunky pixels in a bold 18-color palette with retro dithering. Chat messages have no bubbles, so only the words sit over the scene.

## Install

At the prompt of a terminal session:

```
/plugin install comet-impact --marketplace anudhanicholas/comet-impact
```

Answer `y` to add the marketplace, then press Enter to pick the user scope.

From a shell:

```
claude plugin install comet-impact --marketplace anudhanicholas/comet-impact
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `anudhanicholas/comet-impact`, then Add plugin.

## Use

- `/comet 75` previews the comet at any percent from 0 to 100 (`/comet 100` shows the impact).
- `/comet` on its own goes back to following your real usage.
- The status line shows how far the comet has come and when the limit resets.

The scene shows in the desktop and mobile apps; the terminal shows the status line only. The pixel effect needs the desktop app; the mobile app, and Reduce Motion, show the smooth version. The usage reading comes from a Claude subscription's 5-hour limit.
