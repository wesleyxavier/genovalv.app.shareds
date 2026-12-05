# Auth0 simulator para o E2E (spec 019): deps e certificado self-signed na imagem (F4).
FROM node:24-alpine
RUN apk add --no-cache openssl
WORKDIR /app
RUN npm install --no-save --no-audit --no-fund @simulacrum/auth0-simulator@0.13.1
# O simulator procura ~/.simulacrum/certs/localhost{,-key}.pem
RUN mkdir -p /root/.simulacrum/certs \
 && openssl req -x509 -nodes -newkey rsa:2048 -days 30 \
      -keyout /root/.simulacrum/certs/localhost-key.pem \
      -out /root/.simulacrum/certs/localhost.pem \
      -subj "/CN=localhost" \
      -addext "subjectAltName=DNS:localhost,DNS:auth0-simulator,IP:127.0.0.1"
COPY server.mjs verification.mjs ./
COPY rules ./rules
CMD ["node", "server.mjs"]
