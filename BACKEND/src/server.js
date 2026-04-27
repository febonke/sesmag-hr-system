require('dotenv').config();
const dotenv = require("dotenv");
dotenv.config();

const app = require("./app");

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
