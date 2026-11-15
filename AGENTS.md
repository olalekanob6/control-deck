# Control Deck — guía de agentes y plan de producto

Este archivo es el punto de relevo del proyecto. Léelo antes de cambiar código, documentación, configuración, integración de hardware o publicación. El estado y las tareas pendientes deben actualizarse aquí cuando cambien de forma verificable.

## 1. Objetivo del producto

Control Deck aspira a ser una aplicación de escritorio original para organizar y configurar periféricos, empezando por teclados: selección de dispositivo, perfiles, iluminación, asignaciones de teclas/botones y macros. La experiencia debe explicar con claridad qué dispositivo y capacidades están realmente disponibles, qué se ha guardado localmente y qué se ha aplicado al hardware.

La implementación actual es una base de producto mock-first, no una herramienta de administración de hardware. Nunca presentes datos de demostración como dispositivos detectados ni afirmes compatibilidad sin evidencia para la combinación exacta.

## 2. Reglas obligatorias de trabajo

- Mantén el producto en modo mock-first. No añadas detección USB/Bluetooth, enumeración, comunicación HID/HID++, escrituras, ejecución de macros en dispositivos, actualización de firmware ni permisos físicos sin una decisión explícita y un plan aprobado.
- Una fixture, un nombre de modelo, una compilación correcta, una API documentada o una lectura correcta no demuestran compatibilidad ni autorizan escrituras. Diferencia hechos oficiales, observaciones verificadas, alegaciones de terceros e hipótesis.
- No copies ni incorpores código de terceros hasta revisar el repositorio y el archivo LICENSE exactos, procedencia, obligaciones de atribución, seguridad, permisos y alcance. OpenGHub es comunitario, no una integración oficial de Logitech; todavía no se ha incorporado código suyo.
- Para cualquier cambio de comportamiento, aplica TDD: prueba que falla por la razón esperada, implementación mínima, prueba focalizada, suite completa, typecheck y build.
- No publiques, crees un remoto ni hagas push sin confirmar explícitamente el destino, propietario, visibilidad y rama. No hay commit ni remoto configurado en el estado registrado.
- Preferencias de trabajo del usuario para esta iniciativa: GPT Luna exclusivamente para delegación; no usar Terra. Si pide delegación por fases, usar `delegate_task` y diez subagentes por fase; no sustituirlo por procesos Hermes CLI/background.
- Cada agente debe tener tarea acotada, archivos propios, criterios de aceptación y modelo permitido explícitos. El agente principal integra y vuelve a verificar los resultados; el autoinforme de un subagente no sustituye la verificación local.
- No introduzcas credenciales, tokens, datos personales, identificadores innecesarios ni secretos en código, fixtures, registros o documentación.
- Conserva `release/`, `dist/`, `node_modules/`, cobertura y archivos sensibles fuera de Git según `.gitignore`.

## 3. Estado verificado

### Aplicación y arquitectura

- React + TypeScript + Vite, con shell de escritorio Electron. Node.js 22 o posterior; CI configurado para Node 22 y 24.
- UI con áreas de Devices, Keyboard Studio y Workflows Studio. Las entradas y capacidades visibles siguen siendo demostrativas.
- El contrato de dispositivo y el adaptador mock solo consultan por un ID suministrado; no descubren ni escriben en hardware.
- `keychronAdapter` es únicamente una seam conservadora que devuelve `not-found`; no constituye soporte Keychron.
- Perfiles y macros se guardan en el `localStorage` del navegador dentro de un sobre versionado v1. No hay nube, sincronización, exportación/importación ni aplicación a periféricos.
- Workflows Studio ahora informa cuando falla el guardado y mantiene abierto el formulario; los IDs de perfil evitan colisiones de timestamp; el borrador de macro pide confirmación antes de descartarse al cancelar o cambiar de macro.
- Se añadieron ajustes CSS para vistas estrechas: envoltura de contenido largo, barra de estado adaptable, encabezado de teclado apilable y scroll horizontal interno del teclado.

### Seguridad de escritorio e integración

