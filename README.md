# TPI Multirepo · Productos

Aplicación Angular normal e independiente del equipo Productos. Su producción se despliega como un contenedor separado.

## Desarrollo local

```bash
npm install
npm start
```

## Docker

La imagen ejecuta la app SSR con base `/productos/` y escucha en el puerto 4000 para que funcione detrás del Gateway:

```bash
docker build -t tpi-multirepo-productos .
```

En producción, la app consulta productos mediante la ruta relativa `/api/v1/productos` del BFF compartido.
