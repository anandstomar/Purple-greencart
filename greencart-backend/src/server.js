require('dotenv').config()
const app = require('./app')
const connectDB = require('./config/db')
const loadData = require('./utils/loadData')

const PORT = process.env.PORT || 4000

async function start() {
  await connectDB(process.env.MONGODB_URI)
  await loadData()
  app.listen(PORT, () => console.log(`Server running on ${PORT}`))
}

start().catch(err => { console.error(err); process.exit(1) })