- Electron desactiva Node integration, habilita context isolation y sandbox, no configura preload, deniega permisos/descargas y bloquea navegación y ventanas emergentes según el código revisado.
- Las pruebas Electron son stubs de JavaScript: no prueban el comportamiento de una aplicación Electron viva ni cada ruta real de carga/navegación.
- CI tiene permisos explícitos de solo lectura para `contents`; el YAML se validó con `js-yaml`.
- La revisión Logitech distingue SDKs oficiales de alcance limitado y el protocolo comunitario HID++/OpenGHub; no se ha probado ningún dispositivo con Control Deck. La auditoría independiente de licencia/procedencia del código de OpenGHub sigue incompleta; no se reutilizó código.
- No se han realizado pruebas físicas, lecturas ni escrituras de hardware.

### Verificación local más reciente

En el último pase local: `npm run test` pasó con 82 pruebas Vitest y 3 pruebas Electron; `npm run typecheck` y `npm run build` pasaron. `npm run package:desktop` también terminó correctamente y se verificaron el ejecutable y `resources/app.asar` en `release/linux-unpacked` (Linux x64 sin empaquetar). No se inició el paquete ni se probaron instaladores, firma o plataformas distintas de Linux. Las pruebas visuales de viewport/navegador siguen pendientes.

Comandos habituales:

```sh
npm ci
npm run test
npm run typecheck
npm run build
npm run package:desktop  # directorio sin instalador; salida en release/
npm run dist:desktop     # distribución; aún sin validación de release/firma
```

## 4. Trabajo completado por fases

- Fase 1 — shell/UI y flujos: navegación, estados demo, accesibilidad y pruebas de regresión; ajustes responsivos adicionales en Workflows, Keyboard, AppShell y Device Hub.
- Fase 2 — workspace local: perfiles/macros, persistencia versionada, validación y pruebas; feedback de error de guardado, protección contra colisiones de IDs dentro del workspace y confirmación de descarte de borradores.
- Fase 3 — límites de adaptadores: contrato de solo consulta por ID, fixtures mock con procedencia explícita y seam Keychron que no afirma soporte.
- Fase 4 — viabilidad/procedencia Logitech: documentación de APIs y límites, revisión de OpenGHub como opción comunitaria, y gates de integración con NO-GO por defecto.
- Fase 5 — Electron/CI/paquete: revisión y documentación de la frontera Electron, permisos mínimos de CI, instrucciones de desarrollo/paquete y build Linux x64 sin instalador.

Las fases completadas no equivalen a soporte de hardware ni a publicación del producto.

## 5. Plan pendiente, por prioridad

### P0 — Mantener documentación de workspace alineada

- [ ] Corregir `docs/workspace-data-contract.md` y `docs/local-workspace-privacy.md`: ambos todavía dicen que la UI ignora errores de guardado y muestra éxito. Describir el feedback visible actual y aclarar que conservar un borrador no demuestra que se persistió.
- [ ] Documentar con precisión la estrategia actual de IDs y el diálogo de confirmación de descarte de macro.
- [ ] Revisar enlaces/afirmaciones del QA checklist para que separen verificaciones ejecutadas de tareas pendientes.

### P1 — Validación UX y accesibilidad en navegador

- [ ] Ejecutar la app web en navegador y comprobar visualmente anchuras pequeñas (incluidos 320, 375, 480, 620, 760 px), overflow, foco y scroll horizontal interno de Keyboard Studio.
- [ ] Verificar navegación por teclado, etiquetas/landmarks, formularios, errores de almacenamiento y confirmación de descarte; corregir solo defectos reproducibles.
- [ ] Registrar entorno, casos cubiertos y límites; el build por sí solo no valida comportamiento responsivo.

### P2 — Validación Electron en runtime

- [ ] Iniciar la app empaquetada en un entorno compatible y verificar carga de `dist/index.html`, creación de ventanas y cierre limpio.
- [ ] Comprobar en runtime que no se activa una ruta de navegación externa, popup, permiso de dispositivo, descarga o puente de hardware no autorizado.
- [ ] Ampliar pruebas negativas cuando haya una forma mantenible de probar Electron real; conservar explícito que los stubs no son prueba de runtime.
- [ ] No dar por validados Windows/macOS, instaladores, actualización automática, firma o notarización hasta probarlos en esos entornos.

