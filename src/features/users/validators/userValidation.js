import { z } from "zod";

const userRoleSchema = z.enum(["super_admin", "clinic_admin", "employee"]);
const passwordSchema = z.string().min(8, "Password must be at least 8 characters");
const roleInputSchema = z.preprocess(
  (val) => (val === "" || val === null ? undefined : val),
  userRoleSchema.optional()
);
export const isValidUserId = (id) => /^[a-f\d]{24}$/i.test(id);

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("A valid email is required").toLowerCase(),
  password: passwordSchema,
  role: roleInputSchema,
  tenantId: z.string().optional(),
  queueId:z.preprocess(
      (val) => (val === null || val === "" ? undefined : val),
      z.string().optional()
    ),

  image: z.preprocess(
    (val) => (val === null || val === "" ? undefined : val),
    z.string().optional()
  ),
  image: z.preprocess(
    (val) => (val === null || val === "" ? undefined : val),
    z.string().optional()
  ),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1, "Name cannot be empty").max(100),
    email: z.string().trim().email("A valid email is required").toLowerCase(),
    password: passwordSchema,
    role: userRoleSchema,
    tenantId: z.string().optional(),
    queueId: z.preprocess(
      (val) => (val === null || val === "" ? undefined : val),
      z.string().optional()
    ),

    image: z.preprocess(
      (val) => (val === null || val === "" ? undefined : val),
      z.string().optional()
    ),


  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const listUsersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  role: userRoleSchema.optional(),
  cursor: z.string().optional()
});
