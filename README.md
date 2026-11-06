# Donde Adri

Bar restaurante de cocina colombiana en Terrassa. Arepas, bandeja paisa, parrilladas y batidos naturales, con sabor de hogar.

PWA creada desde [`lakuspide/pwa-template`](https://github.com/lakuspide/pwa-template) (commit `737a1bc`, preset aplicado: `menu`, demo desactivado).

## Datos del local

- **Dirección:** Carrer de Manresa, 1, local 1 · 08226 Terrassa (Barcelona)
- **Teléfono:** +34 625 31 37 79
- **Horario:** martes a jueves 10:30–00:00 · viernes y sábado 10:30–00:30 · domingo 10:30–00:00 · lunes cerrado
- **Instagram:** [@dondeadri1](https://www.instagram.com/dondeadri1/)
- **TikTok:** [@dondeadri1](https://www.tiktok.com/@dondeadri1)

## Carta

79 artículos en 6 categorías: batidos y zumos, cervezas, café y refrescos, comida rápida, platos típicos, y desayunos y aperitivos.

Los precios salen de la carta facilitada por el restaurante. Hamburguesa, perro caliente, desgranado y 1/4 Voll-Damm quedan como «Disponible bajo consulta» hasta confirmar su precio: esos artículos no se pueden añadir al carrito.

El carrito sirve para preparar la lista: al confirmar, la web muestra el resumen y un botón de llamada. El pedido se cierra por teléfono, no se envía nada desde el navegador.

## Marca

La identidad sale del rótulo del local: letras script, «BAR-RESTAURANTE» y la bandera de Colombia. La portada usa el logotipo sobre la fotografía real del local, sin fondo negro ni textos añadidos.

- **Paleta:** una sola apariencia cálida y clara; el amarillo, azul y rojo de la bandera quedan como acentos.
- **Letra del rótulo y las tarjetas:** [Kaushan Script](https://fonts.google.com/specimen/Kaushan+Script) (SIL Open Font License), servida localmente en WOFF2 para no depender de fuentes externas.
- **Logo actual:** el archivo original está en `fotos-originales/logo.webp`; `npm run fotos` recorta sus márgenes transparentes y genera variantes 240, 480 y 720 px para cabecera y portada.
- **Cabecera:** el catálogo no tiene cabecera. El logotipo es la portada y, al entrar, las categorías ocupan toda la pantalla. Abajo quedan tres controles fijos: «Volver», «Menú del día» y «Más» (local, sobre nosotros y legal). No hay menú lateral ni selector de tema.
- **Navegación:** el carrusel de categorías abre centrado en Platos típicos, con Aperitivos y Comida rápida a la izquierda y Batidos y Refrescos a la derecha. Solo el carrusel se mueve en horizontal; dentro de una categoría los platos se leen con scroll vertical.
- **Piezas:** `public/images/sectors/donde-adri.svg` (emblema del sector), `public/images/donde-adri/wordmark.svg` (logotipo tipográfico), `public/icons/icon-donde-adri-*` y `public/favicon-donde-adri.ico` (logotipo oficial para la PWA), `public/images/donde-adri/og-card.jpg` (vista previa al compartir). Los iconos se regeneran con `npm run icons`.

## Fotografías

Las fotos reales están en `fotos-originales/` (fuera de `public/`, así no se despliegan) y se publican ya optimizadas en `public/images/donde-adri/fotos/`:

- **Local:** fachada (Google) y la foto actual del interior, optimizada en WebP hasta 1920 px y usada como fondo fijo en toda la app.
- **Platos:** bandeja paisa, dorada frita, lengua en salsa, sobrebarriga, parrillada/picada, hamburguesa, sándwiches Qbano's, super patacón, alitas, empanadas, cazuela de mariscos y sancocho.
- **Arepas y chuletas:** fotos del local en la tarjeta de la categoría Arepas, en sus variantes y en los tres platos de chuletas.
- **Bebidas:** bebida de frutos rojos, usada en la galería de «Sobre nosotros».
- **Batidos y zumos:** fotos definitivas de cada fruta subidas al repositorio, más una composición con todas las frutas para la categoría.
- **Cervezas:** fotos del local para San Miguel, Estrella Damm, Free Damm, Voll-Damm, Corona, Miller, Heineken, Budweiser, Desperados y Club Colombia; las variantes de 1/4 comparten la foto de su marca.
- **Menú del día:** cartel del repositorio, abierto a pantalla completa desde el botón «Menú del día» de la barra inferior.
- **Café y refrescos:** botellas y vasos de agua mineral, Vichy Catalan, Coca-Cola, Coca-Cola Zero, Fanta Limón, Aquarius Limón, Aquarius Naranja, Sprite, Nestea, Schweppes tónica y tónica pink, Postobón Manzana, Postobón Uva, Postobón Colombiana, Pony Malta, Cacaolat y café. Fanta Naranja conserva su imagen ilustrativa y Jugos Hit no tiene foto propia. La foto de Fanta Maracuyá queda archivada sin uso.

Las atribuciones y licencias de las fotos de frutas y refrescos están en `fotos-originales/ATRIBUCIONES.md`.

Las fotos se publican en WebP a 480, 640 y 960 px; el fondo del local llega a 1920 px y el logo tiene variantes de 240, 480 y 720 px. Las plantillas usan `photoSrcset()` para que el móvil descargue la versión pequeña y solo las imágenes visibles se carguen (`loading="lazy"`). La cuadrícula precarga las primeras fotos en 480 px y hace un fundido al terminar de decodificar, para evitar parpadeos al cambiar de categoría.

En la barra inferior, «Menú del día» abre el cartel de la propuesta diaria y «Más» reúne la dirección y el horario del local, «Sobre nosotros» y el aviso legal.

Para rehacer las versiones optimizadas después de añadir o cambiar un original:

```bash
npm run fotos
```

El script recorta las fotos que traen texto de anuncio y escribe los `.webp` en `public/images/donde-adri/fotos/`. Para usar una foto nueva en una categoría o en un plato, apunta su `image` en `src/site/presets.ts` al archivo `-960.webp` correspondiente.

## Desarrollo

```bash
npm install
npm run dev    # http://localhost:4200
npm test
npm run build
```

## Despliegue

El build estático queda en `dist/app/browser`, publicado en Cloudflare Pages.

Dominio: **dondeadri.lakuspide.cloud**
