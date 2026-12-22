local logger = require("logger")
local millennium = require("millennium")

local function on_load()
    millennium.ready()
    pcall(function()
        logger:info("[Hide What's New] Plugin loaded (Millennium " .. tostring(millennium.version()) .. ")")
    end)
end

local function on_unload()
end

return {
    on_load = on_load,
    on_unload = on_unload,
}
