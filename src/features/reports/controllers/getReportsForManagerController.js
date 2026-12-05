import { Tenant } from "../../tenant/model/model.js";
import User from "../../users/models/userModel.js";

export const getReportsForManagerController = async (req, res, next) => {
  try {
    const [clinicStats, roleStats] = await Promise.all([
      Tenant.aggregate([{ $count: "total" }]),
      User.aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
      ]),
    ]);

    const users = roleStats.reduce(
      (totals, { _id: role, count }) => {
        totals.total += count;
        if (Object.prototype.hasOwnProperty.call(totals.byRole, role)) {
          totals.byRole[role] = count;
        }
        return totals;
      },
      {
        total: 0,
        byRole: { clinic_admin: 0, super_admin: 0, employee: 0 },
      }
    );

    return res.status(200).json({
      totalClinics: clinicStats[0]?.total || 0,
      users: {
        total: users.total,
        totalAdmins: users.byRole.clinic_admin + users.byRole.super_admin,
        byRole: users.byRole,
      },
    });
  } catch (error) {
    return next(error);
  }
};