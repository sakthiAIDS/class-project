const express = require("express")
const cors = require("cors")
const connectDB = require("./config/db")
const dotenv = require("dotenv")
const errorhandlingmiddleware = require("./middleware/errorhandlingmiddleware")
const ratelimit = require("./middleware/ratelimitmiddleware")


dotenv.config()
const userRoutes = require("./routes/userRoutes")
const authRoutes = require("./routes/authRoutes")
const taskRoutes = require("./routes/taskRoutes")
const teamRoutes = require("./routes/teamRoutes")
const invitationRoutes = require("./routes/invitationRoutes")
const projectRoutes = require("./routes/projectRoutes")
const limiter = require("./middleware/ratelimitmiddleware")
const app = express()
const allowedOrigins = [
  "http://localhost:5173",
  "https://class-project-kappa-snowy.vercel.app"
]
const corsOptions = {
   origin: function(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }
    return callback(new Error("Not allowed by CORS"))
   },
   methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
   allowedHeaders: ["Content-Type", "Authorization"]
}
app.use(cors(corsOptions))
app.use(express.json())
app.use(limiter)
app.use("/api/auth",limiter,authRoutes);
app.use("/api/users",limiter, userRoutes);
app.use("/api/tasks",limiter,taskRoutes);
app.use("/api/teams",limiter,teamRoutes);
app.use("/api/invitations",limiter,invitationRoutes);
app.use("/api/projects",limiter,projectRoutes);
app.use(errorhandlingmiddleware);

const startServer = async () => {
  try {
    await connectDB()
    app.listen(5001,()=>{
      console.log("Server is running on port 5001")
    })
  } catch (error) {
    console.error("MongoDB connection failed:", error.message)
    process.exit(1)
  }
}

startServer()