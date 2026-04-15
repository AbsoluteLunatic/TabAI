const express = require("express");
const path = require("path");
const cors = require("cors");
const {config} = require("./secret");

require("./mongo");
const {routesInit} = require("./routes/config_route");
const { errorHandler } = require("./middleware");
const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname,"public")));
app.use(
  cors({
    origin: config.frontURI,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-api-key"],
  }),
)

routesInit(app);
app.use(errorHandler);

const port = process.env.PORT || "3001"

app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
  console.log(`Frontend URI configured: ${config.frontURI}`)
})
