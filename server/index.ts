import "dotenv/config";
import { app, serveClient } from "./app";

// Production/self-hosted: serve the built client from dist/public.
serveClient(app);

const port = Number(process.env.PORT || 3000);
app.listen(port, "0.0.0.0", () => {
  console.log(`ZEOLF server listening on http://0.0.0.0:${port}`);
});
