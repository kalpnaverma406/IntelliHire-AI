import'dotenv/config';
//import dotenv from"dotenv";
//dotenv.config();
import express from"express"
import connectDb from"./config/connectDb.js";
import cookieParser from "cookie-parser";

import cors from "cors"
import authRouter from "./routes/auth.route.js";
import userRouter from "./routes/user.route.js";
import interviewRouter from './routes/interview.route.js';
//import interviewRoutes from "./routes/interview.js";
//console.log("API KEY:",process.env.OPENAI_API_KEY);

 const app = express()
const allowedOrigins = (process.env.CLIENT_URLS ||
  "http://localhost:5173,http://127.0.0.1:5173,https://intellihire-ai-client.onrender.com")
  .split(",").map(o=>o.trim().replace(/\/+$/,"")).filter(Boolean)

app.use(cors({
  origin:(origin,callback)=>{
    // allow same-origin / tools without an Origin header and whitelisted frontends
    if(!origin || allowedOrigins.includes(origin)) return callback(null,true)
    return callback(new Error(`CORS blocked for origin ${origin}`))
  },
  credentials:true
}))


  app.use(express.json())
  app.use(cookieParser())
  

  app.use("/api/auth",authRouter)
  app.use("/api/user", userRouter)
  app.use("/api/interview" , interviewRouter)

  
  const PORT= process.env.PORT || 8000
  app.listen(PORT,()=>{
    console.log(`server running on port ${PORT}`)
    connectDb()
  })
  
