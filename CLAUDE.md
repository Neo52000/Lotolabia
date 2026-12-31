# CLAUDE.md

Trois parties : `web/` (Next.js), `backend/` (FastAPI), `mobile/` (Flutter). Contexte : `README.md`, `SECURITY.md`.

<!-- JARVIS:SKILLS:START -->

## JARVIS — SKILLS WORKFLOW

### Avant

- **Décision importante** (architecture, données, sécurité, coût) : `/grill-me` pour éprouver le plan avant de coder. Déclenchement manuel. Inutile pour une correction simple.
- **Besoin d'une compétence** : `find-skills` pour chercher. Relire la source, la licence et les scripts, puis demander l'accord avant toute installation. Version épinglée par commit, dans `skills-lock.json`.

### Pendant

- **Interface web** : `frontend-design` pour un écran nouveau ou une refonte demandée, dans la charte de `branding/`.
- **Statistiques** : ne jamais présenter un tirage comme prévisible, ne jamais inventer un résultat.

### Après

- **Interface modifiée** : vérifier le parcours avec `agent-browser`, sur l'application locale. Commande : `npx -y agent-browser@0.45.1`, jamais ajoutée aux dépendances, avec `AGENT_BROWSER_SESSION=lotolabia-test` et `AGENT_BROWSER_ALLOWED_DOMAINS=localhost,127.0.0.1`. Aucun profil personnel, aucun site de production, aucun paiement ni envoi réel. Le dossier `web/` n'a pas de test de bout en bout : ce contrôle le complète, il ne remplace pas les tests.
- `web/` : `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. `backend/` : `ruff check app tests`, `python -m pytest -q`. `mobile/` : `flutter analyze`, `flutter test`.

<!-- JARVIS:SKILLS:END -->
