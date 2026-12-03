# T-061: build multi-etapa (node → nginx). TLS autofirmado si no hay certificado montado.
FROM node:20-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
RUN apk add --no-cache openssl
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY certificado-autofirmado.sh /docker-entrypoint.d/40-certificado-autofirmado.sh
RUN chmod +x /docker-entrypoint.d/40-certificado-autofirmado.sh
COPY --from=build /app/dist /usr/share/nginx/html
ENV HTTPS_PORT=443 SERVER_NAME=localhost
EXPOSE 80 443
