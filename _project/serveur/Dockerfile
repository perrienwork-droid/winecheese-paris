# Image du site public. Active en production : voir README.md dans ce dossier.
# Contexte de construction : la racine du depot.
FROM nginx:1.31-alpine

COPY _project/serveur/nginx.conf /etc/nginx/conf.d/default.conf

# Liste blanche : seul ce qui est nomme ici est public. _project/, .claude/ et
# .github/ n'entrent pas dans l'image. Un nouveau type de fichier public a la
# racine, ou un nouveau dossier, doit etre ajoute ici.
RUN rm -rf /usr/share/nginx/html/*
COPY *.html *.css *.js *.png *.ico *.svg robots.txt sitemap.xml /usr/share/nginx/html/
COPY images/ /usr/share/nginx/html/images/

RUN nginx -t
