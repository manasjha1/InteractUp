import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("how-it-works", "routes/how-it-works.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("verify-email", "routes/verify-email.tsx"),
  route("dashboard", "routes/dashboard.tsx"),
  route("admin/announcements", "routes/admin-announcements.tsx"),
  route("announcements", "routes/announcements.tsx"),
  route("announcements/:slug", "routes/announcement-detail.tsx"),
  route("booth", "routes/booth.tsx"),
  route("circle-match", "routes/circle-match.tsx"),
  route("streak-arena", "routes/streak-arena.tsx"),
] satisfies RouteConfig;
