import "dotenv/config";
import { app } from "./app";

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`ZEOLF API running on http://0.0.0.0:${port}`);
});
