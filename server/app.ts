const express = require("express");
const { registerRoutes } = require("./routes");
const { initDb } = require("./storage/sqlite");
const { getSession } = require("./replitAuth");

(async () => {
  await initDb();

  const app = express();
  app.use(express.json());
  
  // Add session middleware
  app.use(getSession());

  await registerRoutes(app);

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
})();
