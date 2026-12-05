import mongoose from "mongoose";
import User from "../../users/models/userModel.js";
import Ticket from "../../tickets/models/ticketModel.js";

const ticketStatuses = ["waiting", "serving", "completed", "skipped", "cancelled"];
const objectIdPattern = /^[a-f\d]{24}$/i;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (value) => {
    if (typeof value !== "string" || !datePattern.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const createStatusCounts = () =>
    Object.fromEntries(
        ticketStatuses.map((status) => [
            status,
            {
                $sum: {
                    $cond: [{ $eq: ["$status", status] }, 1, 0]
                },
            },
        ])
    );

const formatStats = (result = {}) => ({
    totalTickets: result.totalTickets || 0,
    byStatus: Object.fromEntries(
        ticketStatuses.map((status) => [status, result[status] || 0])
    ),
});

export const getReportsController = async (req, res, next) => {
    const getTodayDateString = () => new Date().toISOString().slice(0, 10);
    const today = getTodayDateString();
    const startDate = req.query.startDate ?? today;
    const endDate = req.query.endDate ?? today;

    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        return res.status(400).json({
            message: "startDate and endDate must be valid dates in YYYY-MM-DD format",
        });
    }

    if (startDate > endDate) {
        return res.status(400).json({
            message: "startDate must be before or equal to endDate",
        });
    }

    const actorTenantId = req.user.tenantId?._id || req.user.tenantId;

    if (!objectIdPattern.test(String(actorTenantId || ""))) {
        return res.status(403).json({
            message: "Tenant is missing",
        });
    }

    try {
        const filter = {
            tenantId: new mongoose.Types.ObjectId(String(actorTenantId)),
            dateString: { $gte: startDate, $lte: endDate },
        };

        if (req.user.role === "employee") {
            const user = await User.findById(req.user.id).select("queueId").lean();

            if (!user?.queueId) {
                return res.status(403).json({
                    message: "Employee is not assigned to any queue",
                });
            }

            filter.queueId = user.queueId;
        }

        const [report] = await Ticket.aggregate([
            { $match: filter },
            {
                $facet: {
                    overview: [
                        {
                            $group: {
                                _id: null,
                                totalTickets: { $sum: 1 },
                                ...createStatusCounts(),
                            },
                        },
                        { $project: { _id: 0 } },
                    ],
                    daily: [
                        {
                            $group: {
                                _id: "$dateString",
                                totalTickets: { $sum: 1 },
                                ...createStatusCounts(),
                            },
                        },
                        {
                            $project: {
                                _id: 0,
                                date: "$_id",
                                totalTickets: 1,
                                ...Object.fromEntries(ticketStatuses.map((status) => [status, 1])),
                            },
                        },
                        { $sort: { date: 1 } },
                    ],
                    queues: [
                        {
                            $group: {
                                _id: "$queueId",
                                totalTickets: { $sum: 1 },
                                ...createStatusCounts(),
                            },
                        },
                        {
                            $lookup: {
                                from: "queues",
                                localField: "_id",
                                foreignField: "_id",
                                as: "queue",
                            },
                        },
                        { $unwind: { path: "$queue", preserveNullAndEmptyArrays: true } },
                        {
                            $project: {
                                _id: 0,
                                queueId: "$_id",
                                queueName: { $ifNull: ["$queue.name", null] },
                                totalTickets: 1,
                                ...Object.fromEntries(ticketStatuses.map((status) => [status, 1])),
                            },
                        },
                        { $sort: { totalTickets: -1, queueName: 1 } },
                    ],
                },
            },
        ]);

        return res.status(200).json({
            dateRange: { startDate, endDate },
            overview: formatStats(report?.overview[0]),
            daily: (report?.daily || []).map(({ date, ...stats }) => ({
                date,
                ...formatStats(stats),
            })),
            queues: (report?.queues || []).map(({ queueId, queueName, ...stats }) => ({
                queueId,
                queueName,
                ...formatStats(stats),
            })),
        });
    } catch (error) {
        return next(error);
    }
};