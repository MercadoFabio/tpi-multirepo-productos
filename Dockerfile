FROM node:22-alpine AS build

WORKDIR /workspace
COPY tpi-ui-kit ./tpi-ui-kit
COPY tpi-multirepo-productos-main ./tpi-multirepo-productos-main
WORKDIR /workspace/tpi-multirepo-productos-main
RUN npm ci
RUN npm run build -- --configuration production

FROM node:22-alpine AS runtime

WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
COPY --from=build /workspace/tpi-multirepo-productos-main/node_modules ./node_modules
COPY --from=build /workspace/tpi-multirepo-productos-main/dist/tpi-multirepo-productos/browser ./browser
COPY --from=build /workspace/tpi-multirepo-productos-main/dist/tpi-multirepo-productos/server ./server
EXPOSE 4000
CMD ["node", "server/server.mjs"]
