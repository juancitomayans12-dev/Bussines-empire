--[[
	HUD (LocalScript)
	Ubicación: StarterPlayer > StarterPlayerScripts > HUD

	Interfaz de la Etapa 1, creada por código (no hay que diseñar
	ScreenGuis a mano en el móvil):
	  * Panel de dinero e ingreso por segundo.
	  * Botón grande "TRABAJAR".
	  * Notificaciones.

	El cliente solo MUESTRA datos y envía peticiones. El dinero real
	está en el servidor; aquí el contador se anima entre actualizaciones.
]]

local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local TweenService = game:GetService("TweenService")

local player = Players.LocalPlayer
local Shared = ReplicatedStorage:WaitForChild("BusinessEmpire")
local Format = require(Shared:WaitForChild("Format"))
local Remotes = Shared:WaitForChild("Remotes")

local TapRemote = Remotes:WaitForChild("Tap")
local StateUpdate = Remotes:WaitForChild("StateUpdate")
local NotifyRemote = Remotes:WaitForChild("Notify")
local GetState = Remotes:WaitForChild("GetState")

---------------------------------------------------------------------
-- Utilidades de UI
---------------------------------------------------------------------
local COLORS = {
	Background = Color3.fromRGB(20, 24, 38),
	Panel = Color3.fromRGB(32, 38, 58),
	Gold = Color3.fromRGB(255, 200, 60),
	Green = Color3.fromRGB(70, 200, 110),
	Red = Color3.fromRGB(220, 70, 70),
	Orange = Color3.fromRGB(235, 150, 50),
	Text = Color3.fromRGB(240, 240, 240),
}

local function make(className, props, parent)
	local obj = Instance.new(className)
	for k, v in pairs(props) do
		obj[k] = v
	end
	obj.Parent = parent
	return obj
end

local function corner(parent, radius)
	make("UICorner", { CornerRadius = UDim.new(0, radius or 12) }, parent)
end

local function label(props, parent)
	local base = {
		BackgroundTransparency = 1,
		TextColor3 = COLORS.Text,
		Font = Enum.Font.GothamBold,
		TextScaled = true,
	}
	for k, v in pairs(props) do
		base[k] = v
	end
	local lbl = make("TextLabel", base, parent)
	make("UITextSizeConstraint", { MaxTextSize = 40, MinTextSize = 10 }, lbl)
	return lbl
end

---------------------------------------------------------------------
-- Construcción de la interfaz
---------------------------------------------------------------------
local screenGui = make("ScreenGui", {
	Name = "BusinessEmpireHUD",
	ResetOnSpawn = false,
	IgnoreGuiInset = false,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
}, player:WaitForChild("PlayerGui"))

-- Panel superior de dinero
local moneyPanel = make("Frame", {
	Name = "MoneyPanel",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0.02, 0),
	Size = UDim2.new(0.5, 0, 0.13, 0),
	BackgroundColor3 = COLORS.Panel,
	BackgroundTransparency = 0.1,
}, screenGui)
corner(moneyPanel, 14)
make("UISizeConstraint", { MaxSize = Vector2.new(420, 110), MinSize = Vector2.new(200, 60) }, moneyPanel)

local cashLabel = label({
	Name = "Cash",
	Size = UDim2.new(1, -16, 0.6, 0),
	Position = UDim2.new(0, 8, 0.05, 0),
	TextColor3 = COLORS.Gold,
	Text = "$0",
}, moneyPanel)

local incomeLabel = label({
	Name = "Income",
	Size = UDim2.new(1, -16, 0.3, 0),
	Position = UDim2.new(0, 8, 0.65, 0),
	TextColor3 = COLORS.Green,
	Font = Enum.Font.Gotham,
	Text = "+$0/s",
}, moneyPanel)

-- Botón TRABAJAR (abajo, cómodo para el pulgar en móvil)
local workButton = make("TextButton", {
	Name = "WorkButton",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 0.95, 0),
	Size = UDim2.new(0.35, 0, 0.14, 0),
	BackgroundColor3 = COLORS.Green,
	TextColor3 = Color3.new(1, 1, 1),
	Font = Enum.Font.GothamBlack,
	TextScaled = true,
	Text = "TRABAJAR",
	AutoButtonColor = true,
}, screenGui)
corner(workButton, 18)
make("UISizeConstraint", { MaxSize = Vector2.new(320, 110), MinSize = Vector2.new(150, 55) }, workButton)
make("UITextSizeConstraint", { MaxTextSize = 36 }, workButton)
make("UIPadding", {
	PaddingTop = UDim.new(0.15, 0),
	PaddingBottom = UDim.new(0.15, 0),
}, workButton)

