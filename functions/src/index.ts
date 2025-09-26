import * as functions from "firebase-functions";
import * as logger from "firebase-functions/logger";

// POST /reportError
export const reportError = functions.https.onRequest(async (req, res) => {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");

  const { message, stack, source, userAgent, time } = req.body ?? {};

  // Structured log → Cloud Logging → Error Reporting groups by "message"/stack
  logger.error("WebClientError", {
    message,
    stack,
    source,
    userAgent,
    time,
  });

  res.status(204).end();
});
