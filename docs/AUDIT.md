# Auditoría / Audit — 2026.12.24.64

Historial de auditorías por versión; la entrada más reciente está al final. / Per-version audit history; latest entry at the end.

## Auditoría inicial / Initial audit — 2026.11.26.20

## Alcance / Scope

Revisión del árbol de la rama main: editor, CSS, traducciones, adaptador de WhatsApp, conversor de terceros, servidor y lectores públicos, Dockerfiles, Blueprint de Render, workflows y pruebas. No es una auditoría de seguridad independiente ni una prueba en todas las plataformas.

| Hallazgo / Finding | Cambio / Change |
|---|---|
| README inicial solo describía español y acumulaba información histórica / outdated docs | README ES/EN, guía visual y compatibilidad explícita |
| Mensajes de recorte, conversión y restricciones sin traducción / missing strings | Diccionario y patrones ampliados; pruebas de mensajes compuestos |
| Nombres de archivo podían confundirse con texto traducible / filename translation | Preservar nombres y detalles externos |
| Archivos locales sin límite previo de tamaño / local files lacked an early size guard | Límite de entrada 80 MiB |
| Dockerfile secundario sin módulos nuevos / stale Dockerfile | Alineado con el Dockerfile canónico, contexto raíz |
| Donación por dirección EVM ambigua / ambiguous EVM donation | Tokens USDC y BBTC, Ethereum mainnet, contratos y advertencias; no transacción automática |

## Riesgos residuales / Remaining risks

- El servidor público no autentica clientes: Origin y CORS no impiden peticiones directas. Se necesitan controles de salida, aislamiento, cuotas y monitoreo para un servicio público a gran escala. La lectura pública valida DNS/IP y TLS, pero el proceso externo yt-dlp tiene su propia lógica de red.
- Las dependencias de contenedor se actualizan al construir; no hay garantía de compilaciones reproducibles ni auditoría exhaustiva de CVE. Fijar versiones después de comprobar compatibilidad y revisar actualizaciones periódicamente.
- El conversor local puede usar memoria significativa en clips largos; un límite de archivo no equivale a un límite de memoria decodificada. La conversión de 60 s no garantiza calidad en 1 MB.
- La detección de HTML no ejecuta scripts remotos, pero no puede importar todos los sitios. Los recursos restringidos requieren archivos autorizados.
- WhatsApp Web usa módulos internos sujetos a cambios. El envío a terceros, el reenvío y los stickers de 60 s necesitan validación real; la prueba previa fue en el propio chat. No almacenar sesiones ni credenciales en el servidor.
- Chromium CI no sustituye pruebas físicas de Android/iOS. Los mensajes nativos del navegador o de servicios externos pueden seguir apareciendo en su idioma original.
- PolyForm Noncommercial limita los usos del código de Shirtep. Las donaciones voluntarias no constituyen autorización de explotación comercial; consultar al titular de los derechos antes de aceptar financiación que pueda ser comercial.

## Baseline

