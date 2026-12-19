# BUSINESS EMPIRE — Roblox (Luau)

Juego tycoon de negocios construido **por etapas**. Código en **Luau** (el lenguaje de Roblox, derivado de Lua 5.1). No es Lua 5.1 puro: usa APIs de Roblox (`game:GetService`, `task.wait`, `Instance.new`, etc.) y operadores de Luau como `+=`.

## Lo que se puede hacer y lo que no (léelo primero)

| Tema | Situación real |
|---|---|
| Conectar GitHub con Studio Lite | **No existe esa integración.** Este repositorio guarda el código; tú lo copias desde GitHub y lo pegas en Studio Lite. |
| Que Claude entre a tu Studio Lite | **No es posible.** Claude no tiene acceso a tu cuenta de Roblox ni a tu móvil. |
| Sincronización automática (Rojo) | Solo funciona con **Roblox Studio de escritorio** (Windows/Mac). El archivo `default.project.json` queda listo por si algún día usas un PC. |
| DataStore (guardado) | Solo funciona en un juego **publicado en Roblox** (o en Studio de escritorio con "Enable Studio Access to API Services"). En Studio Lite, según el foro de Roblox, no hay acceso al DataStore de tu juego publicado. El script lo detecta y sigue funcionando en **modo solo sesión**, sin errores. |
| Monetización (Game Passes, Developer Products) | Necesita un juego publicado en Roblox con productos creados en el Creator Hub. Llegará en la Etapa 7 con una alternativa para probar sin publicar. |

> Si Studio Lite no permite algo (por ejemplo `require` de ModuleScripts o crear carpetas), avísame con el mensaje exacto de error y adapto el código. No voy a fingir que algo funciona sin probarlo.

## Plan de etapas

| Etapa | Contenido | Estado |
|---|---|---|
| 1 | Estructura + economía + guardado + seguridad base + interfaz base | ✅ Entregada |
| 2 | Compras y mejoras, empleados | Pendiente de que pruebes la Etapa 1 |
| 3 | Construcción de oficinas y expansión empresarial | Pendiente |
| 4 | Ropero, joyería/accesorios, vestimenta automática por riqueza | Pendiente |
| 5 | Ranking global y competencia entre jugadores | Pendiente |
| 6 | Misiones | Pendiente |
| 7 | Monetización + integración final + protección completa | Pendiente |

## Estructura (Etapa 1)

```
ReplicatedStorage
└── BusinessEmpire               (Folder)
    ├── Config                   (ModuleScript)
    ├── Format                   (ModuleScript)
    └── Remotes                  (Folder — lo crea el servidor solo, NO lo crees tú)
ServerScriptService
└── BusinessEmpireServer         (Folder)
    ├── Main                     (Script)
    ├── DataManager              (ModuleScript)
    ├── EconomyService           (ModuleScript)
    └── Security                 (ModuleScript)
StarterPlayer
└── StarterPlayerScripts
    └── HUD                      (LocalScript)
```

Archivo en GitHub → objeto en Studio:

| Archivo | Nombre en Studio | Tipo | Ubicación |
|---|---|---|---|
| `src/ReplicatedStorage/BusinessEmpire/Config.lua` | Config | ModuleScript | ReplicatedStorage > BusinessEmpire |
| `src/ReplicatedStorage/BusinessEmpire/Format.lua` | Format | ModuleScript | ReplicatedStorage > BusinessEmpire |
| `src/ServerScriptService/BusinessEmpireServer/Main.server.lua` | Main | **Script** | ServerScriptService > BusinessEmpireServer |
| `src/ServerScriptService/BusinessEmpireServer/DataManager.lua` | DataManager | ModuleScript | ServerScriptService > BusinessEmpireServer |
| `src/ServerScriptService/BusinessEmpireServer/EconomyService.lua` | EconomyService | ModuleScript | ServerScriptService > BusinessEmpireServer |
| `src/ServerScriptService/BusinessEmpireServer/Security.lua` | Security | ModuleScript | ServerScriptService > BusinessEmpireServer |
| `src/StarterPlayer/StarterPlayerScripts/HUD.client.lua` | HUD | **LocalScript** | StarterPlayer > StarterPlayerScripts |

`.server.lua` = Script, `.client.lua` = LocalScript, `.lua` = ModuleScript. **En Studio el nombre va sin extensión** (ej. `Main`, no `Main.server.lua`).

Instrucciones paso a paso y pruebas: [docs/ETAPA_1.md](docs/ETAPA_1.md).
