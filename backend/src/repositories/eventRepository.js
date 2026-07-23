import Event from "../models/Event.js";

// create event
const create = async (data) => {
  return Event.create(data);
};

// get events for one profile
const findByProfileId = async (profileId) => {
  return Event.find({ profiles: profileId })
    .populate("profiles", "name timezone")
    .sort({ startAt: 1 });
};

// get one event
const findById = async (id) => {
  return Event.findById(id).populate("profiles", "name timezone");
};

// update event
const updateById = async (id, data) => {
  return Event.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).populate("profiles", "name timezone");
};

const eventRepository = {
  create,
  findByProfileId,
  findById,
  updateById,
};

export default eventRepository;
