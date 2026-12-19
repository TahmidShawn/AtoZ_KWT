import asyncHandler from "../utils/asyncHandler.js";
import Order from "../models/order.model.js";
import Cake from "../models/cake.model.js";
import Category from "../models/category.model.js";
import AddOn from "../models/addOn.model.js";
import User from "../models/user.model.js";

export const getAdminStats = asyncHandler(async (req, res) => {
    const [
        totalOrders,
        pendingOrders,
        orderStatusCounts,
        totalProducts,
        totalCategories,
        totalAddOns,
        orderingUserIds,
    ] = await Promise.all([
        Order.countDocuments(),
        Order.countDocuments({ orderStatus: "pending" }),
        Order.aggregate([
            {
                $group: {
                    _id: "$orderStatus",
                    count: { $sum: 1 },
                },
            },
        ]),
        Cake.countDocuments(),
        Category.countDocuments(),
        AddOn.countDocuments(),
        Order.distinct("user"),
    ]);
    const countsByStatus = Object.fromEntries(
        orderStatusCounts.map(({ _id, count }) => [_id, count]),
    );

    // Customers are real shoppers only (role "user"). Staff/admin accounts
    // never count, even when they place test orders themselves.
    const totalCustomers = await User.countDocuments({
        _id: { $in: orderingUserIds },
        role: "user",
    });

    res.status(200).json({
        success: true,
        message: "Stats fetched successfully",
        data: {
            totalOrders,
            pendingOrders,
            orderCounts: {
                all: totalOrders,
                pending: countsByStatus.pending ?? 0,
                confirmed: countsByStatus.confirmed ?? 0,
                out_for_delivery: countsByStatus.out_for_delivery ?? 0,
                delivered: countsByStatus.delivered ?? 0,
                cancelled: countsByStatus.cancelled ?? 0,
            },
            totalProducts,
            totalCategories,
            totalAddOns,
            totalCustomers,
        },
    });
});
