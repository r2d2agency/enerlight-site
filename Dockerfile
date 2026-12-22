FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi
FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npx prisma generate && npm run build
FROM node:22-bookworm-slim AS runtime
# OpenSSL é necessário para o Prisma detectar a versão da libssl.
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# Cliente do Prisma usado pelo app em runtime.
COPY --from=build --chown=node:node /app/prisma ./prisma
COPY --from=build --chown=node:node /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=build --chown=node:node /app/node_modules/@prisma ./node_modules/@prisma
# CLI do Prisma isolado (com suas dependências) só para aplicar migrações no boot.
COPY --from=build --chown=node:node /app/node_modules/prisma ./prisma-cli/node_modules/prisma
COPY --from=build --chown=node:node /app/node_modules/@prisma/engines ./prisma-cli/node_modules/@prisma/engines
COPY --from=build --chown=node:node /app/node_modules/@prisma/config ./prisma-cli/node_modules/@prisma/config
COPY --from=build --chown=node:node /app/node_modules/@prisma/engines-version ./prisma-cli/node_modules/@prisma/engines-version
COPY --from=build --chown=node:node /app/node_modules/@prisma/debug ./prisma-cli/node_modules/@prisma/debug
COPY --from=build --chown=node:node /app/node_modules/@prisma/fetch-engine ./prisma-cli/node_modules/@prisma/fetch-engine
COPY --from=build --chown=node:node /app/node_modules/@prisma/get-platform ./prisma-cli/node_modules/@prisma/get-platform
COPY --from=build --chown=node:node /app/node_modules/c12 ./prisma-cli/node_modules/c12
COPY --from=build --chown=node:node /app/node_modules/deepmerge-ts ./prisma-cli/node_modules/deepmerge-ts
COPY --from=build --chown=node:node /app/node_modules/effect ./prisma-cli/node_modules/effect
COPY --from=build --chown=node:node /app/node_modules/empathic ./prisma-cli/node_modules/empathic
COPY --from=build --chown=node:node /app/node_modules/chokidar ./prisma-cli/node_modules/chokidar
COPY --from=build --chown=node:node /app/node_modules/confbox ./prisma-cli/node_modules/confbox
COPY --from=build --chown=node:node /app/node_modules/defu ./prisma-cli/node_modules/defu
COPY --from=build --chown=node:node /app/node_modules/dotenv ./prisma-cli/node_modules/dotenv
COPY --from=build --chown=node:node /app/node_modules/exsolve ./prisma-cli/node_modules/exsolve
COPY --from=build --chown=node:node /app/node_modules/giget ./prisma-cli/node_modules/giget
COPY --from=build --chown=node:node /app/node_modules/jiti ./prisma-cli/node_modules/jiti
COPY --from=build --chown=node:node /app/node_modules/ohash ./prisma-cli/node_modules/ohash
COPY --from=build --chown=node:node /app/node_modules/pathe ./prisma-cli/node_modules/pathe
COPY --from=build --chown=node:node /app/node_modules/perfect-debounce ./prisma-cli/node_modules/perfect-debounce
COPY --from=build --chown=node:node /app/node_modules/pkg-types ./prisma-cli/node_modules/pkg-types
COPY --from=build --chown=node:node /app/node_modules/rc9 ./prisma-cli/node_modules/rc9
COPY --from=build --chown=node:node /app/node_modules/@standard-schema/spec ./prisma-cli/node_modules/@standard-schema/spec
COPY --from=build --chown=node:node /app/node_modules/fast-check ./prisma-cli/node_modules/fast-check
COPY --from=build --chown=node:node /app/node_modules/readdirp ./prisma-cli/node_modules/readdirp
COPY --from=build --chown=node:node /app/node_modules/citty ./prisma-cli/node_modules/citty
COPY --from=build --chown=node:node /app/node_modules/consola ./prisma-cli/node_modules/consola
COPY --from=build --chown=node:node /app/node_modules/node-fetch-native ./prisma-cli/node_modules/node-fetch-native
COPY --from=build --chown=node:node /app/node_modules/nypm ./prisma-cli/node_modules/nypm
COPY --from=build --chown=node:node /app/node_modules/destr ./prisma-cli/node_modules/destr
COPY --from=build --chown=node:node /app/node_modules/pure-rand ./prisma-cli/node_modules/pure-rand
COPY --from=build --chown=node:node /app/node_modules/tinyexec ./prisma-cli/node_modules/tinyexec
USER node
EXPOSE 3000
# Sincroniza o schema com o banco e sobe o servidor. O db push não depende do
# histórico de migrações e não apaga dados existentes (aborta se houver perda).
CMD ["sh", "-c", "node prisma-cli/node_modules/prisma/build/index.js db push --skip-generate && node server.js"]
