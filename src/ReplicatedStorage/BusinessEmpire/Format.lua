--[[
	Format (ModuleScript)
	Ubicación: ReplicatedStorage > BusinessEmpire > Format

	Funciones para mostrar números de forma legible: 1500 -> "$1.5K".
]]

local Format = {}

local SUFFIXES = { "", "K", "M", "B", "T", "Qa", "Qi" }

local function trimDecimals(text)
	-- "1.50" -> "1.5", "2.00" -> "2"
	local result = string.gsub(text, "0+$", "")
	result = string.gsub(result, "%.$", "")
	return result
end

function Format.number(value)
	local n = tonumber(value) or 0
	if n ~= n then
		return "0" -- NaN
	end
	local negative = n < 0
	n = math.abs(n)

	local index = 1
	while n >= 1000 and index < #SUFFIXES do
		n = n / 1000
		index += 1
	end

	local text
	if index == 1 then
		text = tostring(math.floor(n))
	else
		text = trimDecimals(string.format("%.2f", n)) .. SUFFIXES[index]
	end

	if negative then
		text = "-" .. text
	end
	return text
end

function Format.money(value)
	local n = tonumber(value) or 0
	if n < 0 then
		return "-$" .. Format.number(-n)
	end
	return "$" .. Format.number(n)
end

function Format.time(seconds)
	local s = math.max(0, math.floor(tonumber(seconds) or 0))
	local hours = math.floor(s / 3600)
	local minutes = math.floor((s % 3600) / 60)
	local secs = s % 60
	if hours > 0 then
		return string.format("%dh %02dm", hours, minutes)
	elseif minutes > 0 then
		return string.format("%dm %02ds", minutes, secs)
	end
	return string.format("%ds", secs)
end

return Format
