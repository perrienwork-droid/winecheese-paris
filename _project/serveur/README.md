# Configuration serveur, active

Active en production depuis le 30 décembre 2026, sur feu vert de Thomas. Tout changement
poussé sur `main` dans ce dossier s'applique au déploiement suivant.

## Ce que ça règle

Le service était en type « Static » : Dokploy copiait tout le dépôt dans une image nginx
standard. D'où trois défauts constatés en ligne le 29 décembre 2026 :

| Constat | Après |
|---|---|
| `/contact` répond 404 | `/contact` sert `contact.html`, idem pour chaque page |
| Pas de compression, page couple à 267 Ko | gzip, environ 26 Ko transférés |
| `_project/`, `.claude/` et `.github/` sont publics | absents de l'image, et 404 dans nginx |

Les adresses en `.html` restent valides et canoniques : aucun lien existant ne change.

## Tester en local

Depuis la racine du dépôt :

```bash
docker build -t wcp-test -f _project/serveur/Dockerfile . && docker run --rm -p 127.0.0.1:8961:80 wcp-test
```

## Réglages Dokploy

Projet WineCheese, service Frontend, onglet General, Build Type « Dockerfile » :

| Champ | Valeur |
|---|---|
| Docker File | `_project/serveur/Dockerfile` |
| Docker Context Path | `.` (obligatoire, sinon le contexte serait ce dossier) |
| Docker Build Stage | vide |

Contrôle après un déploiement :

```bash
for u in / /contact /contact.html /sitemap.xml /images/hero.jpg /_project/RUNBOOK-CRENEAUX.md /.claude/launch.json; do curl -s -o /dev/null -H 'Accept-Encoding: gzip' -w "%{http_code} %{size_download} $u\n" "https://winecheese.paris$u"; done
```

Attendu : 200 partout, sauf 404 pour les deux dernières. La route `/api/contact` du
formulaire passe par Traefik, pas par ce fichier.

## Revenir en arrière

Remettre le Build Type sur « Static » (case SPA décochée, Build Path `/`), enregistrer, puis
Deploy. Les dossiers internes redeviennent alors publics.

## À savoir

- Le Dockerfile est une liste blanche. Un nouveau dossier public, ou un nouveau type de
  fichier à la racine, doit y être ajouté, sinon il répondra 404.
- La rotation quotidienne des créneaux n'est pas touchée : elle ne modifie que la page couple.
- Le dépôt GitHub et l'historique ne sont pas concernés, seul le site l'est.
