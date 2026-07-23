import Profile from "../models/Profile.js";

// create profile
const create = async (data) => {
  return Profile.create(data);
};

// get all profiles
const findAll = async () => {
  return Profile.find().sort({ createdAt: -1 });
};

// get one profile
const findById = async (id) => {
  return Profile.findById(id);
};

// update profile
const updateById = async (id, data) => {
  return Profile.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
};

// get profiles by ids
const findByIds = async (ids) => {
  return Profile.find({ _id: { $in: ids } });
};

const profileRepository = {
  create,
  findAll,
  findById,
  updateById,
  findByIds,
};

export default profileRepository;
