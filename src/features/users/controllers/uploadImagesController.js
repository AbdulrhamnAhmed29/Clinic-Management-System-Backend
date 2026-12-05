import { uploadBufferToCloudinary } from "../services/uploadImagesServices.js";
export const uploadImagesControllers = async (req, res,) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "برجاء إرفاق صورة أولاً" });
    }

    const uploaded = await uploadBufferToCloudinary(req.file.buffer);
    return res.status(200).json({
      message: "تم رفع الصورة بنجاح",
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
    });
  } catch (error) {
    console.log(error);

    const status = error.http_code === 403 || error.status === 403 ? 502 : 500;
    return res.status(status).json({
      success: false,
      message: status === 502
        ? "Cloudinary refused the image upload"
        : "فشل رفع الصورة",
      error: error.message
    })

  }
};