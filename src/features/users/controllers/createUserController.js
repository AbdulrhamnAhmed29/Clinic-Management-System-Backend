import { ServiceError } from "../../../errors/ServiceError.js";
import { handleDuplicateEmail, toPublicUser } from "./userControllerHelpers.js";
import { createUserService } from "../services/createUserServices.js";

export const createUserController = async (req, res, next) => {
  try {
    // Call the createUserService with the necessary parameters
    const user = await createUserService({
      actorRole: req.user.role,
      actorTenantId: req.user.tenantId?._id || req.user.tenantId || null,
      userData: req.body,
    });
    return res.status(201).json({
      message: "User created successfully",
      user: toPublicUser(user),
    });
  } catch (error) {
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    if (handleDuplicateEmail(error, res)) {
      return;
    }
    return next(error);
  }
};