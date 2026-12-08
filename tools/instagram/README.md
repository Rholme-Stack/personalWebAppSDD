# Galería de Instagram (`tools/instagram`)

Actualiza la sección "Fotos" con las 24 últimas publicaciones de Instagram de Rodrigo (feature [009](../../specs/009-carrusel-instagram/spec.md)). Se ejecuta **en local**, cuando él quiere. La web solo publica el resultado: fotos y textos. El porqué está en el [ADR 0007](../../docs/decisions/0007-galeria-instagram-generada-en-local.md).

> **El token de Instagram nunca entra en el proyecto.** Vive en `~/.personal-web-app/instagram.json` (en Windows, `C:\Users\<usuario>\.personal-web-app\`). No se copia, no se edita a mano y no se comparte. El script nunca lo imprime.

## Qué necesitas

- Node 24. Ejecuta TypeScript directamente; no hay dependencias.
- `src/app/firebase/firebase-config.ts`. No está en el repo; la plantilla es `firebase-config.example.ts`.
- Una cuenta profesional de Instagram, una app en Meta for Developers con el permiso `instagram_business_basic` y un token generado en ella.
- La contraseña del panel. El script la pide cada vez y no la guarda.

## Cómo se ejecuta

Desde la raíz del proyecto:

```bash
npm run instagram                  # actualizar la galería y renovar el token
npm run instagram -- --nuevo-token # lo mismo, con un token recién generado
```

La primera vez, usa `--nuevo-token`: el script te pide también el correo del panel, y lo recuerda para las siguientes veces.

Al terminar, escribe "Listo. Ahora: npm run build y publica la web." Hasta que publicas, los visitantes ven la galería anterior.

## Qué hace, en orden

1. **Token:** con `--nuevo-token` lo pide sin mostrarlo; si no, lo lee del archivo local.
2. **Sesión:** pide la contraseña del panel e inicia sesión en Firebase. Si es incorrecta, se para sin cambiar nada.
3. **Publicaciones:** pide las 24 últimas a Instagram. Si el token ha caducado (error 190), se para y explica cómo poner uno nuevo.
4. **Imágenes:** descarga una por publicación (la foto, la portada de un vídeo o la primera del álbum) a una carpeta de trabajo (`tools/instagram/.work/`, ignorada por git) y escribe `posts.json`.
5. **Renovación:** renueva el token, salvo que tenga menos de 24 horas, porque Instagram no lo permite.
6. **Galería:** sustituye `public/instagram/` (ignorada por git) por la carpeta nueva. Si falla, deja la anterior.
7. **Estado:** guarda el token, su caducidad y el correo en el archivo local.
8. **Panel:** guarda en Firestore (`instagram/status`) la fecha de actualización y la de caducidad del token.

Si algo falla antes del paso 6, no cambia nada. Si fallan la renovación (5) o las fechas del panel (8), la galería se actualiza igual y el script avisa.

## Si algo falla

| Mensaje                                                                | Qué hacer                                                                                                                  |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| No hay ningún token guardado                                           | `npm run instagram -- --nuevo-token`                                                                                       |
| Correo o contraseña incorrectos                                        | Repite con la contraseña del panel.                                                                                        |
| El token de Instagram ha caducado o no es válido                       | Genera uno nuevo en la consola de Meta y usa `--nuevo-token`.                                                              |
| La apiKey de Firebase no admite peticiones desde http://localhost:4200 | Añade `http://localhost:4200/*` a los sitios web permitidos de la apiKey (Google Cloud → APIs y servicios → Credenciales). |
| No se pudieron guardar las fechas del panel                            | Publica `firestore.rules` en la consola de Firebase.                                                                       |
| No se pudo sustituir la carpeta public/instagram                       | Cierra lo que la tenga abierta (el explorador de archivos o `npm start`) y repite.                                         |

## Tests

La lógica pura (`instagram.mts`) se prueba con `npm run test:tools`. La comprobación de tipos se hace con `npx tsc -p tools/instagram`. Las llamadas reales a Instagram y Firebase se verifican a mano.
