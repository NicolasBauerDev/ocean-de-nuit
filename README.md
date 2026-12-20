# Océan de nuit

Un mod pour l'app de bureau Claude : il met un océan de nuit animé en arrière-plan des sessions Claude Code. On y voit une lune et son reflet sur l'eau, des étoiles qui scintillent, une étoile filante de temps en temps, des vagues lentes et un petit navire qui tangue avec sa lanterne. Les couleurs de l'app passent en bleu nuit.

## Installer

Dans une session Claude Code, dans un terminal :

```
/plugin install ocean-de-nuit --marketplace NicolasBauerDev/ocean-de-nuit
```

Réponds `y` pour ajouter la source, puis choisis la portée avec Entrée.

Depuis un terminal, sans ouvrir de session :

```bash
claude plugin install ocean-de-nuit --marketplace NicolasBauerDev/ocean-de-nuit
```

Dans l'app de bureau : clique sur + à côté de la zone de saisie, puis Plugins, Add marketplace avec `NicolasBauerDev/ocean-de-nuit`, puis Add plugin.

Le fond s'affiche dans l'app de bureau Claude (onglet Code) ; le terminal n'affiche pas d'arrière-plan.

## Fichiers

- `.claude-plugin/plugin.json` : le nom et la version du mod.
- `hooks/hooks.json` : indique quel fichier de code charger.
- `hooks/register.tsx` : le mod lui-même (couleurs, dessin de la scène, animations).
- `hooks/make-colors.js` : l'outil qui calcule toutes les couleurs de l'app à partir de quelques-unes.
- `apercu.html` : ouvre-le dans un navigateur pour voir la scène sans lancer Claude.

## Modifier le mod

- Couleurs de l'app : le bloc `makeColors` en haut de `register.tsx`.
- Scène : la constante `SCENE` (lune, navire, vagues) et son bloc `<style>` (vitesses des animations).
- Tangage du navire : la règle `@keyframes rock`.

## Le tester sans l'installer

```bash
claude --plugin-dir ~/Documents/mods-claude/ocean-de-nuit
```

Vérifier qu'il est valide :

```bash
claude plugin validate ~/Documents/mods-claude/ocean-de-nuit
```
