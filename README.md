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

## Arte provisional

El logo y las fotos reales todavía no están en el repositorio. Mientras llegan:

- `public/images/sectors/donde-adri-mark.svg` y `public/icons/*` son una marca provisional (plato y taza) que se sustituirá por el logo real.
- `public/images/donde-adri/*.svg` y `public/images/sectors/donde-adri.svg` son ilustraciones de categoría provisionales. Las fotos `.jpg` reales se irán añadiendo por categoría o por artículo.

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
