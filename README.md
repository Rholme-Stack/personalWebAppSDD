# Rodrigo Holme · Web personal

Desarrollador full stack. Esta es mi web personal, construida con **Spec-Driven Development**: primero se especifica, después se diseña y por último se programa.

**Web publicada:** [r9holme.web.app](https://r9holme.web.app/) · [LinkedIn](https://www.linkedin.com/in/rodrigo-holme) · [GitHub](https://github.com/Rholme-Stack)

[![Portada de la web: mi nombre junto a un busto 3D formado por partículas](docs/images/portada.png)](https://r9holme.web.app/)

## Qué demuestra este proyecto

| Área                   | En la práctica                                                                               |
| ---------------------- | -------------------------------------------------------------------------------------------- |
| Frontend               | Angular 22 con componentes standalone y signals, TypeScript 6, diseño adaptable desde 360 px |
| Gráficos 3D            | Busto de partículas en WebGL2, con shaders propios y sin librería 3D                         |
| Backend como servicio  | Firebase Authentication, Firestore con reglas de seguridad y Firebase Hosting                |
| Testing                | Más de 350 tests con Vitest                                                                  |
| Arquitectura           | Organización por funcionalidad y decisiones documentadas (ADR)                               |
| Seguridad y privacidad | Sin secretos en el repositorio y estadísticas sin guardar IP ni identificadores              |
| Accesibilidad          | Navegación por teclado, respeto a "reducir movimiento" y contraste WCAG AA                   |
| Automatización         | Scripts en Python (generar el busto 3D) y en Node.js (galería de Instagram)                  |

## Funcionalidades

- **Busto 3D de partículas**, generado a partir de mis propias fotos y un vídeo, que reacciona al ratón y al scroll.
- **Tres idiomas** (español, inglés y portugués de Brasil), con un servicio de traducción propio y tipado.
- **Galería de Instagram** que se actualiza con un script local: el token nunca llega al navegador ni al repositorio.
- **Panel privado de estadísticas** con login: visitas por país y ciudad, y clics en los enlaces.

## Cómo lo he construido: Spec-Driven Development

En SDD la especificación es la fuente de verdad y el código se deriva de ella. He desarrollado la aplicación funcionalidad a funcionalidad, siguiendo siempre los mismos pasos:

```mermaid
flowchart LR
  A["spec.md<br/>qué y por qué"] --> B["plan.md<br/>cómo"]
  B --> C["data-model.md<br/>datos"]
  C --> D["tasks.md<br/>tareas"]
  D --> E["Código y tests"]
```

1. **Especificación:** historias de usuario con criterios de aceptación (_dado, cuando, entonces_), sin hablar de tecnología.
2. **Plan:** arquitectura y archivos, revisados contra una "constitución" con las reglas del proyecto.
3. **Modelo de datos:** entidades, relaciones y validaciones.
4. **Tareas:** pasos pequeños, ordenados y verificables.
5. **Implementación:** tarea a tarea, con `npm test` y `npm run build` en verde antes de darla por terminada.

He usado **Claude Code** como asistente de IA dentro de este flujo. Las reglas con las que trabaja están en [AGENTS.md](AGENTS.md).

## Decisiones técnicas

Cada decisión relevante está documentada con su contexto, las alternativas que valoré y sus costes:

| ADR                                                                | Decisión                                             |
| ------------------------------------------------------------------ | ---------------------------------------------------- |
| [0001](docs/decisions/0001-usar-angular-standalone.md)             | Angular con componentes standalone                   |
| [0002](docs/decisions/0002-i18n-servicio-propio-con-signals.md)    | Traducciones con un servicio propio y signals        |
| [0003](docs/decisions/0003-constelacion-webgl2-sin-libreria.md)    | WebGL2 directo en lugar de Three.js                  |
| [0004](docs/decisions/0004-generar-busto-en-local-con-python.md)   | Generar el busto en local con Python, por privacidad |
| [0005](docs/decisions/0005-firebase-sdk-oficial-en-diferido.md)    | SDK de Firebase cargado en diferido                  |
| [0006](docs/decisions/0006-geolocalizacion-con-geojs.md)           | Geolocalización de visitas con GeoJS                 |
| [0007](docs/decisions/0007-galeria-instagram-generada-en-local.md) | Galería de Instagram generada en local               |

## Tecnologías

**En este proyecto:** Angular 22 · TypeScript 6 · RxJS · WebGL2 / GLSL · Firebase · Vitest · Prettier · Node.js · Python (MediaPipe, OpenCV, NumPy, pycolmap)

**Mi stack profesional:** C# · .NET · SQL Server · Angular · TypeScript · JavaScript · HTML · CSS · PrimeNG · Bootstrap · Azure · Azure DevOps · Docker · Firebase · Git · GitHub

## Ejecutarlo en local

```bash
npm install
cp src/app/firebase/firebase-config.example.ts src/app/firebase/firebase-config.ts
npm start
```

La web se abre en `http://localhost:4200/`. El login y las estadísticas necesitan la configuración de un proyecto de Firebase propio en `firebase-config.ts`.

| Comando              | Para qué                  |
| -------------------- | ------------------------- |
| `npm start`          | Servidor de desarrollo    |
| `npm run build`      | Build de producción       |
| `npm test`           | Tests de la aplicación    |
| `npm run test:tools` | Tests de las herramientas |

Más detalle sobre las herramientas: [busto 3D](tools/bust/README.md) y [galería de Instagram](tools/instagram/README.md).
