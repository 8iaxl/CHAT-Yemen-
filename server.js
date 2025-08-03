const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const db = new sqlite3.Database('chatapp.db');
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('..')); // serve frontend files

db.serialize(()=>{
  db.run("CREATE TABLE IF NOT EXISTS users(username TEXT PRIMARY KEY, password TEXT)");
  db.run("CREATE TABLE IF NOT EXISTS messages(from_user TEXT, to_user TEXT, text TEXT, time TEXT)");
});

app.post('/api/signup',(req,res)=>{
  const {username,password} = req.body;
  db.run("INSERT INTO users(username,password) VALUES(?,?)",[username,password], function(err){
    if(err) return res.json({success:false, message:'الاسم مستخدم بالفعل'});
    res.json({success:true, user:{username}});
  });
});

app.post('/api/login',(req,res)=>{
  const {username,password} = req.body;
  db.get("SELECT * FROM users WHERE username=? AND password=?",[username,password],(err,row)=>{
    if(row) res.json({success:true, user:{username}});
    else res.json({success:false, message:'بيانات غير صحيحة'});
  });
});

app.get('/api/users',(req,res)=>{
  db.all("SELECT username FROM users",[],(err,rows)=>res.json(rows));
});

app.get('/api/messages',(req,res)=>{
  const {from,to} = req.query;
  db.all(`SELECT * FROM messages WHERE (from_user=? AND to_user=?) OR (from_user=? AND to_user=?) ORDER BY rowid`,
    [from,to,to,from],(err,rows)=>res.json(rows));
});

app.post('/api/message',(req,res)=>{
  const {from,to,text} = req.body;
  const time = new Date().toISOString();
  db.run("INSERT INTO messages(from_user,to_user,text,time) VALUES(?,?,?,?)",[from,to,text,time],
    ()=>res.json({success:true}));
});

app.listen(process.env.PORT || 3000,()=>console.log("🟢 طالع الشات"));