### P3 — Decisión de primer hardware, solo con autorización

- [ ] Esperar al usuario para definir modelo/SKU y revisión exactos, firmware, sistema operativo/build, transporte y operación que desea validar. Esos datos siguen sin confirmarse.
- [ ] Antes de tocar un dispositivo, seguir `docs/hardware-validation-plan.md`, completar identidad, documentación específica, permisos mínimos, consentimiento por operación y aprobación independiente.
- [ ] Secuencia futura: mantener Stage 1 mock; solo después de autorización considerar Stage 2 de descubrimiento/lectura no mutante. Una lectura no habilita escritura. Cualquier escritura necesita consentimiento separado, evidencia exacta, confirmación, límites y restauración verificable. Firmware exige un plan separado y está excluido del plan actual.
- [ ] Mantener matriz de compatibilidad por modelo/revisión, firmware, transporte, OS/backend y capacidad. No inferir soporte entre modelos de una marca.

### P4 — Integraciones de terceros

- [ ] No implementar Logitech ni Keychron aún. No hay dispositivo/OS objetivo confirmado ni pruebas físicas.
- [ ] Antes de cualquier reutilización de OpenGHub, completar revisión directa de licencia y archivos exactos, procedencia, dependencias, postura de seguridad, permisos `hidraw`/`uinput`, operaciones de escritura y firmware, y compatibilidad del modelo exacto.
- [ ] Mantener claros los límites de SDKs oficiales de Logitech frente a HID++/herramientas comunitarias. No describir OpenGHub como API oficial ni soporte de Control Deck.
- [ ] Aplicar los gates documentados en `docs/logitech-integration-gates.md`; el estado inicial es NO-GO.

### P5 — Preparación de release y publicación

- [ ] Revisar que README, threat model, QA, empaquetado y privacidad no exageren capacidades o validaciones.
- [ ] Para una release real, acordar target OS y probar el paquete correspondiente, runtime, firma y requisitos de distribución. El actual `release/linux-unpacked` es un artefacto local ignorado por Git.
- [ ] Confirmar con el usuario el repositorio GitHub exacto. El remoto no existe en este checkout; la consulta previa a `olalekanob6/control-deck` no encontró ese repositorio.
- [ ] Solo después de confirmación, revisar secretos/archivos ignorados, preparar commit, verificar su contenido y pedir/ejecutar publicación según las instrucciones vigentes.

## 6. Documentos de referencia

- `README.md` — instalación, comandos, limitaciones de alcance.
- `docs/product-brief.md` — visión, usuarios, alcance MVP y criterios de éxito.
- `docs/architecture.md` — arquitectura actual, propuestas futuras y límites.
- `docs/integrations.md` — etapas de adaptación y requisitos de compatibilidad.
- `docs/compatibility-matrix.md` — estados y evidencia por combinación exacta.
- `docs/qa-checklist.md` — pruebas de base y gates de hardware.
- `docs/workspace-data-contract.md`, `docs/local-workspace-privacy.md` — persistencia local y privacidad (requieren actualización pendiente en P0).
- `docs/electron-threat-model.md`, `docs/electron-packaging-review.md` — seguridad y límites de empaquetado.
- `docs/hardware-validation-plan.md`, `docs/device-transport-readiness.md`, `docs/keychron-first-device-checklist.md` — validación futura; no autorizan acceso físico.
- `docs/logitech-feasibility.md`, `docs/logitech-evidence-review.md`, `docs/logitech-security-review.md`, `docs/logitech-capability-boundaries.md`, `docs/logitech-integration-gates.md`, `docs/third-party-provenance-review.md` — evaluación Logitech/OpenGHub y gates.

## 7. Handoff para la próxima sesión

1. Abrir `/home/olale/control-deck` y leer este `AGENTS.md` más `git status --short --branch`.
2. No asumir que los archivos están comprometidos: el estado registrado es rama `main`, sin commits, sin remoto y archivos del proyecto sin seguimiento.
3. Empezar por P0, actualizar la documentación de persistencia, y ejecutar `npm run test`, `npm run typecheck` y `npm run build`.
4. No hacer push ni empezar integración física sin las decisiones/confirmaciones indicadas arriba.
