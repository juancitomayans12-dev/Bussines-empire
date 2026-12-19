--[[
	Main (Script)
	Ubicación: ServerScriptService > BusinessEmpireServer > Main

	Punto de entrada del servidor:
	  1. Crea los RemoteEvents/RemoteFunctions (no hace falta crearlos a mano).
	  2. Inicializa los servicios.
	  3. Carga los datos de cada jugador y prepara su economía.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local Shared = ReplicatedStorage:WaitForChild("BusinessEmpire")
local ServerFolder = script.Parent

local DataManager = require(ServerFolder:WaitForChild("DataManager"))
local Security = require(ServerFolder:WaitForChild("Security"))
local EconomyService = require(ServerFolder:WaitForChild("EconomyService"))

---------------------------------------------------------------------
-- 1. Remotes
---------------------------------------------------------------------
local REMOTE_EVENTS = { "Tap", "StateUpdate", "Notify" }
local REMOTE_FUNCTIONS = { "GetState" }

local remotesFolder = Shared:FindFirstChild("Remotes")
if not remotesFolder then
	remotesFolder = Instance.new("Folder")
	remotesFolder.Name = "Remotes"
	remotesFolder.Parent = Shared
end

local Remotes = {}
for _, name in ipairs(REMOTE_EVENTS) do
	local remote = remotesFolder:FindFirstChild(name) or Instance.new("RemoteEvent")
	remote.Name = name
	remote.Parent = remotesFolder
	Remotes[name] = remote
end
for _, name in ipairs(REMOTE_FUNCTIONS) do
	local remote = remotesFolder:FindFirstChild(name) or Instance.new("RemoteFunction")
	remote.Name = name
	remote.Parent = remotesFolder
	Remotes[name] = remote
end

---------------------------------------------------------------------
-- 2. Servicios
---------------------------------------------------------------------
EconomyService.Init(DataManager, Security, Remotes)

---------------------------------------------------------------------
-- 3. Jugadores
---------------------------------------------------------------------
local function onPlayerAdded(player)
	local data, loadedOk = DataManager.Load(player)
	if not data then
		return -- el jugador salió durante la carga
	end

	EconomyService.SetupPlayer(player, data)

	if not loadedOk then
		task.delay(2, function()
			if player.Parent then
				if DataManager.IsDataStoreAvailable() and not RunService:IsStudio() then
					EconomyService.Notify(player, "No se pudieron cargar tus datos. Esta partida NO se guardará. Vuelve a entrar más tarde.", "error")
				else
					EconomyService.Notify(player, "Modo prueba: el guardado no está disponible aquí.", "warning")
				end
			end
		end)
	end
end

Players.PlayerAdded:Connect(onPlayerAdded)
for _, player in ipairs(Players:GetPlayers()) do
	task.spawn(onPlayerAdded, player)
end

print("[BusinessEmpire] Servidor iniciado. DataStore disponible: " .. tostring(DataManager.IsDataStoreAvailable()))
