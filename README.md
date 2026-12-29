# Lista de la Compra

Aplicación web sencilla y rápida para preparar la compra del súper. Funciona sin frameworks, sin build y sin backend: todo se guarda en el propio navegador y, gracias a la PWA, se puede instalar en el móvil y usar sin conexión.

**Demo:** <https://antgom.github.io/lista-compra/>

## Características

- **Añadir rápido** con cantidades y unidades:
  - `2 kg tomates` → Tomates, 2 kg
  - `1,5 l leche` → Leche, 1,5 l
  - `leche x2` → Leche, 2 ud
  - `tomates 2 kg` → Tomates, 2 kg
  - `huevos` → Huevos, 1 ud
- **Varios artículos a la vez**: sepáralos con comas (`2 kg tomates, leche x2, huevos`) y se añadirán todos de una vez.
- **Catálogo por categorías**: pulsa «Elegir», abre una categoría (por ejemplo Frutas y verduras) y selecciona varios productos para añadirlos de golpe, con buscador y opción de deshacer.
- **Agrupación por categorías** (frutas y verduras, carnes, lácteos, panadería, despensa, congelados, bebidas, limpieza, hogar y otros) con detección automática por palabras clave.
- **Progreso de compra**: contador, barra de progreso y artículos comprados tachados en una sección «Comprados» al final de la lista. Al desmarcarlos vuelven a su categoría.
- **Edición fácil**: toca el nombre o la cantidad de un artículo para cambiar nombre, cantidad, unidad y categoría.
- **Fusión de duplicados**: si añades un artículo pendiente con el mismo nombre y unidad, se suma la cantidad en lugar de duplicarlo.
- **Favoritos**: marca artículos con el icono de estrella para añadirlos con un clic desde la tarjeta de favoritos.
- **Historial de compras**: al pulsar «Finalizar compra» los artículos comprados se guardan en el historial; desde ahí puedes repetir la compra o eliminar entradas.
- **Deshacer** al eliminar, vaciar, fusionar, añadir varios o desde el catálogo, repetir o finalizar compra.
- **Tema claro/oscuro** con preferencia guardada.
- **PWA instalable y offline**: manifest, service worker, iconos y caché de la app.

## Uso

1. Abre la [demo](https://antgom.github.io/lista-compra/) o ejecútala en local (ver abajo).
2. Escribe un artículo (o varios separados por comas) en el campo de texto y pulsa **Añadir** (o Enter). También puedes pulsar **Elegir** para seleccionar productos del catálogo por categorías.
3. Marca el checkbox cuando lo metas en el carrito: el artículo pasa a la sección **Comprados** al final de la lista.
4. Pulsa **Finalizar compra** para guardar los artículos comprados en el historial y quitarlos de la lista (los pendientes se quedan).
5. Para repetir una compra anterior, usa **Repetir** en el historial.

### Instalar como app (PWA)

- **Android / Chrome / Edge**: menú del navegador → «Instalar app» o «Añadir a pantalla de inicio».
- **iOS / Safari**: botón Compartir → «Añadir a pantalla de inicio».
- Una vez instalada, funciona sin conexión. En local, el service worker solo se registra en `https://` o `http://localhost`.

## Ejecutar en local

No necesita instalación de dependencias. Desde la carpeta del proyecto:

```bash
python3 -m http.server 5501 --bind 127.0.0.1
```

Y abre <http://127.0.0.1:5501>. También puedes usar la extensión **Live Server** de VS Code (el puerto 5501 ya está configurado en `.vscode/settings.json`) o cualquier servidor estático.

> Abrir `index.html` directamente con `file://` no funciona porque los módulos ES y el service worker requieren `http://` o `https://`.

## Estructura

```text
.
├── index.html          # Estructura de la interfaz
├── style.css           # Estilos responsive, temas claro/oscuro
├── manifest.json       # Manifiesto PWA (nombre, iconos, colores)
├── sw.js               # Service worker: caché offline
├── icons/              # Iconos PWA, apple-touch y favicon
├── js/
│   ├── categories.js   # Categorías, unidades y detección por palabras clave
│   ├── catalog.js      # Catálogo curado de productos por categoría
│   ├── state.js        # Modelo de datos, localStorage, favoritos e historial
│   └── script.js       # Renderizado y eventos de la interfaz
├── .vscode/settings.json
└── README.md
```

Los iconos de la interfaz son SVG de [Lucide](https://lucide.dev/) (licencia ISC), incluidos como sprite inline en `index.html` para funcionar offline sin dependencias.

## Datos y almacenamiento

Todo se guarda en `localStorage` del navegador; no hay cuentas ni servidor:

- `shopping-list-v1`: lista actual.
- `shopping-favorites-v1`: artículos favoritos.
- `shopping-history-v1`: últimas 30 compras finalizadas.
- `theme`: tema claro/oscuro.

La primera vez que se abre, si existe la clave antigua `todos` (versión anterior de la app), sus tareas se migran automáticamente a la lista de la compra.

Los datos son locales a cada navegador/dispositivo. Si borras los datos del sitio o desinstalas la PWA borrando su almacenamiento, se perderán.

## Actualizar la PWA

El service worker cachea el shell de la app (`CACHE_NAME` en `sw.js`). Para publicar cambios de forma limpia, incrementa la versión de la caché en `sw.js` (por ejemplo `lista-compra-v6` → `lista-compra-v7`). Aun así, la navegación usa estrategia *network-first* y los recursos se revalidan en segundo plano.

## Ideas futuras

- Exportar/importar la lista en JSON.
- Precios y total estimado de la compra.
- Sincronización o compartir lista entre dispositivos (requeriría backend).
