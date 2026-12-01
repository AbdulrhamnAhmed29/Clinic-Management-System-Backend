import bcrypt from "bcrypt";
import User from "../model/userModel.js";
import { handleDuplicateEmail, toPublicUser } from "./userControllerHelpers.js";
import mongoose from "mongoose";
import Queue from "../../queues/model/queueModel.js";

export const createUserController = async (req, res, next) => {
  try {
    const actorRole = req.user.role;
    const actorTenantId = req.user.tenantId?._id || req.user.tenantId || null;

    const { name, email, password, role, image, tenantId: bodyTenantId, queueId } = req.body;

    let resolvedTenantId = null;

    if (actorRole === "super_admin") {
      if (role === "super_admin") {
        resolvedTenantId = null;
      } else if (role === "clinic_admin" || role === "employee") {
        if (!bodyTenantId) {
          return res.status(400).json({
            message: "tenantId is required when creating a clinic admin or employee",
          });
        }
        resolvedTenantId = bodyTenantId;
      } else {
        return res.status(400).json({ message: "Invalid role" });
      }
    } 
     else if (actorRole === "clinic_admin") {
      if (role === "super_admin") {
        return res.status(403).json({
          message: "Clinic admin can only create employee accounts",
        });
      }
      if (!actorTenantId) {
        return res.status(400).json({
          message: "Clinic admin does not have an assigned clinic",
        });
      }
      resolvedTenantId = actorTenantId;
    } else {
      return res.status(403).json({
        message: "You are not allowed to create users",
      });
    }
    let resolvedQueueId = null;
    if (role !== "super_admin" && role !== "clinic_admin") {
      if (!queueId || !mongoose.Types.ObjectId.isValid(queueId)) {
        return res.status(400).json({
          message: "Valid queueId is required when creating an employee",
        });
      }

      const targetQueue = await Queue.findOne({
        _id: queueId,
        tenantId: resolvedTenantId,
      }).select("_id");

      if (!targetQueue) {
        return res.status(400).json({
          message: "Queue not found or does not belong to this clinic",
        });
      }

      resolvedQueueId = targetQueue._id;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      image,
      tenantId: resolvedTenantId,
      queueId: resolvedQueueId
    });

    return res.status(201).json({
      message: "User created successfully",
      user: toPublicUser(user),
    });
  } catch (error) {
    if (handleDuplicateEmail(error, res)) {
      return;
    }

    return next(error);
  }
};