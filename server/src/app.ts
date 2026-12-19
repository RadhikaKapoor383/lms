import express, { NextFunction, Request, Response } from "express";
export const app = express();
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
dotenv.config();

import { ErrorMiddleware } from "./middleware/error";
import mongoose from "mongoose";
import { redis } from "./utils/redis";
import { buildHealth, healthStatusCode, isMongoConnected, withTimeout } from "./utils/health";
import userRouter from "./modules/user/user.route";
import courseRouter from "./modules/course/course.route";
import orderRouter from "./modules/enrollment/order.route";
import notificationRouter from "./modules/notification/notification.route";
import analyticsRouter from "./modules/analytics/analytics.route";
import layoutRouter from "./modules/course/layout.route";
import announcementRouter from "./modules/notification/announcement.route";
import auditLogRouter from "./modules/admin/auditLog.route";
import enrollmentRouter from "./modules/enrollment/enrollment.route";
import categoryRouter from "./modules/course/category.route";
import departmentRouter from "./modules/course/department.route";
import permissionsRouter from "./modules/permissions/permissions.route";
import videoRouter from "./modules/content/video.route";
import assignmentRouter from "./modules/assignment/assignment.route";
import quizRouter from "./modules/quiz/quiz.route";
import certificateRouter from "./modules/certificate/certificate.route";
import discussionRouter from "./modules/community/discussion.route";
import reviewRouter from "./modules/community/review.route";
import settingsRouter from "./modules/admin/settings.route";
import reportRouter from "./modules/community/report.route";
import adminManagementRouter from "./modules/admin/adminManagement.route";
import dashboardRouter from "./modules/analytics/dashboard.route";
import materialRouter from "./modules/content/material.route";
import instructorListsRouter from "./modules/user/instructorLists.route";

// Behind a reverse proxy (Render, Railway, nginx...) every request looks like it
// comes from the proxy's IP unless Express is told how many proxies to trust.
// Set TRUST_PROXY to the NUMBER of proxy hops (usually 1). Leave it unset when
// running without a proxy. Don't use "true": it lets clients fake their IP.
if (process.env.TRUST_PROXY) {
  const v = process.env.TRUST_PROXY;
  app.set("trust proxy", /^\d+$/.test(v) ? Number(v) : v);
}

// Standard security headers (no sniffing, no framing, HSTS in production, ...)
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

// body parser
// Most requests are tiny JSON, so the default limit is small. Only the routes
// that carry a base64 image (course thumbnail, avatar, layout banners) get a
// bigger one - a 50 MB limit everywhere lets anyone make the server buffer
// 50 MB per request.
const smallJson = express.json({ limit: "1mb" });
const imageJson = express.json({ limit: "10mb" });
const IMAGE_BODY_ROUTES = [
  /^\/api\/v1\/create-course$/,
  /^\/api\/v1\/edit-course\/[^/]+$/,
  /^\/api\/v1\/update-user-avatar$/,
  /^\/api\/v1\/create-layout$/,
  /^\/api\/v1\/edit-layout$/,
];
app.use((req: Request, res: Response, next: NextFunction) =>
  IMAGE_BODY_ROUTES.some((r) => r.test(req.path))
    ? imageJson(req, res, next)
    : smallJson(req, res, next)
);

// cookie parser
app.use(cookieParser());

// cors - only allow requests from our own frontend
app.use(
  cors({
    origin: process.env.ORIGIN,
    credentials: true,
  })
);

// routes
app.use(
  "/api/v1",
  userRouter,
  courseRouter,
  orderRouter,
  notificationRouter,
  analyticsRouter,
  layoutRouter,
  announcementRouter,
  auditLogRouter,
  enrollmentRouter,
  categoryRouter,
  departmentRouter,
  permissionsRouter,
  videoRouter,
  assignmentRouter,
  quizRouter,
  certificateRouter,
  discussionRouter,
  reviewRouter,
  settingsRouter,
  reportRouter,
  adminManagementRouter,
  dashboardRouter,
  materialRouter,
  instructorListsRouter
);

// health check for load balancers / uptime monitors: 200 when MongoDB and Redis answer, else 503
app.get("/health", async (req: Request, res: Response) => {
  const redisUp = await withTimeout(
    redis.ping().then((pong) => pong === "PONG"),
    1500
  );
  const report = buildHealth(isMongoConnected(mongoose.connection.readyState), redisUp, process.uptime());
  res.status(healthStatusCode(report)).json(report);
});

// testing route
app.get("/test", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "API is working" });
});

// unknown route
app.all("*", (req: Request, res: Response, next: NextFunction) => {
  const err = new Error(`Route ${req.originalUrl} not found`) as any;
  err.statusCode = 404;
  next(err);
});

app.use(ErrorMiddleware);