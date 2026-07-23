import { createAppError } from "../utils/appError.js";
import { MESSAGES } from "../constants/messages.js";
import profileRepository from "../repositories/profileRepository.js";
import { isValidTimezone } from "../utils/timezone.js";

// create a new profile
const createProfile = async ({ name, timezone = "UTC" }) => {
  if (!name || !name.trim())
    throw createAppError(MESSAGES.PROFILE_NAME_REQUIRED, 400);

  if (!isValidTimezone(timezone))
    throw createAppError(MESSAGES.INVALID_TIMEZONE, 400);

  return profileRepository.create({
    name: name.trim(),
    timezone,
  });
};

// get all profiles
const getAllProfiles = async () => {
  return profileRepository.findAll();
};

// update profile name or timezone
const updateProfile = async (id, { name, timezone }) => {
  const profile = await profileRepository.findById(id);

  if (!profile) throw createAppError(MESSAGES.PROFILE_NOT_FOUND, 404);

  const updates = {};

  if (name !== undefined) {
    if (!name || !name.trim())
      throw createAppError(MESSAGES.PROFILE_NAME_REQUIRED, 400);
    updates.name = name.trim();
  }

  if (timezone !== undefined) {
    if (!isValidTimezone(timezone))
      throw createAppError(MESSAGES.INVALID_TIMEZONE, 400);
    updates.timezone = timezone;
  }

  return profileRepository.updateById(id, updates);
};

const profileService = {
  createProfile,
  getAllProfiles,
  updateProfile,
};

export default profileService;
