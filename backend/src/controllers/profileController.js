import profileService from "../services/profileService.js";
import { MESSAGES } from "../constants/messages.js";

// create profile
const createProfile = async (req, res, next) => {
  try {
    const profile = await profileService.createProfile(req.body);

    res.status(201).json({
      success: true,
      message: MESSAGES.PROFILE_CREATED,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

// get all profiles
const getProfiles = async (req, res, next) => {
  try {
    const profiles = await profileService.getAllProfiles();

    res.status(200).json({
      success: true,
      data: profiles,
    });
  } catch (error) {
    next(error);
  }
};

// update profile
const updateProfile = async (req, res, next) => {
  try {
    const profile = await profileService.updateProfile(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: MESSAGES.PROFILE_UPDATED,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
};

const profileController = {
  createProfile,
  getProfiles,
  updateProfile,
};

export default profileController;
