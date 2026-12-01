import User from "../model/userModel.js";
export const getCurrentUser = async (req, res) => {
    const id = req.user.id;
    const currantUser = await User.findById({ _id: id }).
        select("name email image role ").populate("tenantId", "name")
    console.log(currantUser);

    res.status(200).json({
        user: currantUser,
    });
};