FROM node:22-alpine AS build

WORKDIR /workspace
COPY tpi-ui-kit ./tpi-ui-kit
COPY tpi-multirepo-productos ./tpi-multirepo-productos
WORKDIR /workspace/tpi-multirepo-productos
RUN npm ci
RUN ln -s /workspace/tpi-multirepo-productos/node_modules /workspace/node_modules
RUN npm run build -- --configuration production

FROM nginx:1.27-alpine AS runtime

COPY tpi-multirepo-productos/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /workspace/tpi-multirepo-productos/dist/tpi-multirepo-productos/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
