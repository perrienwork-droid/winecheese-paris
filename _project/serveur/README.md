# Configuration serveur, préparée, pas encore active

Préparée le 29 décembre 2026. Rien ici n'agit tant que le type de construction n'est pas
changé dans Dokploy. Ce changement attend le feu vert de Thomas.

## Ce que ça règle

Le service est en type « Static » : Dokploy copie tout le dépôt dans une image nginx standard.
D'où trois défauts constatés en ligne le 29 décembre 2026 :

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

## Activer (feu vert de Thomas requis)

1. Fusionner la branche dans `main`. Le site se redéploie comme avant, toujours en « Static ».
2. Dans Dokploy, service Frontend, Build Type : noter la valeur actuelle, puis choisir
   « Dockerfile », Docker File `_project/serveur/Dockerfile`, Docker Context Path `.`.
   Le port reste 80. Les libellés exacts sont à confirmer à l'écran.
3. Redéployer, puis contrôler :

```bash
for u in / /contact /contact.html /sitemap.xml /images/hero.jpg /_project/RUNBOOK-CRENEAUX.md /.claude/launch.json; do curl -s -o /dev/null -H 'Accept-Encoding: gzip' -w "%{http_code} %{size_download} $u\n" "https://winecheese.paris$u"; done
```

Attendu : 200 partout, sauf 404 pour les deux dernières. Envoyer ensuite un message de test
par le formulaire de contact (la route de l'API passe par Traefik, pas par ce fichier).

## Revenir en arrière

Remettre le Build Type sur « Static » et redéployer.

## À savoir

- Le Dockerfile est une liste blanche. Un nouveau dossier public, ou un nouveau type de
  fichier à la racine, doit y être ajouté, sinon il répondra 404.
- La rotation quotidienne des créneaux n'est pas touchée : elle ne modifie que la page couple.
- Le dépôt GitHub et l'historique ne sont pas concernés, seul le site l'est.
