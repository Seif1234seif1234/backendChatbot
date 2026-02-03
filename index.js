const express = require("express");
const session = require('express-session');
const cookieParser = require("cookie-parser");
const http = require("http");
const cors = require("cors");
const bodyParser = require("body-parser");
const app = express();
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'SEIFseifPPO',       // Change this to a strong secret in production
  resave: false,               // Don't save session if unmodified
  saveUninitialized: true,     // Save new sessions
  cookie: { maxAge: 60000 }    // Session expires in 1 minute
}));
app.use(bodyParser.json());
const userRoutes = require("./routes/back.route.js");
app.use("/api", userRoutes);


app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
