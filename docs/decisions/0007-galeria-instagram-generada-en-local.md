# 0007 - Galería de Instagram generada en local

**Estado:** Aceptado
**Fecha:** 2026-12-05

## Contexto

La feature 009 muestra en "Fotos" las 18 últimas publicaciones de Instagram del propietario. El panel privado muestra cuándo se actualizó la galería y cuántos días le quedan al token.

- **El token es un secreto de verdad.** Quien lo tenga puede leer la cuenta mediante la API. Dura 60 días y se renueva con cada uso del endpoint de renovación.
- **La constitución** prohíbe guardar secretos en el repositorio (Art. V). El propietario tampoco quiere que el token aparezca en el código compilado.
- **Sin coste ni tarjeta:** plan Spark de Firebase, sin Cloud Functions ([ADR 0005](./0005-firebase-sdk-oficial-en-diferido.md)).
- **Sin complicaciones ni herramientas de terceros:** es una petición expresa del propietario.
- **Sin dependencias nuevas** si se puede evitar (Art. IV).

Cualquier cosa que llegue al navegador la puede leer el visitante. Por eso el token no puede llegar nunca al navegador, ni siquiera cifrado.

## Decisión

Un script de Node sin dependencias (`tools/instagram/update.mts`) que el propietario ejecuta en su ordenador cuando quiere actualizar la galería. El script hace esto:

1. Lee el token de un archivo **fuera del repositorio** (`~/.personal-web-app/instagram.json`).
2. Pide la contraseña del panel, que no guarda, e inicia sesión en Firebase como propietario.
3. Descarga las 18 últimas publicaciones (foto y texto) a `public/instagram/`, una carpeta ignorada por git.
4. Renueva el token.
5. Guarda en Firestore (`instagram/status`) la fecha de actualización y la de caducidad del token. Solo el propietario puede leerlas.

Después, el propietario hace el build y publica la web como siempre. La web solo sirve archivos estáticos: el navegador del visitante nunca habla con Instagram.

## Alternativas consideradas

- **Token cifrado en la base de datos, y llamada a Instagram desde el navegador:**
  - Ventajas: la galería estaría siempre al día.
  - Se descarta porque no oculta nada. Para descifrar el token, la clave tendría que estar en el código compilado, y además el token viajaría en claro en cada petición a Instagram, visible en las herramientas del navegador.
- **Una función en un servidor que haga de intermediaria (Cloud Functions o Cloudflare Workers):**
  - Ventajas: segura y automática.
  - Se descarta porque Cloud Functions exige el plan Blaze con tarjeta, en contra del ADR 0005, y Workers añade una plataforma y una cuenta nuevas. Si algún día se quiere que la galería se actualice sola, este es el camino, con un ADR nuevo.
- **Un servicio externo de widgets de Instagram:**
  - Ventajas: lo más fácil.
  - Se descarta porque el propietario no quiere terceros: guardarían el token y verían la cuenta.
- **Los embeds oficiales de Instagram:**
  - Ventajas: no hace falta token.
  - Se descartan porque muestran comentarios y "me gusta", cargan cookies de Meta y no permiten hacer la cinta de la spec.
- **Una clave de administrador de Firebase (cuenta de servicio) para que el script escriba las fechas:**
  - Ventajas: no hay que escribir la contraseña.
  - Se descarta porque sería una clave con control total del proyecto guardada en el disco.
- **El SDK de Firebase dentro del script, en lugar de su API REST:**
  - Ventajas: el mismo código que en la web.
  - Se descarta porque el SDK está pensado para el navegador y para sesiones largas, y el script solo hace dos llamadas y usa la sesión una vez. El ADR 0005 eligió el SDK por la renovación de la sesión en el navegador, y aquí eso no existe.
- **Subir las fotos a GitHub:**
  - Ventajas: cualquier copia del repo tendría la galería.
  - Se descarta porque una foto borrada de Instagram seguiría para siempre en el historial público, y cada actualización haría crecer el repo.

## Consecuencias

- **Positivas:**
  - El token no sale del ordenador del propietario: no está en el repo, ni en el código compilado, ni en ningún servidor.
  - La web no depende de Instagram para funcionar y no carga nada de Meta: las fotos se sirven desde el propio dominio.
  - Sin coste y sin dependencias nuevas.
- **Negativas / costes:**
  - **No es automática:** hay que lanzar el script y publicar la web, al menos una vez cada 60 días, o el token caduca y hay que generar otro en la consola de Meta.
  - **Un clon nuevo del repo no tiene galería** (muestra "Próximamente") hasta que se ejecute el script.
  - **El script se verifica a mano** contra Instagram y Firebase reales, como `firebase-sdk.ts`. Su lógica pura sí tiene tests.
  - **Las reglas de Firestore se publican a mano** en la consola, como en la feature 008.
  - **Si Meta cambia su API**, hay que adaptar el script. Mientras tanto, la galería sigue como estaba.
