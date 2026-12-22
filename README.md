# Theme SDK

Efectos visuales temáticos (primera temática: **Navidad**) para cualquier web, vía un `<script>`. Sin dependencias de runtime, agnóstico de framework.

## Probar el producto

```bash
npm run dev          # sirve el repo en http://localhost:5173
# abrir http://localhost:5173/examples/
```

## Integración (cualquier app)

```html
<script src="https://cdn.tudominio.com/theme-sdk/v1/sdk.min.js"
        data-config="https://cdn.tudominio.com/theme-sdk/config.json" defer></script>
```

Atributos: `data-config` (URL de config central), `data-theme`, `data-autostart="false"` (inicio manual).
Inicio manual: `ThemeSDK.init({ configUrl, ...overrides })`.

## Configuración centralizada

`config/config.json` se publica junto al SDK. El SDK lo descarga al iniciar y lo revalida cada `refreshMinutes` (ETag, `cache: no-cache`). Cambiás el JSON y todas las apps lo toman sin redeploy.

Prioridad: defaults < defaults del tema < config remota < overrides locales (`init`/`setConfig`).
`killSwitch: true` en la config remota apaga todo, ignorando overrides locales.

Opciones por efecto: `enabled`, `intensity`, `speed`, `size`, `position`, `frequency` (segundos). Globales: `enabled`, `theme`, `startDate`/`endDate` (`YYYY-MM-DD`, hora local, fin inclusivo), `ignoreDates`, `respectReducedMotion`, `messages`, `zIndex`.

## API runtime

`init(opts)` · `destroy()` · `enable()` · `disable()` · `toggleEffect(name, on?)` · `setEffect(name, opts)` · `setConfig(partial)` · `getConfig()` · `isActive()` · `refresh()` · `registerTheme(name, theme)` · `version`

## Efectos navideños

`snow` (canvas), `lights` (guirnalda), `snowmen`, `tree` (árbol con bolas y estrella), `sleigh` (Santa y los renos cruzan la pantalla cada `frequency` segundos; se omite con reduced-motion), `gifts`, `messages` (rotativos, con botón de cerrar).

## Interruptor para el usuario final

Un switch animado (🎄) permite a cada persona apagar los efectos: se desvanecen y se libera todo (DOM, loop, listeners). La elección se guarda en `localStorage` (`theme-sdk:user-pref`: `on`/`off`) y se respeta en próximas visitas. El switch solo aparece mientras la temática está en temporada.

- `defaultEnabled` (default `false`): estado inicial para quien aún no eligió. **Por defecto los efectos arrancan APAGADOS** y cada usuario los enciende con el switch (opt-in). Con `true` arrancan encendidos y el usuario puede apagarlos. La elección del usuario siempre manda sobre este valor.
- `userToggle` (default `true`): `false` lo oculta en esa app. Ojo: con `defaultEnabled: false` y sin switch nadie podría encender los efectos.
- `togglePosition`: `top-right` (default) · `top-left` · `bottom-right` · `bottom-left`.
- Accesible: `role="switch"`, `aria-checked`, `aria-label`, foco visible y operable con teclado.

## Garantías técnicas

- Overlay en Shadow DOM con `pointer-events:none`: sin choques de CSS ni clics bloqueados (solo el botón × de mensajes captura clics).
- Un único `requestAnimationFrame` compartido; se pausa con la pestaña oculta; mitad de partículas en móvil; DPR limitado a 2.
- `prefers-reduced-motion`: se omite la nieve y el resto se muestra estático.
- `destroy()` / apagado quita DOM, listeners, timers e intervalos.
- Mensajes con `textContent`: la config remota no puede inyectar HTML.

## Publicación y versionado

`npm install && npm run build` genera `dist/v1.0.0/`, `dist/v1/` (alias mayor), `dist/latest/` y `dist/config.json`. Subir `dist/` a cualquier hosting estático/CDN.
- `/v1/` recibe parches y minors compatibles; `/v1.0.0/` es inmutable (usar con SRI en apps críticas).
- Cabeceras sugeridas: `/vX.Y.Z/*` `immutable, max-age=1y`; `/vX/*` y `/latest/*` `max-age=300`; `config.json` `no-cache`.

## Nueva temática (Halloween, Año Nuevo…)

Copiar `src/themes/christmas/`, definir `defaults` + `effects` (`create(ctx, opts) -> { update, destroy }`) y registrarla en `src/index.js` con `registerTheme`.

## Estructura

```
src/core      sdk, config, fechas, loop rAF, overlay (shadow DOM)
src/themes    christmas/{snow,lights,snowmen,gifts,messages}
config/       config.json central
examples/     demo con panel de control
tests/        node --test (fechas, merge)
scripts/      build (esbuild)
```
