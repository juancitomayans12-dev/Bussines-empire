# Etapa 1 — Estructura, economía, guardado, seguridad e interfaz

## Qué hace esta etapa

- El jugador empieza con **$100**.
- Gana **$1 por segundo** de forma pasiva (su primer negocio).
- Gana **$1 por toque** en el botón **TRABAJAR** (máximo 8 toques/segundo, controlado por el servidor).
- El dinero aparece arriba y en la tabla de jugadores (`Dinero`).
- Se guarda automáticamente cada 60 s, al salir y al cerrar el servidor (solo si DataStore está disponible).
- Al volver, recibe el 50 % de lo que habría ganado mientras no estaba (máximo 2 horas).

## Paso 1 — Crear los objetos en Studio Lite

En el Explorador, mantén pulsado (o pulsa el `+` / "Insert Object") sobre el servicio indicado:

1. **ReplicatedStorage** → insertar **Folder** → renombrar a `BusinessEmpire`.
2. Dentro de `BusinessEmpire` → insertar **ModuleScript** → renombrar `Config`.
3. Dentro de `BusinessEmpire` → insertar **ModuleScript** → renombrar `Format`.
4. **ServerScriptService** → insertar **Folder** → renombrar `BusinessEmpireServer`.
5. Dentro de `BusinessEmpireServer` → insertar **Script** → `Main`; y tres **ModuleScript**: `DataManager`, `EconomyService`, `Security`.
6. **StarterPlayer > StarterPlayerScripts** → insertar **LocalScript** → `HUD`.

Los nombres deben ser **exactos** (mayúsculas incluidas): el código los busca con `WaitForChild`.

**Si no puedes crear carpetas (Folder):** pon `Config` y `Format` directamente en ReplicatedStorage y cambia en *todos* los scripts
`ReplicatedStorage:WaitForChild("BusinessEmpire")` por `ReplicatedStorage`. Los 4 scripts del servidor pueden ir directamente en ServerScriptService sin cambios (usan `script.Parent`).

**Si no puedes renombrar o mover objetos:** dime qué opciones te aparecen y adapto la estructura.

## Paso 2 — Pegar el código

1. Abre el archivo en GitHub desde el móvil → botón **Raw** (o el icono de copiar) → copia todo.
2. En Studio Lite abre el script correspondiente, **borra** el contenido de ejemplo (`print("Hello world!")` o `local module = {} return module`) y pega.
3. Repite con los 7 archivos de la tabla del README.

## Paso 3 — Pruebas

Pulsa **Play / Test**. Comprueba en orden:

| # | Prueba | Resultado esperado |
|---|---|---|
| 1 | Mira la salida (Output) | `[BusinessEmpire] Servidor iniciado. DataStore disponible: ...` sin errores rojos |
| 2 | Mira la parte superior | Panel con `$100` que sube y `+$1/s` |
| 3 | Espera 10 s | El dinero sube ~$10 |
| 4 | Toca **TRABAJAR** | Aparece `+$1` flotando y el dinero sube $1 por toque |
| 5 | Toca muy rápido | Nunca sube más de ~8 por segundo |
| 6 | Tabla de jugadores | Columna `Dinero` |
| 7 | En modo prueba | Aviso naranja "Modo prueba: el guardado no está disponible aquí." — **es normal** |
| 8 | (Juego publicado) Sal y vuelve a entrar tras 2 min | Conservas tu dinero y aparece "Mientras no estabas ganaste ..." |

## Errores comunes

| Mensaje | Causa | Solución |
|---|---|---|
| `Infinite yield possible on ... WaitForChild("BusinessEmpire")` | Carpeta mal nombrada o en otro lugar | Revisa nombre y ubicación |
| `Infinite yield ... WaitForChild("Remotes")` en HUD | `Main` no se ejecuta | Comprueba que `Main` es **Script** (no LocalScript/ModuleScript) y está en ServerScriptService |
| `Requested module experienced an error while loading` | Un ModuleScript se pegó incompleto | Vuelve a copiar el archivo entero |
| `attempt to index nil` en HUD | HUD pegado en un Script normal | Debe ser **LocalScript** |

## Cómo se conecta todo

```
HUD (cliente) --Tap--> EconomyService (servidor) --AddCash--> DataManager (datos)
HUD <--StateUpdate (cada 1 s)-- EconomyService
HUD <--Notify-- Main / EconomyService
Main: crea Remotes, inicia EconomyService, carga datos con DataManager
Security: límite de frecuencia usado por EconomyService
```

Las próximas etapas se enchufan sin reescribir esto, usando:

```lua
EconomyService.RegisterIncomeSource("Empleados", function(player, data) return ... end)
EconomyService.RegisterIncomeMultiplier("Mejoras", function(player, data) return ... end)
EconomyService.SpendCash(player, precio, "compra") -- devuelve true/false
```

Cuando la Etapa 1 funcione, avísame (o pásame el error exacto de Output) y continúo con **compras, mejoras y empleados**.
