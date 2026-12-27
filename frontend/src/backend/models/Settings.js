
import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    averageServiceTime: {
      type: Number,
      default: 15,
      min: 1
    },

    queueEnabled: {
      type: Boolean,
      default: true
    },

    maxQueueSize: {
      type: Number,
      default: 100,
      min: 1
    }
  },
  {
    timestamps: true
  }
);

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
