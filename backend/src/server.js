import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

/**

* ==========================================================
* DATABASE CONNECTION
* ==========================================================
  */

connectDB();

/**

* ==========================================================
* SERVER CONFIGURATION
* ==========================================================
  */

const PORT = process.env.PORT || 5000;

/**

* ==========================================================
* START SERVER
* ==========================================================
  */

// Meeting job (24h / 1h / 5m reminders, class-started alerts, ended status) — every 5 minutes
import("./services/notification.service.js").then(({ sendDueReminders }) => {
  setInterval(() => sendDueReminders().catch(() => {}), 5 * 60 * 1000);
});

const server = app.listen(PORT, () => {
console.log(`🚀 Server running on port ${PORT}`);
console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
});

/**

* ==========================================================
* GRACEFUL SHUTDOWN
* ==========================================================
  */

process.on("SIGTERM", () => {
console.log("SIGTERM received. Shutting down gracefully...");

server.close(() => {
console.log("Process terminated");
});
});

process.on("SIGINT", () => {
console.log("\nSIGINT received. Shutting down gracefully...");

server.close(() => {
console.log("Process terminated");
});
});
