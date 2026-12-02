# 0006 - Geolocalización por IP con GeoJS desde el navegador

**Estado:** Aceptado
**Fecha:** 2026-12-02

## Contexto

La feature 008 registra el país y la ciudad de cada visita. El navegador no conoce esos datos: hay que deducirlos de la IP. El propietario quiere una solución **totalmente gratuita y sin tarjeta**, lo que descarta un servidor propio, porque las Cloud Functions de Firebase exigen el plan Blaze. La spec pide además que la IP no se guarde y que, si la ubicación no se puede obtener, la visita se registre como "desconocida".

## Decisión

Consultar **GeoJS** (`https://get.geojs.io/v1/ip/geo.json`) desde el navegador:

- **Condiciones:** gratuito, sin clave, por HTTPS y con CORS.
- **Qué se guarda:** solo `country_code` y `city`, validados.
- **Si falla:** con un límite de 3 s, cualquier fallo deja la ubicación como desconocida.
- **Aislamiento:** la llamada vive en un único servicio (`geo.service.ts`).

## Alternativas consideradas

- **Cloud Function propia, que lee la ubicación de las cabeceras de Google:**
  - Ventajas: sin terceros y más fiable frente a bloqueadores.
  - Se descarta porque necesita el plan Blaze, con tarjeta.
- **Google Analytics 4:**
  - Ventajas: trae país y ciudad hechos.
  - Se descarta porque leer los datos en un panel propio exige la Data API desde un backend, otra vez con Blaze. Además añade cookies de Analytics, en contra de la nota de privacidad de la spec.
- **ipapi.co, ipwho.is u otros servicios gratuitos:**
  - Ventajas: datos parecidos.
  - Se descartan porque sus planes gratuitos tienen límites más bajos o condiciones de uso más restrictivas, o porque no ofrecen HTTPS sin clave. GeoJS se anuncia gratis, sin clave y sin límites estrictos.
- **Solo el país (por ejemplo, la traza de Cloudflare):**
  - Se descarta porque la spec pide también la ciudad.

## Consecuencias

- **Positivas:**
  - Coste cero.
  - Sin claves que proteger.
  - Cambiar de proveedor afecta a un solo archivo.
- **Negativas / costes:**
  - Un tercero recibe la IP de cada visitante. No se guarda en nuestra base de datos, pero la nota de privacidad lo menciona.
  - Los bloqueadores de anuncios pueden impedir la consulta. Esas visitas se guardan como desconocidas.
  - La precisión de la ciudad es aproximada (VPN, datos móviles).
  - El servicio no tiene garantías: si cambia sus condiciones o cierra, habrá que escribir un ADR que reemplace a este.
