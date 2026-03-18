const mineflayer = require('mineflayer')
const http = require('http')

const HOST = 'search-sk.gl.joinmc.link'
const PORT = 25565
const USERNAME = 'tahim1911'
const VERSION = '1.21.11'
const TP_COORDS = { x: 120, y: 246, z: -1942 }

http.createServer((req, res) => {
  res.writeHead(200)
  res.end('Bot is running')
}).listen(process.env.PORT || 3000)

let bot
let reconnecting = false

function createBot() {
  if (reconnecting) return
  reconnecting = true

  bot = mineflayer.createBot({
    host: HOST,
    port: PORT,
    username: USERNAME,
    version: VERSION,
    auth: 'offline'
  })

  bot.on('spawn', () => {
    reconnecting = false
    console.log('[BOT] Spawned. Waiting 3s then TPing...')
    setTimeout(() => {
      bot.chat(`/tp ${USERNAME} ${TP_COORDS.x} ${TP_COORDS.y} ${TP_COORDS.z}`)
      console.log('[BOT] TP sent')
    }, 3000)
  })

  bot.on('respawn', () => {
    console.log('[BOT] Respawned. TPing...')
    setTimeout(() => {
      bot.chat(`/tp ${USERNAME} ${TP_COORDS.x} ${TP_COORDS.y} ${TP_COORDS.z}`)
    }, 3000)
  })

  bot.on('death', () => {
    console.log('[BOT] Died. Respawning...')
    setTimeout(() => bot.respawn(), 1000)
  })

  bot.on('error', (err) => {
    console.error('[BOT] Error:', err.message)
  })

  bot.on('end', (reason) => {
    console.log('[BOT] Disconnected:', reason, '— Reconnecting in 20s...')
    reconnecting = false
    setTimeout(createBot, 20000)
  })

  bot.on('kicked', (reason) => {
    console.log('[BOT] Kicked:', reason)
    const isDuplicate = JSON.stringify(reason).includes('duplicate_login')
    const delay = isDuplicate ? 30000 : 20000
    console.log(`[BOT] Reconnecting in ${delay / 1000}s...`)
    reconnecting = false
    setTimeout(createBot, delay)
  })
}

createBot()