La versión .19 superó [CI](https://github.com/PoldKent/stickers-sonoros/actions/runs/45849933141) y [GitHub Pages](https://github.com/PoldKent/stickers-sonoros/actions/runs/45849929943). La versión .20 tiene nuevas verificaciones de traducciones, archivos y capturas; consulta el resultado del workflow correspondiente. La versión de Render debe confirmarse por separado en /health.

## Revisión visual y publicaciones — 2026.11.26.21

Se inspeccionaron las capturas reales de la versión .20 de escritorio y móvil (español e inglés) generadas por [CI](https://github.com/PoldKent/stickers-sonoros/actions/runs/45852351963). Se detectaron instrucciones extensas en móvil, un mensaje de importación anterior al cargar el ejemplo, ausencia de favicon e identidad compartida y navegación al README español en modo inglés. Se ajustan estos puntos, se mantienen los controles y el puente de WhatsApp, y se comprueban las rutas relativas de ambos README y los assets de la web. Los controles nativos del navegador conservan el idioma del sistema. El [diagnóstico público](https://github.com/PoldKent/stickers-sonoros/actions/runs/45853276654) verificó Pages, web Render y API en .20, CORS y descarga MP4 de 788493 bytes. No comprueba la aceptación de todos los enlaces sociales ni sustituye pruebas en teléfonos reales. La nueva versión .21 requiere su propia confirmación de despliegue. El repositorio no tiene homepage ni topics en About; se requiere permiso administrativo para configurarlos.

## Flujo de envío — 2026.11.26.22

El resultado presenta cuatro pasos visibles de envío a WhatsApp Web en ES/EN. El archivo `.sonoro.json` es la acción principal, con favorito de instalación única, acceso al chat y confirmación del envío. Se elimina la opción de compartir vídeo y se ocultan las descargas MP4/WebM y los componentes técnicos en secciones plegadas. El vídeo se conserva únicamente como alternativa para el teléfono; no equivale a un mensaje de sticker sonoro. El puente y el conversor no cambian. Las pruebas comprueban la visibilidad de los pasos y el paquete real con envío simulado; el envío real continúa dependiendo de WhatsApp.

## Depuración del núcleo — 2026.11.26.23

Se retiran la exportación secundaria de vídeo, la descarga independiente WebP/Ogg y el endpoint de subida y conversión de clips `/api/clip-mp4`, junto con su prueba anterior y traducciones obsoletas. El único archivo final descargable es `.sonoro.json`. La previsualización mantiene el vídeo interno y los componentes finales para comprobar la calidad, sin subir el clip al servidor. El Dockerfile de raíz es el único archivo de construcción; se elimina el duplicado de `importer/`. Se conserva la importación MP4 de origen y FFmpeg para normalizar vídeos, así como el conversor, puente, licencia y donaciones. Se añaden pruebas HTTP de recursos, versión, CORS, rutas retiradas e importación con fixtures, y se conserva la prueba de envío simulado y generación de 60 segundos. En el móvil se crea y guarda el paquete; el envío se realiza en computadora. El diagnóstico público comprueba las publicaciones activas, no certifica todos los orígenes sociales.

## Calidad y alternativa de importación — 2026.11.26.24

Perfiles de calidad con ranking de resolución/FPS, captura adaptativa y hasta cuatro reintentos por tamaño; los límites de 1 MB permanecen. El modo nitidez rechaza animaciones inferiores a 192 px en lugar de degradarlas silenciosamente. Se incrementa la tasa solicitada de codificación del vídeo intermedio de 1,2 a 4 Mbps; no se elimina la doble codificación ni se implementan regiones diferenciales en esta versión. El botón SnapTik solo se muestra ante errores de importación de TikTok y abre el servicio externo manualmente. Se documenta la investigación móvil sin afirmar que exista un método nativo verificado.

## 2026.11.26.30 — Simplificación / Simplification

Editor y puente: sin límite fijo de 60 s; todos los perfiles de animación mantienen al menos 9 FPS. Presupuesto ampliado predeterminado de 4.000.000 bytes combinados. Compatible sigue disponible para WhatsApp. Las imágenes fijas no son animaciones. Los límites de importación, memoria y aceptación externa son independientes. La envoltura JSON pesa más. La publicación requiere confirmar CI y dispositivos reales.

Editor and local bridge: no fixed 60-second cutoff; every animation quality profile targets at least 9 FPS. Default extended budget: 4,000,000 combined WebP and Ogg bytes. Optional compatible profile remains for WhatsApp. Static images are not animations. Source import limits, browser memory and external acceptance remain separate constraints. The JSON envelope is larger than the media. Deployment and physical-device tests remain required.

### 2026.11.26.31

Se actualizan diagramas y README, nombre de descarga basado en el original, controles deslizantes de recorte y estado visual del flujo. El importador deja de imponer 10 minutos, pero conserva límites de bytes, tiempo de solicitud y protección de red. Se mantiene un límite explícito de memoria de captura, no un límite de segundos. / Updated diagrams, source-based filenames, trim sliders and workflow state; import duration cutoff removed while keeping byte, request-time and network protections. Capture memory remains bounded. Added regression checks for a 61-second package and trim sliders.

### 2026.11.26.32 — Web oficial única / Single official website

GitHub Pages es el único frontend público. Render conserva las rutas de importación y salud; la raíz y las rutas históricas del editor redirigen con HTTP 308, los antiguos activos devuelven 404 y las respuestas incluyen `X-Robots-Tag: noindex, nofollow`. La imagen Docker de producción no contiene el editor; el target `local-editor` conserva el flujo de desarrollo. Se añade URL canónica y pruebas HTTP de redirección, HEAD, CORS, importación y ausencia de activos. / GitHub Pages is the sole public frontend; Render is API-only with permanent redirects, noindex headers, and no production frontend assets. Local editor target retained. Live deployment must be verified separately.

### 2026.11.26.33

Pages .32 deployed; browser CI failed at 320px after generating a rotated sticker. Corrected intrinsic grid widths, native select sizing and result wrapping; retained the overflow assertion with diagnostic details. Moved the timeline under the preview, enabled full-source initial selection and cursor-based playback. Updated ES/EN docs and tests. Render remains API-only; actual deployment, real WhatsApp send and physical devices require separate verification.

### 2026.11.26.34

CI .33 passed the previously failing 320px crop check but failed a strict 61s fixture assertion (browser decoding/rounding). The updated test asserts full selection against the actual max and explicitly selects 60.5s. Added early ES/EN desktop and mobile screenshot capture, a 240s image/audio conversion and mock send test, native mobile research update and post-CI production diagnostics. No real WhatsApp send or Render production result is asserted here.

### 2026.11.26.35 — PR #29 reconciliation

Preserved the useful changes from the obsolete branch without restoring its 1 MB audio cap, 192px fixed resolution floor or 10-minute import cap. Added full-source reset controls, long/large-send compatibility warning, bounded Opus bitrate retries, 241s source selection and decoded 240s audio test. Existing numeric precision controls remain instead of replacing them with range-only fields. The earlier branch remains in Git history for reference. Production and real WhatsApp acceptance still require verification.

### 2026.11.26.36 — Frame cadence regression

User reported progressive motion loss on a 38s 448px/9FPS sticker. Final Video-mode conversion now reads the original rather than the real-time canvas recording, uses crop/zoom/rotation at capture time, disables playback fallback for exact source sampling, and writes each animation interval without merging repeated frames. Budget estimates count actual frame chunks; physical frame cadence and size are checked. Added a 38s moving-fixture regression inspecting ANMF durations, frame count and changing content in all thirds. User clip itself not available for reproduction. / Se conserva la cadencia y se adapta la calidad sin inventar movimiento.

### 2026.11.26.37 — Four-screen wizard / Asistente por etapas

Separates import, editing, generation and sending, with explicit Back/Next navigation, guarded progression, retained project state and ES/EN labels. Existing crop, timeline, quality, signature, conversion and sending controls are reused. Regression tests exercise navigation, result preservation and responsive screenshots. .36 CI, Pages and Render diagnostic all passed before this change.

### 2026.11.26.38 — Documentation and translation / Documentación y traducción

Reorganized Spanish and English README around four screens, refreshed diagrams and metadata, aligned mobile/support guides, added title/description/navigation localization checks. Previous .37 browser CI and Pages succeeded; production diagnostic reached healthy Render .36 but failed strict version comparison with Pages .37. Added bounded retry for rollout before the existing strict comparison. No real-device or real long WhatsApp-send claim. Donation addresses and third-party license unchanged.

Follow-up: corrected rollout comparison command quoting, and removed obsolete quality-floor translation entries while keeping older server errors readable during deployment transitions.

### 2026-11-26 18:02 UTC — Production verification / Verificación de producción (.38)

Validated commit: `5c3471a8b9651537d59debea6fa8dc0aefcd8b2e`. [Browser/server CI](https://github.com/PoldKent/stickers-sonoros/actions/runs/45870345346), [Pages deployment](https://github.com/PoldKent/stickers-sonoros/actions/runs/45870344295), and [production diagnostic, attempt 2](https://github.com/PoldKent/stickers-sonoros/actions/runs/45870691352) all succeeded. Render and Pages both reported 2026.11.26.38; root redirect HTTP 308 to canonical Pages, Render app.js 404 and X-Robots-Tag noindex passed. Health HTTP 200 with publicMedia true and maxDuration null; both API OPTIONS preflights HTTP 204 allowed https://poldkent.github.io. The public MP4 import through /api/media returned HTTP 200 and 788493 bytes. Optional real social URL import was not exercised in this diagnostic. No open pull requests at verification time. The user screenshot independently showed both versions matching in English.

Verificación aprobada de editor, despliegue y API sincronizada en .38. Redirección 308, ausencia del frontend duplicado, URL canónica y noindex comprobados. Importación de MP4 público real y CORS de ambas rutas aprobados. La prueba social opcional no se ejecutó. Queda por confirmar el envío real de paquetes largos/grandes en WhatsApp y la importación nativa móvil; CI simula el envío y no sustituye esas pruebas. Esta actualización es exclusivamente documental: se conserva la versión funcional .38 y no se modifican código, configuración ni licencia.

### 2026.11.26.39 — Native conversion and cleanup / Conversión directa y depuración

Removed the redundant MediaRecorder/canvas.captureStream intermediate path, its temporary object URL, output player, second cancellation/progress controls, and duplicated signature credit. All three project modes build one conversion request from original files; GIF sampling honors the selected start, motion fit and crop are passed directly. Final WebP and Ogg remain the actual preview. Cleaned obsolete CSS selectors and exact repeated declarations, removed dead/duplicate localization strings, kept API, source preview, native browser decoding, 9 FPS/4 MB rules, and license. Tests updated; this revision requires CI and production checks before being called stable.

### 2026.11.26.40 — Direct image decoder correction

.39 Pages deployed, but browser CI timed out generating the example sticker; production diagnostic skipped. Local Chromium reproduced InvalidStateError for createImageBitmap(File SVG). Added native HTMLImageElement.decode + canvas fallback with scoped object URL, retaining direct conversion. Improved CI failure diagnostics for the example. This fixes a reproduced incompatibility, but full CI and production synchronization must still pass.

### 2026.11.26.41 — Mobile package handoff (experimental)

Public Android/iOS sticker-pack contracts do not expose linked audio import. Added local mobile.html, bilingual native-browser package verification and media exports for the official phone editor, with explicit compatibility limits. No WhatsApp private API, session, credentials, or direct JSON send. Original desktop path unchanged. Added actual generated package fixture and invalid linkage tests. Video preparation uses a separate optional browser recording for compatibility, never the sticker-generation pipeline. Physical WhatsApp acceptance and CI/deployment pending.

### 2026.11.26.42 — Mobile handoff usability

.41 browser CI and Pages succeeded. User confirmed JSON reading and preparation on phone but WhatsApp did not recognize the JSON. Added actual prepared-video preview, format warning, explicit save → open WhatsApp workflow (URL scheme launch attempt, manual fallback), and native editor guidance. No claim of direct JSON or sound sticker import. Extended browser regression to download the prepared media and verify audio/video streams with ffprobe. Native app launch and sound sticker creation remain physical-device checks.

### 2026.11.26.43 — 2 MB compatibility trial / Prueba de compatibilidad de 2 MB

User reported that 4 MB stickers do not work. Reduced the new-generation combined WebP + Ogg budget to 2,000,000 bytes, preserving the 9 FPS animation floor, no fixed duration cap and compatible mode (1 MB per component). Existing bookmark and mobile readers still validate legacy packages up to 4 MB; acceptance by WhatsApp is not implied. Updated ES/EN labels, diagrams, docs and conversion size assertions. Actual 2 MB WhatsApp acceptance requires a real send test; mobile JSON import remains unsupported. CI and deployment pending.

### 2026.11.26.44 — Mobile-only private trial

Previous real-package adapter CI passed. Added an optional bearer-protected one-shot service and mobile UI in both Send and saved-package reader; fixed secondary/receiver numbers configured only by the operator, explicit confirmation, ephemeral session, no inbox access, separate Docker deployment, no real account linkage. The official editor and public importer are not provisioned with this bridge. Browser and policy tests pending; dependency installation and real WhatsApp pairing/delivery not verified.

Follow-up .44: actual generated package adaptation and web policy tests passed; simulated pairing and single JSON upload reached later browser checks. Full smoke failed at an old assertion counting all URL inputs (new private panel adds one). Scoped the assertion to the media importer, included private-panel assets in the simulated Pages routes and guarded async send preparation against repeated taps or configuration changes. New CI pending. Private hosting and real WhatsApp acceptance remain unverified.

### 2026-11-27 — .44 private mobile bridge acceptance milestone

GitHub editor/converter smoke (45936518113), Pages deployment (45936517767), and public importer diagnostic (45936642813) completed successfully for bcf7d48. Render importer and separate free private bridge deployments for that same commit are live (dep-dc4g0997lnhs738c6mrg and dep-dc4g00u1egvs738a8kjg respectively). The operator reported successful real mobile sending and explicitly confirmed all four acceptance checks: native sticker appearance, sound playback, saving to favorites, and forwarding with sound. This is user-reported physical-device acceptance of the initial private one-shot flow, not independently captured protocol telemetry, a universal compatibility claim, or a validation of large files. Exact sample size, duration, client version, device and post-delivery byte identity were not recorded. The existing service still permits only one trial per instance, 1–3 seconds and each component strictly below 500 KB. The editor's 2 MB budget is distinct from the bridge trial limit. Keep secondary-account risk warning, explicit consent and private token rotation; unlink the experimental device after testing. No secrets or phone numbers recorded. Next: review secure bounded repeat-send lifecycle, simplify endpoint entry, then test larger and longer samples incrementally. This commit changes documentation only and requires no redeploy of the manually managed bridge.

### 2026.11.26.45 — Bounded reusable mobile session

Fixed official endpoint, automatic pairing status polling, individual confirmation, three progressive trial tiers, five attempts per 15-minute session, cooldown and duplicate media protection. Temporary auth cleanup and no automatic resend after uncertain relay. No arbitrary recipient, no inbox, no public bot, no persistent disk. Added policy and updated browser tests; larger-package and repeat-send acceptance remains unverified on actual WhatsApp. CI and deployments pending.

Follow-up .45: validate actual decoded PCM duration against the selected tier and rounded metadata with bounded output, guard against mismatched bridge versions, and exercise two explicitly confirmed UI sends on the same mocked connection. No real 2 MB transmission or repeat-send acceptance inferred from mock results.

### 2026.11.27.46 — Remove obsolete mobile media preparation

Replaced the redundant native-editor preparation screen with a saved-package sender. Removed PNG/WAV/video exports, MediaRecorder, canvas capture, secondary download and native-editor instructions, obsolete translations/styles, and duplicate link in the Send stage. Kept the existing mobile URL, local package integrity validation, preview, fixed private bridge and desktop bookmark. Mobile package size matches bridge (2 MB combined); legacy 4 MB reading remains desktop-only. The private service protocol remains .45, so no bridge redeploy is required for this frontend cleanup. Updated tests and bilingual user guides. CI and importer synchronization pending.

### 2026.11.27.47 — Guided nontechnical sending UI

The .46 browser CI and Pages publication passed. Replaced the all-at-once technical panel with state-dependent access, pairing and send controls, immediate short-key feedback, automatic tier selection, explicit per-message confirmation, collapsed desktop bookmark instructions, and compact bilingual warnings. Added mocked cancellation, auto-poll pairing, two sends and tier selection tests. The bridge API remains .45 and is not redeployed for this frontend change. No new real-device claim. CI and public importer synchronization pending.

### 2026.11.27.48 — Device-aware send and single creation budget

Default combined generation budget 1 MB, optional 2 MB experimental, enforced by converter and app. Desktop switches between App (default) and Web, mobile hides the Web route. Removed tier selection and fixed duration caps from bridge UI/API; validate complete decoded audio progress with a null sink and bounded processing time/output. Existing private session protections unchanged. Operator reports up to 1 MB works without a fixed time limit; larger or arbitrary-duration real delivery not independently verified. Unit/browser tests updated, Pages and both API deployments pending.

### .49 — Sesión individual para todos / Individual sessions for everyone

Se sustituye el acceso de administrador por una única modalidad de envío personal: número propio, consentimiento, verificación antibots y vinculación de WhatsApp. Cada sesión tiene una clave aleatoria de navegador que nunca debe compartirse. El destinatario se deriva de la identidad autenticada y debe coincidir con el número vinculado. No existe una ruta alternativa con token compartido ni números fijos. La beta comienza con dos sesiones simultáneas, seis solicitudes de vinculación cada diez minutos y una por número en esa ventana, cinco envíos y 15 minutos por sesión. Se mantiene el límite de 2 MB combinado y sin duración fija de archivo. No se solicita historial completo; un dispositivo vinculado puede acceder a mensajes, y el transporte no oficial puede ocasionar restricciones. Se intenta cerrar sesión y borrar credenciales temporales; comprueba manualmente Dispositivos vinculados. Activación pendiente de Turnstile y validación con cuentas propias distintas. No se garantiza entrega a chat propio hasta una prueba real.

The administrator-only flow is replaced with one self-send method: own number, consent, bot challenge and device linking. Each browser session has its own random token. The destination is derived from the authenticated identity and must match the linked number; no shared token or fixed recipients. Beta capacity: two concurrent sessions, six linking attempts per ten minutes, one per phone in that window, five sends and 15 minutes per session. Combined 2 MB cap and no fixed file duration. Full history sync is disabled, but linked devices can access messages; unofficial transport may restrict accounts. Best-effort logout and temporary credential cleanup; manually check Linked devices. Activation requires Turnstile and real testing on separate owned accounts. Self-chat delivery is not yet proven.

Follow-up .49: checked Baileys pinned v7.0.0-rc14 source: successful pairing verifies the account signature and sets creds.account and me.id, not necessarily creds.registered. Require that account identity on connection open and again before send. Remove the old CLI runner and shared-secret policy; update current guides to the single self-send route. No real session connected in CI.

### 2026.11.27.50 — Cleanup and verified-access guidance

Operator reported successful individual .49 self-send after Turnstile activation. CI 45941677357, Pages 45941676942, production importer 45941827328 attempt 2 passed; Bridge deploy dep-dc4gs197lnhs738epfp0 live and enabled. No separate physical two-account isolation or 2 MB delivery evidence. Renamed obsolete private frontend assets to self-send, removed unused former-panel selectors, updated bilingual guidance and graphics, added stage-1 mobile linking and privacy explanation. Keep the deployment directory for Render compatibility and historical audit entries as evidence. Bridge root redirects to canonical site. Added production checks for version, config shape, CORS, missing/unknown session, retired API and redirect; these do not link or send. .50 CI and deployment pending. No absolute safety claim: linked device capability and unofficial-client risks remain.

### 2026.11.27.51 — Progressive-disclosure UX audit

Reviewed all four screens and saved-package sender. Import: one action, link/file alternatives, secondary example and saved package links, collapsed help. Edit: concise action; crop and timeline retained, technical guidance collapsed. Create: recommended settings visible, quality/size/signature explanations in one collapsed help panel, live progress and errors remain visible. Send: optional attribution details, simplified desktop bookmark instructions with contextual help, compact visible linking risk and explicit consent, numbered pairing steps and collapsed session information. No changes to converter, budgets, phone identity, session limits or transport logic. Added browser assertions for collapsed help and visible consent risk. CI and deployments pending. .50 smoke passed (45944448995). Preserve historical audit evidence.

### 2026.11.27.52 — Retire oversized experimental mode

Operator reports another failed 2 MB send and chooses the previously successful 1 MB combined budget. Remove size selector, extended conversion branch, larger-file confirmation and obsolete translations. Enforce 1,000,000 combined WebP/Ogg bytes in converter, app, saved-package reader, current desktop bookmarklet, self-send frontend and server adapter/policy. JSON envelope cap is 1,400,000 bytes for Base64 and metadata. Older oversized packages must be recreated; previously installed bookmarklets must be updated. Keep no fixed duration cap and animation floor 9 FPS; resource limits remain. Tests cover exact boundary and rejection, full 240 s still/audio processing and 38 s animation cadence. Documentation, graphics and version synchronization updated. Real receipt in .52 not yet verified. Historical audit retained.

### 2026.11.27.53 — Default WhatsApp App, optional desktop bookmark

.52 browser CI, Pages and production diagnostics passed (45946185043, 45946183984, 45946362258). Removed equal-priority method selector and associated JS/CSS. WhatsApp App remains visible as the primary path; desktop WhatsApp Web is in a native collapsed details section after the primary flow and save action, reset when a new result is generated and hidden on mobile. Retain bookmarklet functionality and existing sessions without remounting. Updated bilingual labels, guides and tests for desktop default/open/close, mobile hiding and English translation. No changes to media conversion, 1 MB cap or transport authorization; version identifiers synchronized. .53 deployment and final CI pending.

### 2026.11.27.54 — Release cleanup: native browser validation and no desktop feature overrides

Baseline .53 verified: CI 45946605915, Pages 45946604898, production 45946725702 passed. Reviewed actual Chromium screenshots of desktop/mobile ES/EN. Removed feature-gate monkey patch and checkbox from desktop bookmark; if sound is unavailable it now fails closed and points to self-send. One browser validator uses native binary/crypto APIs, shared by editor, saved-package reader, self-send and embedded bookmark; independent server validation remains defense in depth. Removed approximate weight heuristic, fixed saved-package disconnect visibility, localized errors and terminal session messaging, moved responsive layout out of i18n, added tests. Retained upstream license/credit, pinned transport and compatibility for normal browsers. No official WhatsApp API replacement or real iOS/Android/multi-account assurance. .54 CI and deployments pending; promotion requires review of privacy risks and real-device tests.

Follow-up .54: first CI reached final responsive-language checks and failed only the outdated bookmarklet serialization assertion. Updated the assertion for the embedded shared validator; replaced manual third-party downloader link with native local-file choice, consolidated translation entries into one dictionary, added upfront codec support warning and screenshots of import/edit/create stages. Existing supported public-media importer retained. No official transport claim.

### 2026.11.27.55 — Desktop sound send without creation UI gate

Operator reported the .54 bookmarklet blocks sending because the creation flag is false. Remove that preliminary check, retain explicit chat confirmation, native audio upload and complete-audio validation, acknowledgment checks, and no automatic retry after uncertain delivery. No internal feature overrides or checkbox. Update smoke coverage for false and missing creation flag, including unchanged false flag after send; mock success does not establish actual WhatsApp support. Real recipient delivery and production checks remain pending.

### 2026.11.27.56 — Visual refresh and maintenance cleanup

Baseline .55: browser CI 45948897847, Pages 45948896952 and Render diagnostic 45949028717 passed. Shared slate/lavender design tokens, refreshed sticker/wave logo, updated project banner, workflow artwork, mobile handoff and bookmarklet styling. Retire unused CSS selectors and obsolete translation phrases; clarify bookmark replacement instructions. Keep four-stage navigation, direct native desktop attempt without creation gate, explicit recipient confirmation, account consent, size limits and deployment architecture unchanged. Historical audit and upstream attribution retained. New CI and real device/send verification pending.

### 2026.11.27.57 — YouTube fallback engine and maintenance cleanup

Baseline .56 plus importer runtime work: browser CI 46055132477, Pages 46055131718 and Render diagnostic 46055289410 passed on cb2140a (Deno-preferred yt-dlp runtime, yt-dlp-ejs build check, `/health` runtime/commit fields, fatal-line error classification and fixed-field failure log). Merged the experimental pytubefix engine with an explicit `YOUTUBE_ENGINE` mode: `yt-dlp` (code default, no fallback), `auto` (Render Blueprint; pytubefix only after format, JS or generic download failures, never after bot checks or access restrictions) and `pytubefix` (isolated testing). `/health` reports `youtubeEngine` and `youtubeAlternate`. Added a test that the default mode never falls back. Removed 37 translation entries no page, script or service produces. Version identifiers synchronized. Render must apply the Blueprint variable; confirm `youtubeEngine: auto` in `/health`. Real YouTube acceptance and device sends remain pending. Historical audit retained.

### 2026.11.28.58 — Journey audit and welcome screen

User reports said the site was hard to understand. Walkthrough of the live .57 site on desktop and mobile found: no explanation of how the sticker reaches WhatsApp before step 4; a security notice shown before anything else; mode buttons with technical names first in step 1; generic link placeholder with no hint that TikTok/Instagram work and YouTube does not; a stale "Ejemplo preparado. Pulsa Siguiente." status repeated in steps 2 and 3; quality and signature controls competing with the Create button; no visible confirmation next to Create; step 4 starting with size and resolution figures and a "Comenzar" button with no explanation; the send success message not saying where to find the sticker.

Changes: first-visit welcome screen with four illustrated steps, Comenzar button and three collapsed answers (how the sticker arrives, whether it is safe, which links work); remembered in browser storage and reopened from a header Help button. Old security box moved into the welcome answers with the same risk content. Step 1: one-line instruction naming TikTok/Instagram/gallery, "What will you use?" label, plain mode names, specific placeholder, initial hint, help explaining YouTube. Step 2: plain instruction and help. Step 3: single instruction, Create button first, quality/signature/explanations in a collapsed Options panel, green "ready" confirmation with "Go to send". Status cleared on step change. Step 4: sticker preview first, technical figures hidden, send panel lists the three steps (connect with a code, send, open your personal chat and forward or add to favorites), clearer pairing instructions, success message says where the sticker is, save button explains its purpose. Risk and consent text kept. 43 translations added, 17 retired. Browser tests cover first visit, memory, reopening, both languages and no horizontal overflow at 390 px. Converter, size limits, bridge and server unchanged.

### 2026.11.30.59 — Transparent stickers that keep the source shape

Request: stickers do not need to look square; keep the shape of the video with a transparent background instead of bars or frames. WhatsApp still requires a 512 × 512 canvas, so the content keeps its aspect ratio and the remaining area is transparent. Cause of the bars: the converter and the preview filled the whole canvas with #14101d before drawing, and the preview context was created with alpha disabled. Removed both fills, enabled alpha on the preview canvas and kept the existing ALPH chunks and VP8X alpha flag in still and animated WebP. Framing options renamed to "Original shape (transparent background)" (default) and "Fill the square (crops edges)"; editing help explains the grey checkerboard used to show transparency in the preview and final sticker. The bridge forwards the WebP unchanged. Browser tests check transparent pixels in the preview, in a rotated still sticker and in an animated 16:9 sticker, plus the animation and alpha flags. Real WhatsApp rendering on phones remains to be confirmed.

### 2026.12.02.60 — Send outage: WhatsApp rejects Baileys 7.0.0-rc14

Report: "La sesión caducó" after choosing Connect, with no 8-character code ever shown. Bridge .59 was live and in sync with Pages; app logs only showed four cold starts that day and nothing about session outcomes. A probe run from GitHub Actions (temporary diagnostic branch, three attempts per version, no phone number or pairing request) opened a fresh linking socket: 7.0.0-rc14 (July 2026, the bridge's pinned version) was closed by WhatsApp with 405 "Connection Failure" every time; 7.0.0 (stable, 1 Dec 2026) reached the linking (QR) event every time. Every new session therefore failed before a pairing code existed, and the page showed the generic expired message because the server removed the failed session before the next status poll.

Changes: bridge pinned to @whiskeysockets/baileys 7.0.0 (wa-sound-sticker peer range >=7.0.0-rc1; codec install and API surface checked, service boots). Ended sessions now keep only their outcome for two minutes (no phone or credentials) so the page shows the real reason: WhatsApp unavailable (failure before a code), connection failed after the code, code expired (two-minute pairing window), uncertain send, or a generic ended session. Each session end is logged as one JSON line with from/to phase, reason and WhatsApp disconnect status, without phone numbers or tokens. Startup log shows the real version. Unit test covers the outcome mapping. The bridge must be redeployed manually on Render (auto-deploy is off). Real pairing and delivery must be confirmed on a phone after deploy.

### 2026.12.08.61 — Maintenance updates

Status review on 8 Dec: web, importer and bridge on .60 with green CI. Bridge logs since the .60 fix: 11 sessions, 8 linked, 3 ended with an expired code (two-minute window), no WhatsApp failures. Importer: 4 imports, all HTTP 200. Bridge `npm audit`: 0 vulnerabilities. A GitHub Actions probe (temporary branch, three attempts each, no phone number) opened a linking socket with Baileys 7.0.0, 7.0.2 and 7.1.1, and wa-sound-sticker installed its codec on all three. CI warned that actions targeting Node 20 are deprecated.

Changes: actions/checkout, setup-node and upload-artifact v4 → v7; bridge Baileys 7.0.0 → 7.0.2 (patch line; 7.1.1 also connected but has no published notes); pairing window 2 → 4 minutes with the expired-code message updated (about a quarter of attempts expired); Deno image 2.9.7 → 2.9.8 (2.9.9 has no Docker image yet); pytubefix 11.3.0 → 11.4.0; downloader build argument refreshed so the importer image installs the current yt-dlp nightly and yt-dlp-ejs. Two pairing sessions can still run at once, so a longer window holds a slot longer.

### 2026.12.15.62 — WhatsApp plays only the start of long sounds

Report (15 Dec): stickers still animate in WhatsApp but the sound stops partway. WhatsApp launched its own sound stickers in early December (Android and iOS); press reports and an APK teardown describe at most 5 s of sound on animated stickers and 10 s on photo stickers, so newer WhatsApp versions stop longer sounds on the receiving phone. Render logs since .61 show no errors and sends complete normally. Every sticker the editor makes is animated (images are one long frame), and sound length had no ceiling.

Decision (owner): keep long sounds, and warn. Changes: shared `whatsappSeconds`/`whatsappNote` in package.js (5 s for multi-frame stickers, 10 s for single-frame ones); the selection info, the result size line and the saved-sticker page now say that WhatsApp will only play the first 5 or 10 s when the sound is longer. No change to media, packages or sending.

### 2026.12.15.63 — Correct the playback limit to 30 s

The owner measured on 15 Dec that WhatsApp cuts a sticker's sound at 30 s, not the 5 s / 10 s reported in the press. The warning now uses one 30-second limit for every sticker. No change to media, packages or sending.

### 2026.12.24.64 — Baileys 7.3.0, fresh downloader and honest end reasons

A 20 Dec session ended about 64 s after service start but was logged as `code-expired`, although the window is four minutes: any close while pairing got that label. Closes caused by the person (`user-stop`), the send limit (`send-limit`) and service shutdown (`shutdown`) now log their own reason; the page still shows the generic ended message for them. Earlier `code-expired` counts (.61) may include cancellations.

Bridge Baileys 7.0.2 → 7.3.0. That release replaces the protobuf runtime that wa-sound-sticker hooks, so a connection probe alone is not enough: an offline check with a mock socket confirmed the audio survives direct encoding, `encodeWAMessage` and the `deviceSentMessage` wrapper used for the own chat, in both versions. Downloader build refreshed for current yt-dlp. Real delivery on a phone must be confirmed after deploy.
