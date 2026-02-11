import express from "express";
import cors from "cors";
import analyzeRoute from "./routes/analyze.route.js";

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 THIS LINE IS THE KEY
app.use("/api", analyzeRoute);

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
