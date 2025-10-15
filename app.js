const express = require('express')
    const mongoose = require('mongoose')
      const dotenv = require('dotenv')
const routes = require('./routes/index');

     dotenv.config()
const app = express()
       app.use(express.json())
app.use('/', routes)

        mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
         useUnifiedTopology: true
}).then(() => console.log('MongoDB connected'))
            .catch(err => console.log(err))
const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`Server running on port ${PORT}`))