
import Token from "../models/Token.js";
import Settings from "../models/Settings.js";

// =================================
// GENERATE NEW TOKEN
// =================================

export const generateToken = async (req, res) => {
  try {
    const { serviceType } = req.body;

    if (!serviceType || !serviceType.trim()) {
      return res.status(400).json({
        message: "Please select a service"
      });
    }

    const normalizedService = serviceType.trim();

    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({});
    }

    if (!settings.queueEnabled) {
      return res.status(403).json({
        message: "Queue is currently closed"
      });
    }

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const totalTokens = await Token.countDocuments({
      serviceType: normalizedService,
      createdAt: {
        $gte: startOfDay,
        $lte: endOfDay
      }
    });

    if (totalTokens >= settings.maxQueueSize) {
      return res.status(400).json({
        message: "Queue is full. Please try again later."
      });
    }

    const averageServiceTime =
      settings.averageServiceTime || 15;

    const waitingAhead = await Token.countDocuments({
      serviceType: normalizedService,
      status: "waiting"
    });

    const currentServing = await Token.findOne({
      status: "serving"
    });

    const peopleAhead =
      waitingAhead + (currentServing ? 1 : 0);

    const estimatedWaitTime =
      peopleAhead * averageServiceTime;

    const token = await Token.create({
      tokenNumber: totalTokens + 1,
      customer: req.user.id,
      serviceType: normalizedService,
      status: "waiting",
      estimatedWaitTime
    });

    return res.status(201).json({
      message: "Token generated successfully",
      token,
      queueInfo: {
        peopleAhead,
        estimatedWaitTime,
        averageServiceTime
      }
    });

  } catch (error) {
    console.error("Token Error:", error.message);

    return res.status(500).json({
      message: "Unable to generate token"
    });
  }
};


// =================================
// GET CUSTOMER'S OWN TOKENS
// =================================

export const getMyTokens = async (req, res) => {
  try {
    const tokens = await Token.find({
      customer: req.user.id
    }).sort({
      createdAt: -1
    });

    return res.status(200).json({
      message: "Your tokens fetched successfully",
      total: tokens.length,
      tokens
    });

  } catch (error) {
    console.error("My Tokens Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch your tokens"
    });
  }
};


// =================================
// GET CUSTOMER TOKEN STATUS
// =================================

export const getTokenStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const token = await Token.findOne({
      _id: id,
      customer: req.user.id
    });

    if (!token) {
      return res.status(404).json({
        message: "Token not found"
      });
    }

    let settings = await Settings.findOne();

    if (!settings) {
      settings = await Settings.create({});
    }

    const averageServiceTime =
      settings.averageServiceTime || 15;

    // Find currently serving token
    const currentServing = await Token.findOne({
      status: "serving"
    }).select("tokenNumber serviceType");

    let peopleAhead = 0;
    let estimatedWaitTime = 0;

    if (token.status === "waiting") {

      // Count earlier waiting customers
      const waitingAhead = await Token.countDocuments({
        serviceType: token.serviceType,
        status: "waiting",
        createdAt: {
          $lt: token.createdAt
        }
      });

      // Include currently serving customer
      const servingAhead =
        currentServing ? 1 : 0;

      peopleAhead =
        waitingAhead + servingAhead;

      estimatedWaitTime =
        peopleAhead * averageServiceTime;
    }

    return res.status(200).json({
      message: "Token status fetched successfully",

      token: {
        id: token._id,
        tokenNumber: token.tokenNumber,
        serviceType: token.serviceType,
        status: token.status,
        peopleAhead,
        estimatedWaitTime,
        averageServiceTime,
        currentServingToken:
          currentServing?.tokenNumber ?? null
      }
    });

  } catch (error) {
    console.error("Token Status Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch token status"
    });
  }
};


// =================================
// CANCEL CUSTOMER TOKEN
// =================================

export const cancelToken = async (req, res) => {
  try {
    const { id } = req.params;

    const token = await Token.findOne({
      _id: id,
      customer: req.user.id
    });

    if (!token) {
      return res.status(404).json({
        message: "Token not found"
      });
    }

    if (token.status !== "waiting") {
      return res.status(400).json({
        message: "Only waiting tokens can be cancelled"
      });
    }

    token.status = "cancelled";

    await token.save();

    return res.status(200).json({
      message: "Token cancelled successfully",
      token
    });

  } catch (error) {
    console.error("Cancel Token Error:", error.message);

    return res.status(500).json({
      message: "Unable to cancel token"
    });
  }
};
