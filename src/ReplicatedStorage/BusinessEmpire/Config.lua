--[[
	Config (ModuleScript)
	Ubicación: ReplicatedStorage > BusinessEmpire > Config

	Valores de balance del juego. Lo leen el servidor y el cliente.
	El cliente SOLO lo usa para mostrar información: el servidor nunca
	confía en valores enviados por el cliente.
]]

local Config = {}

-- Guardado de datos
Config.DATA_STORE_NAME = "BusinessEmpire_Players_v1"
Config.DATA_VERSION = 1
Config.AUTOSAVE_SECONDS = 60
Config.LOAD_RETRIES = 3

-- Economía base
Config.STARTING_CASH = 100
Config.BASE_INCOME_PER_SECOND = 1 -- ingreso pasivo del primer negocio
Config.BASE_TAP_VALUE = 1 -- dinero por cada toque en "TRABAJAR"
Config.INCOME_TICK_SECONDS = 1
Config.MAX_CASH = 1e15 -- tope de seguridad

-- Ganancias offline (mientras el jugador no está conectado)
Config.OFFLINE_MAX_SECONDS = 2 * 60 * 60 -- máximo 2 horas
Config.OFFLINE_RATE = 0.5 -- 50 % del ingreso normal

-- Protección contra exploits
Config.MAX_TAPS_PER_SECOND = 8 -- toques permitidos por segundo
Config.TAP_BURST = 12 -- ráfaga máxima tolerada
Config.MAX_VIOLATIONS_BEFORE_KICK = 300 -- violaciones de límite antes de expulsar

return Config
