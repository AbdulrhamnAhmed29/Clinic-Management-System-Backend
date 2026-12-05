import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { ServiceError } from "../../../errors/ServiceError.js";
import Queue from "../../queues/models/queueModel.js";
import User from "../models/userModel.js";

export const createUserService = async ({
    actorRole,
    actorTenantId,
    userData,
}) => {
    const {
        name,
        email,
        password,
        role,
        image,
        tenantId: bodyTenantId,
        queueId,
    } = userData;

    let resolvedTenantId = null;

    // super_admin can create clinic_admin and employee accounts for any clinic

    if (actorRole === "super_admin") {
        if (role === "super_admin") {
            resolvedTenantId = null;
        }
        else if (role === "clinic_admin" || role === "employee") {
            if (!bodyTenantId) {
                throw new ServiceError(
                    400,
                    "tenantId is required when creating a clinic admin or employee"
                );
            }
            resolvedTenantId = bodyTenantId;
        } else {
            throw new ServiceError(400, "Invalid role");
        }

    }
    // clinic_admin can only create employee accounts for their own clinic 
    else if (actorRole === "clinic_admin") {
        if (role === "super_admin") {
            throw new ServiceError(
                403,
                "Clinic admin can only create employee accounts"
            );
        }
        if (!actorTenantId) {
            throw new ServiceError(
                400,
                "Clinic admin does not have an assigned clinic"
            );
        }
        resolvedTenantId = actorTenantId;
    } else {
        throw new ServiceError(
            403,
            "You are not allowed to create users"
        );
    }
    let resolvedQueueId = null;
    
    // If the user being created is an employee, ensure a valid queueId is provided and belongs to the same clinic
    if (role !== "super_admin" && role !== "clinic_admin") {
        if (!queueId || !mongoose.Types.ObjectId.isValid(queueId)) {
            throw new ServiceError(
                400,
                "Valid queueId is required when creating an employee"
            );
        }

        const targetQueue = await Queue.findOne({
            _id: queueId,
            tenantId: resolvedTenantId,
        }).select("_id");

        if (!targetQueue) {
            throw new ServiceError(
                400,
                "Queue not found or does not belong to this clinic"
            );
        }

        resolvedQueueId = targetQueue._id;
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    return User.create({
        name,
        email,
        password: hashedPassword,
        role,
        image,
        tenantId: resolvedTenantId,
        queueId: resolvedQueueId,
    });
};