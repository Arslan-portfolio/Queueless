
import Token from "../models/Token.js";
import Settings from "../models/Settings.js";

// =================================
// RECALCULATE WAITING TIMES
// =================================

const updateWaitingTimes = async () => {
  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({});
  }

  const averageServiceTime = settings.averageServiceTime || 15;

  const currentServing = await Token.findOne({
    status: "serving"
  });

  const waitingTokens = await Token.find({
    status: "waiting"
  }).sort({ createdAt: 1 });

  // If a customer is currently being served,
  // waiting customers must include that service time.
  let peopleAhead = currentServing ? 1 : 0;

  for (const token of waitingTokens) {
    token.estimatedWaitTime = peopleAhead * averageServiceTime;
    await token.save();
    peopleAhead++;
  }
};

// =================================
// GET ACTIVE QUEUE
// =================================

export const getQueue = async (req, res) => {
  try {
    await updateWaitingTimes();

    const tokens = await Token.find({
      status: { $in: ["waiting", "serving"] }
    })
      .populate("customer", "name email")
      .sort({ createdAt: 1 });

    const currentServing = tokens.find(
      (token) => token.status === "serving"
    );

    const nextCustomer = tokens.find(
      (token) => token.status === "waiting"
    );

    const settings = await Settings.findOne();

    return res.status(200).json({
      message: "Queue fetched successfully",
      total: tokens.length,
      currentServing,
      nextCustomer,
      averageServiceTime: settings?.averageServiceTime || 15,
      tokens
    });

  } catch (error) {
    console.error("Queue Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch queue"
    });
  }
};

// =================================
// SERVE NEXT CUSTOMER
// =================================

export const serveNext = async (req, res) => {
  try {
    const currentServing = await Token.findOne({
      status: "serving"
    });

    if (currentServing) {
      return res.status(400).json({
        message: "Complete the current customer first"
      });
    }

    const nextToken = await Token.findOne({
      status: "waiting"
    }).sort({ createdAt: 1 });

    if (!nextToken) {
      return res.status(404).json({
        message: "No customers waiting"
      });
    }

    nextToken.status = "serving";
    nextToken.estimatedWaitTime = 0;

    await nextToken.save();

    await updateWaitingTimes();

    const updatedToken = await Token.findById(nextToken._id)
      .populate("customer", "name email");

    return res.status(200).json({
      message: "Next customer is now being served",
      token: updatedToken
    });

  } catch (error) {
    console.error("Serve Next Error:", error.message);

    return res.status(500).json({
      message: "Unable to serve next customer"
    });
  }
};

// =================================
// COMPLETE CURRENT CUSTOMER
// =================================

export const completeToken = async (req, res) => {
  try {
    const token = await Token.findById(req.params.id);

    if (!token) {
      return res.status(404).json({
        message: "Token not found"
      });
    }

    if (token.status !== "serving") {
      return res.status(400).json({
        message: "This token is not currently being served"
      });
    }

    token.status = "completed";
    await token.save();

    await updateWaitingTimes();

    return res.status(200).json({
      message: "Customer service completed",
      token
    });

  } catch (error) {
    console.error("Complete Token Error:", error.message);

    return res.status(500).json({
      message: "Unable to complete token"
    });
  }
};

// =================================
// GET QUEUE HISTORY
// =================================

export const getQueueHistory = async (req, res) => {
  try {
    const history = await Token.find({
      status: {
        $in: ["completed", "cancelled"]
      }
    })
      .populate("customer", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Queue history fetched successfully",
      total: history.length,
      history
    });

  } catch (error) {
    console.error("Queue History Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch queue history"
    });
  }
};
