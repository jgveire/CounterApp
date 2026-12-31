FROM nginxinc/nginx-unprivileged:stable-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
# *.js leaves out serve.mjs and the tests, which the app does not need.
COPY index.html style.css manifest.webmanifest *.js /usr/share/nginx/html/
COPY icons/ /usr/share/nginx/html/icons/

EXPOSE 8080
