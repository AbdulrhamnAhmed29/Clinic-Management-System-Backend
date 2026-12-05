import { Router } from "express";
import { validateBody } from "../../middlewares/createMiddlewares.js";
import { createQueueController } from "./controllers/createQueueController.js";
import { deleteQueueController } from "./controllers/deleteQueueController.js";
import { getQueueByIdController } from "./controllers/getQueueByIdController.js";
import { getQueuesController } from "./controllers/getQueuesController.js";
import { updateQueueController } from "./controllers/updateQueueController.js";
import {
  createQueueSchema,
  updateQueueSchema,
} from "./validators/queueValidation.js";
import { authorized } from "../../auth/middlewares/authorized.js";
import { authenticated } from "../../auth/middlewares/authnticated.js";

export const queueRouter = Router();

queueRouter
  .route("/")
  .get(authenticated, authorized("clinic_admin" , "super_admin"),  getQueuesController)
  .post(
    authenticated,
     authorized("clinic_admin" , "super_admin"),
    validateBody(createQueueSchema),
    createQueueController
  );

queueRouter
  .route("/:id")
  .get(authenticated,  authorized("clinic_admin" , "super_admin"),  getQueueByIdController)
  .patch(
    authenticated,
     authorized("clinic_admin" , "super_admin"),
    validateBody(updateQueueSchema),
    updateQueueController
  )
  .delete(authenticated,  authorized("clinic_admin" , "super_admin"),  deleteQueueController);