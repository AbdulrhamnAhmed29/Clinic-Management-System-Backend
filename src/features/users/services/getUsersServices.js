import User from "../models/userModel.js";

export const getUsersService = async ({ actorRole, tenantId, query }) => {
  const { cursor, limit, role } = query;
  const filter = {};


  // If the actor is not a super_admin, restrict the query to their own tenant
  if (actorRole !== "super_admin") {
    filter.tenantId = tenantId;
  }

  if (role) {
    filter.role = role;
  }

  if (cursor) {
    filter._id = { $lt: cursor };
  }

  const users = await User.find(filter)
    .populate("tenantId", "name")
    .populate("queueId", "name")
    .sort({ createdAt: -1 })
    .limit(Number(limit) + 1);

  const hasMore = users.length > Number(limit);
  if (hasMore) {
    users.pop();
  }

  const nextCursor = hasMore ? users[users.length - 1]._id : null;

  return {
    users,
    nextCursor,
    hasMore,
    count: users.length,
  };
};