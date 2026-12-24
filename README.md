# Ocean at Night

A mod for the Claude desktop app that puts an animated night ocean behind your Claude Code sessions: a moon and its shimmering reflection on the water, twinkling stars, the occasional shooting star, slow rolling waves, and a small ship gently rocking with its lantern lit. The app's colors switch to a deep navy theme to match.

In light mode the same scene turns to day: a hazy sun, slow drifting clouds, a wooden ship with cream sails, islands in soft colors, and a pale blue theme for the app. It follows the Claude app's appearance setting, so with the app set to follow the system, day and night switch along with your computer.

Every few minutes you sail past an island drifting in from the right (a palm islet, a rocky spire, a wooded hill or a lighthouse), and every couple of minutes something crosses the sky: a lone gull, a V of gulls, a few bats skimming the horizon or an albatross. Now and then gulls land on the ship's yards, or bats hang from its rigging, before flying off again. By day, swallows take the bats' place. What shows up, how many, and when, is random.

The scene is clickable (desktop and mobile apps): click the ship for one of its random reactions (a cannon shot, a gust in the sails or a whale surfacing alongside), the moon for a shower of shooting stars (or the sun for a rainbow), the sea for a leaping dolphin, a bird to scare it off (clicking the ship also startles the ones perched on it), and a passing island for its own surprise.

In the desktop app, the ship and the moon (or the sun) stay in the free space on either side of the conversation. Open or close the menu or a side panel and they glide to their new spot; when the margin gets narrow, the ship shrinks to fit. If there is no margin left, they stay behind the text.

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `islandMinutes` | 5 | Average minutes between two islands (randomized around it). 0 turns islands off. |
| `flyerMinutes` | 2 | Average minutes between two flights of birds or bats. 0 turns them off. |

Change them in Claude Code's config menu (`/config`) or under `pluginConfigs` in `~/.claude/settings.json`.

## Install

In a Claude Code session, in a terminal:

```
/plugin install ocean-de-nuit --marketplace NicolasBauerDev/ocean-de-nuit
```

Answer `y` to add the marketplace, then press Enter to pick the scope.

From a terminal, without opening a session:

```bash
claude plugin install ocean-de-nuit --marketplace NicolasBauerDev/ocean-de-nuit
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `NicolasBauerDev/ocean-de-nuit`, then Add plugin.

The background shows in the Claude desktop app (Code tab); the terminal does not draw backgrounds.

## Files

- `.claude-plugin/plugin.json`: the mod's name and version.
- `.claude-plugin/marketplace.json`: lets this repository be installed from directly.
- `hooks/hooks.json`: tells Claude Code which code file to load.
- `hooks/register.tsx`: the mod itself (colors, scene drawing, animations).
- `hooks/make-colors.js`: the helper that builds the app's full color palette from a few colors.
- `apercu.html`: open it in a browser to preview the scene (with an island and a few gulls) without launching Claude.

## Customizing

- App colors: the `makeColors` block at the top of `register.tsx` (one palette for dark mode, one for light mode).
- Scene colors: the `INK` table, where each color has its night and day value.
- Scene: the `sceneMarkup` function (moon, sun, ship, waves) and its `<style>` block (animation speeds).
- Ship rocking: the `@keyframes rock` rule.
- Islands: the `ISLANDS` list (drawings) and `islandMarkup` (crossing).
- Flying animals: the `SPECIES` list (drawing, group sizes, speed) and `formation` (how a group is laid out).

## Try it without installing

```bash
claude --plugin-dir /path/to/ocean-de-nuit
```

Check that it's valid:

```bash
claude plugin validate /path/to/ocean-de-nuit
```

## License

MIT, see [LICENSE](LICENSE).
