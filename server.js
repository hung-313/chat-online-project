const express = require("express")
const http = require("http")
const socketio = require("socket.io")
const sql = require("mssql")
const cors = require("cors")

const app = express()
const server = http.createServer(app)
const io = socketio(server)

app.use(cors())
app.use(express.json())
app.use(express.static("public"))

const config = {
    server: "DESKTOP-DGRPURF",
    database: "chatapp",
    options:{
        trustServerCertificate:true
    },
    authentication:{
        type:"default"
    }
}

let pool

sql.connect(config)
.then(p=>{
    pool = p
    console.log("Connected SQL Server")
})
.catch(err=>console.log(err))

// REGISTER
app.post("/register",async(req,res)=>{

let {username,password}=req.body

await pool.request()
.input("username",sql.NVarChar,username)
.input("password",sql.NVarChar,password)
.query("INSERT INTO users(username,password) VALUES(@username,@password)")

res.send("Register success")

})

// LOGIN
app.post("/login",async(req,res)=>{

let {username,password}=req.body

let result=await pool.request()
.input("username",sql.NVarChar,username)
.input("password",sql.NVarChar,password)
.query("SELECT * FROM users WHERE username=@username AND password=@password")

if(result.recordset.length>0){

res.json({success:true})

}else{

res.json({success:false})

}

})

// GET USERS
app.get("/users",async(req,res)=>{

let result=await pool.request()
.query("SELECT * FROM users")

res.json(result.recordset)

})

// DELETE USER
app.delete("/user/:id",async(req,res)=>{

let id=req.params.id

await pool.request()
.input("id",sql.Int,id)
.query("DELETE FROM users WHERE id=@id")

res.send("Deleted")

})

// SOCKET CHAT
io.on("connection",(socket)=>{

console.log("User connected")

socket.on("chat message",async(data)=>{

await pool.request()
.input("username",sql.NVarChar,data.username)
.input("message",sql.NVarChar,data.message)
.query("INSERT INTO messages(username,message) VALUES(@username,@message)")

io.emit("chat message",data)

})

})

server.listen(3000,()=>{

console.log("Server running http://localhost:3000")

})