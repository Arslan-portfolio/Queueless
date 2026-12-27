
import Settings from "../models/Settings.js";

// =================================
// GET QUEUE SETTINGS
// =================================

export const getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();

    // Create default settings if none exist
    if (!settings) {
      settings = await Settings.create({});
    }

    return res.status(200).json({
      message: "Settings fetched successfully",
      settings
    });

  } catch (error) {
    console.error("Get Settings Error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch settings"
    });
  }
};


// =================================
// UPDATE QUEUE SETTINGS
// =================================

export const updateSettings = async (req, res) => {
  try {
    const {
      averageServiceTime,
      queueEnabled,
      maxQueueSize
    } = req.body;

    let settings = await Settings.findOne();

    if (!settings) {
      settings = new Settings();
    }

    // Update only provided values
    if (averageServiceTime !== undefined) {
      if (
        !Number.isInteger(averageServiceTime) ||
        averageServiceTime < 1
      ) {
        return res.status(400).json({
          message: "Average service time must be a positive whole number"
        });
      }

      settings.averageServiceTime = averageServiceTime;
    }

    if (queueEnabled !== undefined) {
      if (typeof queueEnabled !== "boolean") {
        return res.status(400).json({
          message: "Queue enabled must be true or false"
        });
      }

      settings.queueEnabled = queueEnabled;
    }

    if (maxQueueSize !== undefined) {
      if (
        !Number.isInteger(maxQueueSize) ||
        maxQueueSize < 1
      ) {
        return res.status(400).json({
          message: "Maximum queue size must be a positive whole number"
        });
      }

      settings.maxQueueSize = maxQueueSize;
    }

    await settings.save();

    return res.status(200).json({
      message: "Queue settings updated successfully",
      settings
    });

  } catch (error) {
    console.error("Update Settings Error:", error.message);

    return res.status(500).json({
      message: "Unable to update queue settings"
    });
  }
};
