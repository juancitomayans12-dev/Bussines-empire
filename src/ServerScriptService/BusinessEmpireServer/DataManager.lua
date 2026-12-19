--[[
	DataManager (ModuleScript)
	Ubicación: ServerScriptService > BusinessEmpireServer > DataManager

	Carga y guarda los datos de cada jugador con DataStoreService.
	  * Reintentos al cargar.
	  * Si la carga FALLA, el jugador juega con datos nuevos pero esos
	    datos NO se guardan (así nunca se sobrescribe su progreso real).
	  * Autoguardado periódico, guardado al salir y al cerrar el servidor.
	  * Datos con versión y "reconciliación": si en futuras etapas se
	    añaden campos nuevos, los jugadores antiguos los reciben con su
	    valor por defecto automáticamente.

	Si DataStore no está disponible (por ejemplo, en un entorno de prueba
	sin acceso a las APIs), el juego sigue funcionando en modo "solo sesión".
]]

local DataStoreService = game:GetService("DataStoreService")
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage:WaitForChild("BusinessEmpire"):WaitForChild("Config"))

local DataManager = {}

-- Estructura de datos por defecto. Las etapas siguientes añadirán campos aquí.
local DEFAULT_DATA = {
	Version = Config.DATA_VERSION,
	Cash = Config.STARTING_CASH,
	TotalEarned = 0,
	TotalTaps = 0,
	LastOnline = 0,
	Upgrades = {},
	Stats = {
		PlayTimeSeconds = 0,
	},
}

local profiles = {} -- [player] = { Data = tabla, CanSave = bool, Key = string }

local store = nil
do
	local ok, result = pcall(function()
		return DataStoreService:GetDataStore(Config.DATA_STORE_NAME)
	end)
	if ok then
		store = result
	else
		warn("[DataManager] DataStore no disponible: " .. tostring(result))
	end
end

local function deepCopy(value)
	if type(value) ~= "table" then
		return value
	end
	local copy = {}
	for k, v in pairs(value) do
		copy[k] = deepCopy(v)
	end
	return copy
end

-- Añade los campos que falten sin tocar los existentes.
local function reconcile(data, template)
	for key, defaultValue in pairs(template) do
		if data[key] == nil then
			data[key] = deepCopy(defaultValue)
		elseif type(defaultValue) == "table" and type(data[key]) == "table" then
			reconcile(data[key], defaultValue)
		end
	end
	return data
end

local function keyFor(player)
	return "Player_" .. tostring(player.UserId)
end

function DataManager.IsDataStoreAvailable()
	return store ~= nil
end

-- Carga los datos (esta función espera/"yield"). Devuelve la tabla de datos o nil
-- si el jugador salió durante la carga.
function DataManager.Load(player)
	local key = keyFor(player)
	local loaded = nil
	local success = false

	if store then
		for attempt = 1, Config.LOAD_RETRIES do
			local ok, result = pcall(function()
				return store:GetAsync(key)
			end)
			if ok then
				loaded = result
				success = true
				break
			end
			warn(string.format("[DataManager] Error al cargar %s (intento %d): %s", player.Name, attempt, tostring(result)))
			task.wait(attempt * 2)
		end
	end

	if player.Parent == nil then
		return nil -- se fue mientras cargaba
	end

	local data
	if type(loaded) == "table" then
		data = reconcile(loaded, DEFAULT_DATA)
	else
		data = deepCopy(DEFAULT_DATA)
	end
	data.Version = Config.DATA_VERSION

	profiles[player] = {
		Data = data,
		CanSave = success, -- solo guardamos si la carga fue correcta
		Key = key,
	}

	return data, success
end

function DataManager.Get(player)
	local profile = profiles[player]
	return profile and profile.Data or nil
end

function DataManager.CanSave(player)
	local profile = profiles[player]
	return profile ~= nil and profile.CanSave
end

function DataManager.Save(player)
	local profile = profiles[player]
	if not profile or not profile.CanSave or not store then
		return false
	end

	profile.Data.LastOnline = os.time()
	local snapshot = deepCopy(profile.Data)

	local ok, err = pcall(function()
		store:UpdateAsync(profile.Key, function()
			return snapshot
		end)
	end)
	if not ok then
		warn(string.format("[DataManager] Error al guardar %s: %s", player.Name, tostring(err)))
	end
	return ok
end

-- Guarda y libera la memoria del jugador.
function DataManager.Release(player)
	if profiles[player] then
		DataManager.Save(player)
		profiles[player] = nil
	end
end

-- Autoguardado
task.spawn(function()
	while true do
		task.wait(Config.AUTOSAVE_SECONDS)
		for player in pairs(profiles) do
			task.spawn(DataManager.Save, player)
			task.wait(0.5) -- reparte las peticiones para no superar los límites
		end
	end
end)

-- Guardado al cerrar el servidor
game:BindToClose(function()
	local pending = 0
	for player in pairs(profiles) do
		pending += 1
		task.spawn(function()
			DataManager.Save(player)
			pending -= 1
		end)
	end
	local started = os.clock()
	while pending > 0 and os.clock() - started < 25 do
		task.wait(0.1)
	end
end)

Players.PlayerRemoving:Connect(function(player)
	DataManager.Release(player)
end)

return DataManager
