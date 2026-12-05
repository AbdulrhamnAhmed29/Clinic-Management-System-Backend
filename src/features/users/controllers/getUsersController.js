import { listUsersQuerySchema } from "../validators/userValidation.js";
import { getUsersService } from "../services/getUsersServices.js";

export const getUsersController = async (req, res, next) => {
  const validation = listUsersQuerySchema.safeParse(req.query);
  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid user query",
      errors: validation.error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
  }

  try {
    const result = await getUsersService({
      actorRole: req.user.role,
      tenantId: req.user.tenantId,
      query: validation.data,
    });

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};
