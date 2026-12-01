import User from "../model/userModel.js";
import { listUsersQuerySchema } from "../validators/userValidation.js";

export const getUsersController = async (req, res, next) => {
  const validation = listUsersQuerySchema.safeParse(req.query);
  const tenantId = req.user.tenantId
  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid user query",
      errors: validation.error.issues.map(({ path, message }) => ({
        field: path.join("."),
        message,
      })),
    });
  }
  console.log(req.user);

  let filter = {}
  const { cursor, limit, role } = validation.data;
  if (req.user.role !== "super_admin") {
    filter.tenantId = tenantId;
  }

  if (role) filter.role = role


  if (cursor) {
    filter._id = { $lt: cursor }
  }

  let hasMore = false;


  try {
    const [users] = await Promise.all([
      User.find(filter)
        .populate("tenantId", "name")
        .sort({ createdAt: -1 })
        .limit(Number(limit) + 1),
    ]);
    if (users.length > Number(limit)) {
      hasMore = true;
      users.pop();
    }

    const nextCursor = hasMore ? users[users.length - 1]._id : null
    return res.status(200).json({
      users,
      nextCursor,
      hasMore,
      count: users.length

    });
  } catch (error) {
    return next(error);
  }
};
