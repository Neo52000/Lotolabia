# Audit path traversal du 19/12/2026

Périmètre : CWE-22, CWE-23, CWE-36. Dépôt lotolabia, branche de base `claude/lotolab-ia-fullstack-6lbsw9`.
Méthode : lecture du code, règle Semgrep maison, fixtures, tests existants.

## Pile

Backend FastAPI (`backend/`), web Next.js en TypeScript (`web/`), migrations Supabase (`supabase/`, sans Edge Function), application Flutter (`mobile/`, non scannée).

## Cartographie

| Entrée | Source du chemin | Contrôle | Verdict |
| --- | --- | --- | --- |
| `POST /admin/import/manual`, `file.filename` (`backend/app/api/v1/admin.py:91-98`) | Nom du fichier envoyé par l'administrateur | Utilisé pour `PurePosixPath(...).suffix` (liste blanche d'extensions), le journal d'audit et le champ `source_url` en base. Jamais passé à `open`, `Path` ni à un Storage | Sûr, le nom n'atteint aucun chemin |
| Contenu ZIP, `_maybe_unzip` (`backend/app/collector/parser.py:85-91`) | Archive envoyée ou téléchargée | `ZipFile` sur `BytesIO`, `namelist()` filtré sur `.csv`, lecture en mémoire par `archive.read`. Aucun `extract` ni `extractall`, aucune écriture disque | Sûr, pas de zip slip |
| `stats.py`, `draws.py`, en-têtes `Content-Disposition` | Noms fixes dans le code | Aucune donnée d'entrée | Sûr |
| `backend/scripts/run_scheduled_sync.py`, `branding/generate_png.py` | Chemins fixes | Scripts lancés par l'opérateur | Non exposé à un tiers |
| `web/src`, `web/middleware.ts` | Aucun accès `fs`, aucun Storage | Recherche de `fs`, `path`, `createReadStream`, `storage.from` : rien de pertinent | Sans objet |
| `supabase/` | Migrations SQL uniquement | Pas de fonction Edge, pas de bucket Storage dans le dépôt | Sans objet |
| `mobile/` (Flutter) | Non scanné par Semgrep | Hors périmètre de cet audit | Non examiné |

## Vulnérabilités confirmées

0.

## Correctifs

Aucun.

## Garde-fou ajouté

- `.semgrep/path-traversal.yml` : règles taint Python (`request-input-to-filesystem-path`) et TypeScript (`request-input-to-filesystem-path`, `request-input-to-storage-object-key`).
- Fixtures `.semgrep/tests/path-traversal.py` et `.ts` avec cas `ruleid` et `ok`.
- Job CI `semgrep` dans `.github/workflows/ci.yml` : `p/secrets --error`, `semgrep --test` (Python, TypeScript), scan maison `--error` sur `backend/app`, `backend/scripts`, `web/src`, `web/middleware.ts`.
- Aucun `nosemgrep` ajouté.
- `.semgrep` n'est atteint ni par `ruff check app tests` ni par ESLint (`web/`).

## Tests réellement exécutés

- `semgrep --test` sur la fixture Python : 1/1. Sur la fixture TypeScript : 2/2.
- `semgrep scan --config=.semgrep/path-traversal.yml --error` sur les quatre cibles : 0 finding, 123 fichiers, code de sortie 0.
- `python -m pytest -q` dans `backend/` (Python 3.13 local, la CI utilise 3.11) : 115 passés.
- `ruff check app tests` : aucune erreur.
- `p/secrets` : non exécuté en local, `semgrep.dev` est bloqué par le proxy de l'environnement. Il tournera en CI.
- Tests web (vitest, eslint) non lancés : hors du périmètre modifié.

## Risques résiduels

- `file.filename` est stocké tel quel dans `source_url` et le journal. Si une future fonction l'utilise comme chemin, il faudra le nettoyer d'abord.
- `_maybe_unzip` lit un membre entier en mémoire. Une archive piégée (bombe de décompression) n'est pas un problème de traversée, mais reste un risque de mémoire à traiter à part.
- Le code Flutter n'est pas couvert.
- La règle ne prouve pas l'absence de faille. Elle signale les flux directs connus.
