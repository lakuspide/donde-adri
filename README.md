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

76 artículos en 12 categorías: batidos, cervezas, cafés y agua, refrescos, sándwiches, patacones, comida rápida, parrillada, arepas, platos típicos, desayunos y aperitivos.

Los precios salen de la carta facilitada por el restaurante. Hamburguesa, perro caliente, desgranado y 1/4 Voll-Damm quedan como «Disponible bajo consulta» hasta confirmar su precio: esos artículos no se pueden añadir al carrito.

El carrito sirve para preparar la lista: al confirmar, la web muestra el resumen y un botón de llamada. El pedido se cierra por teléfono, no se envía nada desde el navegador.

## Marca

La identidad sale del rótulo del local: fondo negro, letras script blancas, «BAR-RESTAURANTE» y la bandera de Colombia como único acento.

- **Paleta:** negro `#0a0a0a`, blanco `#ffffff`, amarillo `#fcd116`, azul `#003893`, rojo `#ce1126`.
- **Letra del rótulo:** [Kaushan Script](https://fonts.google.com/specimen/Kaushan+Script) (SIL Open Font License), vectorizada en los SVG para que no dependa de fuentes externas.
- **Piezas:** `public/images/sectors/donde-adri.svg` (emblema de la portada), `public/images/donde-adri/wordmark.svg` (logotipo), `public/icons/*` y `public/favicon.ico` (monograma DA con la bandera), `public/images/donde-adri/og-card.png` (vista previa al compartir).

## Fotografías

Las cuatro primeras fotos reales salen de la ficha de Google del restaurante y están en `public/images/donde-adri/fotos/`: fachada, bandeja paisa, dorada frita e interior. La fachada se usa en «Sobre nosotros», el interior como fondo de la portada y la bandeja en la tarjeta de especialidad.

El resto de categorías siguen con ilustraciones provisionales en `public/images/donde-adri/*.svg`. Para cambiar una categoría por fotos reales basta añadir los `.jpg` a `fotos/` y apuntar `image` (categoría) o `image` de cada artículo en `src/site/presets.ts`.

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
