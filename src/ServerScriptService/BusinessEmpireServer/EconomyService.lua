--[[
	EconomyService (ModuleScript)
	Ubicación: ServerScriptService > BusinessEmpireServer > EconomyService

	Sistema económico (autoritativo del servidor):
	  * Dinero (Cash), ingreso pasivo por segundo y toques para trabajar.
	  * AddCash / SpendCash: únicas funciones que cambian el dinero.
	  * Fuentes de ingreso y multiplicadores registrables: las etapas
	    siguientes (empleados, oficinas, expansión) se conectan aquí sin
	    modificar este archivo.
	  * Ganancias offline limitadas.
	  * leaderstats para la tabla de jugadores de Roblox.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("BusinessEmpire")
local Config = require(Shared:WaitForChild("Config"))
local Format = require(Shared:WaitForChild("Format"))

local EconomyService = {}

local DataManager = nil
local Security = nil
local Remotes = nil

local incomeSources = {} -- [nombre] = function(player, data) -> número por segundo
local incomeMultipliers = {} -- [nombre] = function(player, data) -> multiplicador (1 = sin efecto)
local tapMultipliers = {} -- [nombre] = function(player, data) -> multiplicador del toque
local activePlayers = {} -- [player] = true cuando su economía está lista

---------------------------------------------------------------------
-- Registro de fuentes (lo usarán empleados, mejoras, oficinas, etc.)
---------------------------------------------------------------------
function EconomyService.RegisterIncomeSource(name, fn)
	incomeSources[name] = fn
end

function EconomyService.RegisterIncomeMultiplier(name, fn)
	incomeMultipliers[name] = fn
end

function EconomyService.RegisterTapMultiplier(name, fn)
	tapMultipliers[name] = fn
end

local function safeCall(fn, player, data, fallback)
	local ok, result = pcall(fn, player, data)
	if ok and Security.IsFiniteNumber(result) and result >= 0 then
		return result
	end
	if not ok then
		warn("[EconomyService] Error en fuente/multiplicador: " .. tostring(result))
	end
	return fallback
end

---------------------------------------------------------------------
-- Cálculos
---------------------------------------------------------------------
function EconomyService.GetIncomePerSecond(player)
	local data = DataManager.Get(player)
	if not data then
		return 0
	end

	local base = Config.BASE_INCOME_PER_SECOND
	for _, fn in pairs(incomeSources) do
		base += safeCall(fn, player, data, 0)
	end

	local multiplier = 1
	for _, fn in pairs(incomeMultipliers) do
		multiplier *= safeCall(fn, player, data, 1)
	end

	return base * multiplier
end

function EconomyService.GetTapValue(player)
	local data = DataManager.Get(player)
	if not data then
		return 0
	end
	local value = Config.BASE_TAP_VALUE
	for _, fn in pairs(tapMultipliers) do
		value *= safeCall(fn, player, data, 1)
	end
	return value
end

function EconomyService.GetCash(player)
	local data = DataManager.Get(player)
	return data and data.Cash or 0
end

---------------------------------------------------------------------
-- Cambios de dinero (solo desde el servidor)
---------------------------------------------------------------------
local function updateLeaderstats(player, data)
	local leaderstats = player:FindFirstChild("leaderstats")
	local cashValue = leaderstats and leaderstats:FindFirstChild("Dinero")
	if cashValue then
		cashValue.Value = math.floor(data.Cash)
	end
end

function EconomyService.AddCash(player, amount, reason)
	local data = DataManager.Get(player)
	if not data or not Security.IsFiniteNumber(amount) or amount <= 0 then
		return false
	end
	data.Cash = math.min(Config.MAX_CASH, data.Cash + amount)
	data.TotalEarned += amount
	updateLeaderstats(player, data)
	return true
end

-- Devuelve true si se pudo pagar.
function EconomyService.SpendCash(player, amount, reason)
	local data = DataManager.Get(player)
	if not data or not Security.IsFiniteNumber(amount) or amount < 0 then
		return false
	end
	if data.Cash < amount then
		return false
	end
	data.Cash -= amount
	updateLeaderstats(player, data)
	return true
end

function EconomyService.GetState(player)
	local data = DataManager.Get(player)
	if not data then
		return nil
	end
	return {
		Cash = data.Cash,
		IncomePerSecond = EconomyService.GetIncomePerSecond(player),
		TapValue = EconomyService.GetTapValue(player),
		TotalEarned = data.TotalEarned,
		CanSave = DataManager.CanSave(player),
	}
end

function EconomyService.PushState(player)
	local state = EconomyService.GetState(player)
	if state then
		Remotes.StateUpdate:FireClient(player, state)
	end
end

function EconomyService.Notify(player, message, kind)
	Remotes.Notify:FireClient(player, message, kind or "info")
end

---------------------------------------------------------------------
-- Preparación de cada jugador
---------------------------------------------------------------------
function EconomyService.SetupPlayer(player, data)
	local leaderstats = Instance.new("Folder")
	leaderstats.Name = "leaderstats"
	local cashValue = Instance.new("NumberValue")
	cashValue.Name = "Dinero"
	cashValue.Value = math.floor(data.Cash)
	cashValue.Parent = leaderstats
	leaderstats.Parent = player

	-- Ganancias offline
	if data.LastOnline and data.LastOnline > 0 then
		local away = math.clamp(os.time() - data.LastOnline, 0, Config.OFFLINE_MAX_SECONDS)
		if away >= 60 then
			local earned = math.floor(EconomyService.GetIncomePerSecond(player) * away * Config.OFFLINE_RATE)
			if earned > 0 then
				EconomyService.AddCash(player, earned, "offline")
				task.delay(3, function()
					if player.Parent then
						EconomyService.Notify(player, "Mientras no estabas ganaste " .. Format.money(earned) .. " (" .. Format.time(away) .. ")", "success")
					end
				end)
			end
		end
	end

	activePlayers[player] = true
	EconomyService.PushState(player)
end

---------------------------------------------------------------------
-- Inicialización
---------------------------------------------------------------------
function EconomyService.Init(dataManager, security, remotes)
	DataManager = dataManager
	Security = security
	Remotes = remotes

	-- Toque en "TRABAJAR": el cliente solo avisa; el servidor decide cuánto se gana.
	Remotes.Tap.OnServerEvent:Connect(function(player)
		if not activePlayers[player] then
			return
		end
		if not Security.CheckRate(player, "Tap", Config.MAX_TAPS_PER_SECOND, Config.TAP_BURST) then
			return
		end
		local data = DataManager.Get(player)
		if data then
			data.TotalTaps += 1
			EconomyService.AddCash(player, EconomyService.GetTapValue(player), "tap")
		end
	end)

	Remotes.GetState.OnServerInvoke = function(player)
		if not Security.CheckRate(player, "GetState", 2, 5) then
			return nil
		end
		return EconomyService.GetState(player)
	end

	Players.PlayerRemoving:Connect(function(player)
		activePlayers[player] = nil
	end)

	-- Bucle de ingreso pasivo
	task.spawn(function()
		local last = os.clock()
		while true do
			task.wait(Config.INCOME_TICK_SECONDS)
			local now = os.clock()
			local dt = math.min(now - last, 5) -- evita saltos enormes tras una pausa
			last = now
			for player in pairs(activePlayers) do
				local data = DataManager.Get(player)
				if data then
					local income = EconomyService.GetIncomePerSecond(player) * dt
					if income > 0 then
						EconomyService.AddCash(player, income, "passive")
					end
					data.Stats.PlayTimeSeconds += dt
					EconomyService.PushState(player)
				end
			end
		end
	end)
end

return EconomyService
