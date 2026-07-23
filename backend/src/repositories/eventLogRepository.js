import EventUpdateLog from "../models/EventUpdateLog.js";

// save event change log
const create = async (data) => {
  return EventUpdateLog.create(data);
};

// get logs for one event
const findByEventId = async (eventId) => {
  return EventUpdateLog.find({ eventId })
    .populate("updatedByProfileId", "name timezone")
    .sort({ updatedAt: -1 });
};

const eventLogRepository = {
  create,
  findByEventId,
};

export default eventLogRepository;
