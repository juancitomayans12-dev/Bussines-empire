--[[
	Security (ModuleScript)
	Ubicación: ServerScriptService > BusinessEmpireServer > Security

	Protección básica contra exploits:
	  * Límite de frecuencia por jugador y por acción (token bucket).
	  * Validación de tipos de los argumentos que llegan del cliente.
	  * Conteo de violaciones y expulsión si alguien inunda los remotes.

	Regla de oro: el cliente solo PIDE acciones. El servidor calcula
	precios, ganancias y resultados. Nunca se acepta una cantidad de
	dinero enviada por el cliente.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Config = require(ReplicatedStorage:WaitForChild("BusinessEmpire"):WaitForChild("Config"))

local Security = {}

local buckets = {} -- [player] = { [action] = { tokens, last } }
local violations = {} -- [player] = number

function Security.IsFiniteNumber(value)
	return type(value) == "number" and value == value and value ~= math.huge and value ~= -math.huge
end

function Security.IsValidString(value, maxLength)
	return type(value) == "string" and #value > 0 and #value <= (maxLength or 50)
end

-- Devuelve true si la acción está permitida.
-- ratePerSecond: recarga de fichas por segundo. burst: fichas máximas.
function Security.CheckRate(player, action, ratePerSecond, burst)
	local playerBuckets = buckets[player]
	if not playerBuckets then
		playerBuckets = {}
		buckets[player] = playerBuckets
	end

	local now = os.clock()
	local bucket = playerBuckets[action]
	if not bucket then
		bucket = { tokens = burst, last = now }
		playerBuckets[action] = bucket
	end

	bucket.tokens = math.min(burst, bucket.tokens + (now - bucket.last) * ratePerSecond)
	bucket.last = now

	if bucket.tokens >= 1 then
		bucket.tokens -= 1
		return true
	end

	Security.RegisterViolation(player, "rate:" .. action)
	return false
end

function Security.RegisterViolation(player, reason)
	local count = (violations[player] or 0) + 1
	violations[player] = count

	if count == 50 or count % 100 == 0 then
		warn(string.format("[Security] %s (%d) violaciones=%d último=%s", player.Name, player.UserId, count, tostring(reason)))
	end

	if count >= Config.MAX_VIOLATIONS_BEFORE_KICK then
		player:Kick("Actividad sospechosa detectada. Vuelve a entrar.")
	end
end

-- Las violaciones se reducen con el tiempo para no castigar picos de lag.
task.spawn(function()
	while true do
		task.wait(60)
		for player, count in pairs(violations) do
			violations[player] = math.floor(count / 2)
		end
	end
end)

Players.PlayerRemoving:Connect(function(player)
	buckets[player] = nil
	violations[player] = nil
end)

return Security
