
import User from "../models/User.js";
import Token from "../models/Token.js";

// =================================
// GET ADMIN DASHBOARD STATISTICS
// =================================

export const getDashboardStats = async (req, res) => {
  try {
    // All-time statistics
    const totalCustomers = await User.countDocuments({
      role: "customer"
    });

    const totalTokens = await Token.countDocuments();

    const waitingTokens = await Token.countDocuments({
      status: "waiting"
    });

    const servingTokens = await Token.countDocuments({
      status: "serving"
    });

    const completedTokens = await Token.countDocuments({
      status: "completed"
    });

    const cancelledTokens = await Token.countDocuments({
      status: "cancelled"
    });

    // Today's date range
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    // Today's token statistics
    const todayTokens = await Token.countDocuments({
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    const todayCompleted = await Token.countDocuments({
      status: "completed",
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    const todayCancelled = await Token.countDocuments({
      status: "cancelled",
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    return res.status(200).json({
      message: "Dashboard statistics fetched successfully",

      stats: {
        totalCustomers,
        totalTokens,
        waitingTokens,
        servingTokens,
        completedTokens,
        cancelledTokens,
        todayTokens,
        todayCompleted,
        todayCancelled
      }
    });

  } catch (error) {
    console.error("Dashboard Stats Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch dashboard statistics"
    });
  }
};