-- Contenedor de notificaciones
local notifyHolder = make("Frame", {
	Name = "Notifications",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0.17, 0),
	Size = UDim2.new(0.7, 0, 0.3, 0),
	BackgroundTransparency = 1,
}, screenGui)
make("UIListLayout", {
	Padding = UDim.new(0, 6),
	HorizontalAlignment = Enum.HorizontalAlignment.Center,
	SortOrder = Enum.SortOrder.LayoutOrder,
}, notifyHolder)

---------------------------------------------------------------------
-- Estado y animación del contador
---------------------------------------------------------------------
local serverCash = 0
local incomePerSecond = 0
local tapValue = 1
local lastUpdate = os.clock()
local localBonus = 0 -- toques todavía no confirmados por el servidor

local function applyState(state)
	if type(state) ~= "table" then
		return
	end
	serverCash = tonumber(state.Cash) or serverCash
	incomePerSecond = tonumber(state.IncomePerSecond) or incomePerSecond
	tapValue = tonumber(state.TapValue) or tapValue
	lastUpdate = os.clock()
	localBonus = 0
	incomeLabel.Text = "+" .. Format.money(incomePerSecond) .. "/s"
end

StateUpdate.OnClientEvent:Connect(applyState)

task.spawn(function()
	local ok, state = pcall(function()
		return GetState:InvokeServer()
	end)
	if ok then
		applyState(state)
	end
end)

RunService.RenderStepped:Connect(function()
	local elapsed = math.min(os.clock() - lastUpdate, 2)
	local shown = serverCash + localBonus + incomePerSecond * elapsed
	cashLabel.Text = Format.money(shown)
end)

---------------------------------------------------------------------
-- Botón TRABAJAR
---------------------------------------------------------------------
local MIN_TAP_INTERVAL = 1 / 8 -- igual que Config.MAX_TAPS_PER_SECOND
local lastTap = 0

local pressTween = TweenService:Create(workButton, TweenInfo.new(0.06), { Size = UDim2.new(0.33, 0, 0.13, 0) })
local releaseTween = TweenService:Create(workButton, TweenInfo.new(0.08), { Size = UDim2.new(0.35, 0, 0.14, 0) })

local function floatingText(text)
	local pop = label({
		Text = text,
		TextColor3 = COLORS.Gold,
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5 + (math.random() - 0.5) * 0.2, 0, 0.8, 0),
		Size = UDim2.new(0.2, 0, 0.05, 0),
	}, screenGui)
	local tween = TweenService:Create(pop, TweenInfo.new(0.7), {
		Position = pop.Position - UDim2.new(0, 0, 0.12, 0),
		TextTransparency = 1,
	})
	tween:Play()
	tween.Completed:Connect(function()
		pop:Destroy()
	end)
end

workButton.Activated:Connect(function()
	local now = os.clock()
	if now - lastTap < MIN_TAP_INTERVAL then
		return
	end
	lastTap = now
	TapRemote:FireServer()
	localBonus += tapValue
	floatingText("+" .. Format.money(tapValue))
	pressTween:Play()
	task.delay(0.06, function()
		releaseTween:Play()
	end)
end)

---------------------------------------------------------------------
-- Notificaciones
---------------------------------------------------------------------
local KIND_COLORS = {
	info = COLORS.Panel,
	success = COLORS.Green,
	warning = COLORS.Orange,
	error = COLORS.Red,
}

local function showNotification(message, kind)
	if type(message) ~= "string" then
		return
	end
	local box = make("TextLabel", {
		Size = UDim2.new(1, 0, 0, 44),
		BackgroundColor3 = KIND_COLORS[kind] or COLORS.Panel,
		TextColor3 = Color3.new(1, 1, 1),
		Font = Enum.Font.GothamBold,
		TextWrapped = true,
		TextScaled = true,
		Text = message,
	}, notifyHolder)
	corner(box, 10)
	make("UITextSizeConstraint", { MaxTextSize = 20 }, box)
	make("UIPadding", {
		PaddingLeft = UDim.new(0, 8),
		PaddingRight = UDim.new(0, 8),
	}, box)

	task.delay(5, function()
		local fade = TweenService:Create(box, TweenInfo.new(0.4), { BackgroundTransparency = 1, TextTransparency = 1 })
		fade:Play()
		fade.Completed:Wait()
		box:Destroy()
	end)
end

NotifyRemote.OnClientEvent:Connect(showNotification)
