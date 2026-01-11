require('dotenv').config()

const express = require('express')
const cors = require('cors')
require('./config/db')
const route = require('./router/route')

const tailorConnectServer = express()


tailorConnectServer.use(cors())
tailorConnectServer.use(express.json())
tailorConnectServer.use(route)

const PORT = 3000 || process.env.PORT

tailorConnectServer.get('/', (req,res)=>{
    res.send("Welcome to the tailor connect server")
})

tailorConnectServer.listen(PORT, () => {
  console.log(`Tailor Connect server running on port ${PORT}`);
});