# Ocean at Night

A mod for the Claude desktop app that puts an animated night ocean behind your Claude Code sessions: a moon and its shimmering reflection on the water, twinkling stars, the occasional shooting star, slow rolling waves, and a small ship gently rocking with its lantern lit. The app's colors switch to a deep navy theme to match.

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
- `apercu.html`: open it in a browser to preview the scene without launching Claude.

## Customizing

- App colors: the `makeColors` block at the top of `register.tsx`.
- Scene: the `SCENE` constant (moon, ship, waves) and its `<style>` block (animation speeds).
- Ship rocking: the `@keyframes rock` rule.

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
