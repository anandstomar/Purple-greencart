const mongoose = require('mongoose')
mongoose.set('strictQuery', true);

async function connectDB(uri) {
  await mongoose.connect(uri, {
    dbName: 'greencart'
  })
  console.log('MongoDB connected')
}

module.exports = connectDB


