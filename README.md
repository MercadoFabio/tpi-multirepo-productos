# TPI Multirepo · Productos

Aplicación Angular normal e independiente del equipo Productos. Su producción se despliega como un contenedor separado.

## Desarrollo local

```bash
npm install
npm start
```

## Docker

La imagen compila la app con `base-href=/productos/` para que funcione detrás del Gateway:

```bash
docker build -t tpi-multirepo-productos .
```

En producción, la app consulta productos mediante el BFF compartido en
`http://localhost:8081/api/productos`.
