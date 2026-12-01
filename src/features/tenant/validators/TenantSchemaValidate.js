
import { z } from "zod";

const egyptianPhoneRegex = /^01[0125]\d{8}$/;
const objectIdPattern = /^[a-f\d]{24}$/i;

export const isValidTenantId = (id) => objectIdPattern.test(id);

export const createTenantSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(3, "Name must be at least 3 characters")
            .max(30, "Name must not exceed 30 characters"),
        address: z
            .string()
            .trim()
            .min(5, "Address must be at least 5 characters")
            .max(200, "Address must not exceed 200 characters"),
        phone: z
            .string()
            .trim()
            .regex(
                egyptianPhoneRegex,
                "Enter a valid Egyptian mobile number"
            ),
        status: z.enum(["active", "suspended"]),

    })


export const updateTenantSchema = z
    .object({
        name: z
            .string()
            .trim()
            .min(3, "Name must be at least 3 characters")
            .max(30, "Name must not exceed 30 characters"),

        address: z
            .string()
            .trim()
            .min(5, "Address must be at least 5 characters")
            .max(200, "Address must not exceed 200 characters"),

        phone: z
            .string()
            .trim()
            .regex(
                egyptianPhoneRegex,
                "Enter a valid Egyptian mobile number"
            ),

        status: z.enum(["active", "suspended"]),
    })

export const listTenantsQuerySchema = z.object({
    cursor: z.string().regex(objectIdPattern, "cursor must be a valid tenant ID").optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
});
