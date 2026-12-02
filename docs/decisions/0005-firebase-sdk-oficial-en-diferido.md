# 0005 - Firebase con el SDK oficial, cargado en diferido

**Estado:** Aceptado
**Fecha:** 2026-12-02

## Contexto

La feature 008 necesita tres cosas:

- un login para el propietario;
- guardar visitas y clics;
- leerlos en un panel privado.

Las restricciones son estas:

- **Sin coste ni tarjeta:** plan Spark de Firebase, sin servidor propio ni Cloud Functions.
- **La constitución** pide un ADR para cada dependencia nueva (Art. IV), no guardar los tokens de sesión en `localStorage` (Art. V) y tests para la lógica (Art. II).
- **La carga inicial** pesa hoy 272 kB sin comprimir, y el presupuesto avisa a los 500 kB.
- **Compatibilidad:** el proyecto usa Angular 22 y TypeScript 6.

## Decisión

Usar el **SDK oficial `firebase`** (modular), solo con tres módulos:

- `firebase/app`;
- `firebase/auth`, con `initializeAuth` y `browserSessionPersistence`;
- `firebase/firestore/lite`.

Un único archivo (`firebase-sdk.ts`) importa el SDK, y se carga con `import()` dinámico, así que va en un *chunk* aparte. El resto de la app accede a él a través de un servicio (`FirebaseGateway`), que en los tests se sustituye por uno falso.

## Alternativas consideradas

- **`@angular/fire`:**
  - Ventajas: integración idiomática con Angular (inyección, observables, zonas).
  - Se descarta porque su versión actual (21.0.0) exige `@angular/core ^21.2` y `typescript <6.0`, incompatibles con el proyecto. Además, añade una capa más que actualizar.
- **APIs REST de Firebase con `fetch`, sin SDK:**
  - Ventajas: ninguna dependencia.
  - Se descarta porque habría que gestionar a mano el token de sesión: renovarlo, caducarlo y guardarlo. Es fácil equivocarse en algo de seguridad, y el SDK ya lo hace bien.
- **Firestore completo en lugar de Firestore Lite:**
  - Ventajas: escuchas en tiempo real y caché offline.
  - Se descarta porque la spec deja fuera el tiempo real, y Lite pesa mucho menos.
- **Importar Firebase de forma normal, sin diferir:**
  - Ventajas: código algo más directo.
  - Se descarta porque Auth y Firestore entrarían en la carga inicial de todos los visitantes, que solo necesitan registrar una visita en segundo plano.

## Consecuencias

- **Positivas:**
  - Login y base de datos gestionados, gratis y sin servidor.
  - La sesión vive en `sessionStorage` (Art. V) y se pierde al cerrar la pestaña, como pide la spec.
  - La carga inicial no crece.
  - La lógica se prueba sin red.
- **Negativas / costes:**
  - Una dependencia grande que habrá que actualizar.
  - `firebase-sdk.ts` se verifica a mano contra el proyecto real, porque en jsdom no hay Firebase.
  - La seguridad depende de las reglas de Firestore (`firestore.rules`), que se publican a mano en la consola y deben mantenerse en sincronía con el repo.
  - La configuración web (`apiKey`, `projectId`…) va en el código. No es secreta, pero conviene restringir la `apiKey` a los dominios de la web.
