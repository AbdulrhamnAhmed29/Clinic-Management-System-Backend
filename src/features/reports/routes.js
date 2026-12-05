import { Router } from "express";
import { authenticated } from "../../auth/middlewares/authnticated.js";
import { authorized } from "../../auth/middlewares/authorized.js";
import { getReportsController } from "./controllers/getReportsForClinicsController.js";
import { getReportsForManagerController } from "./controllers/getReportsForManagerController.js";

export const reportsRouter = Router();

reportsRouter.get(
  "/clinicAdmin",
  authenticated,
  authorized("super_admin", "clinic_admin", "employee"),
  getReportsController
);

reportsRouter.get(
  "/manager",
  authenticated,
  authorized("super_admin"),
  getReportsForManagerController
);