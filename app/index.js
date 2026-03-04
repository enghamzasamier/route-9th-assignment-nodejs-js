import 'dotenv/config'
import express from 'express'
import { accountHandlers, memoHandlers } from './modules/index.js'
import { initializeDatabase } from './DB/index.js'

const app = express()
const SERVICE_PORT = process.env.PORT || 3000

app.use(express.json())

initializeDatabase()

app.use('/accounts', accountHandlers)
app.use('/memos', memoHandlers)

app.listen(SERVICE_PORT, () => {
  console.log(`Application active on http://localhost:${SERVICE_PORT}`)
})
