import { Router } from "express";
import { validateBody } from "../../middlewares/createMiddlewares.js";
import { createUserController } from "./controllers/createUserController.js";
import { deleteUserController } from "./controllers/deleteUserController.js";
import { getUserByIdController } from "./controllers/getUserByIdController.js";
import { getUsersController } from "./controllers/getUsersController.js";
import { updateUserController } from "./controllers/updateUserController.js";
import {
  createUserSchema,
  updateUserSchema,
} from "./validators/userValidation.js";
import { authorized } from "../../auth/middlewares/authorized.js";
import { authenticated } from "../../auth/middlewares/authnticated.js";
import { upload } from "../../middlewares/uploadImages.js";
import { uploadImagesControllers } from "./controllers/uploadImagesController.js";
import { getCurrentUser } from "./controllers/getCurrantUser.js";

export const userRouter = Router();
userRouter
  .route("/")
  .get(authenticated, authorized("super_admin", "clinic_admin"), getUsersController)
  .post(
    authenticated,
    authorized("super_admin", "clinic_admin"),
    validateBody(createUserSchema),
    createUserController
  );

userRouter
  .route("/:id")
  .get(authenticated, authorized("super_admin", "clinic_admin"), getUserByIdController)
  .put(
    authenticated,
    authorized("super_admin", "clinic_admin"),
    validateBody(updateUserSchema),
    updateUserController
  )
  .delete(
    authenticated,
    authorized("super_admin", "clinic_admin"),
    deleteUserController
  );
userRouter.get("/auth/me", authenticated, authorized("super_admin", "clinic_admin", "employee"), getCurrentUser)
userRouter.post("/upload", upload.single("image"), uploadImagesControllers)