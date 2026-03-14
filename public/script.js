const socket = io()

function register(){

let username=document.getElementById("username").value
let password=document.getElementById("password").value

fetch("/register",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({username,password})
})
.then(res=>res.text())
.then(data=>alert(data))

}

function login(){

let username=document.getElementById("username").value
let password=document.getElementById("password").value

fetch("/login",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({username,password})
})
.then(res=>res.json())
.then(data=>{

if(data.success){

localStorage.setItem("username",username)
window.location="chat.html"

}else{

alert("Login failed")

}

})

}

function send(){

let msg=document.getElementById("message").value
let username=localStorage.getItem("username")

socket.emit("chat message",{username,message:msg})

document.getElementById("message").value=""

}

socket.on("chat message",(data)=>{

let li=document.createElement("li")
li.textContent=data.username+" : "+data.message

document.getElementById("messages").appendChild(li)

})