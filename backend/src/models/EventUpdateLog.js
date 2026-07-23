import mongoose from "mongoose";

const changeSchema = new mongoose.Schema(
  {
    field: {
      type: String,
      required: true,
    },
    previousValue: {
      type: mongoose.Schema.Types.Mixed,
    },
    newValue: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  { _id: false },
);

// event update history
const eventUpdateLogSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      index: true,
    },
    changes: {
      type: [changeSchema],
      required: true,
    },
    updatedByProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Profile",
      default: null,
    },
  },
  { timestamps: { createdAt: "updatedAt", updatedAt: false } },
);

const EventUpdateLog = mongoose.model("EventUpdateLog", eventUpdateLogSchema);

export default EventUpdateLog;
