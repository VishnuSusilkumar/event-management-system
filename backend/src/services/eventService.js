import { MESSAGES } from "../constants/messages.js";
import eventRepository from "../repositories/eventRepository.js";
import eventLogRepository from "../repositories/eventLogRepository.js";
import profileRepository from "../repositories/profileRepository.js";
import { createAppError } from "../utils/appError.js";
import { isValidTimezone, zonedLocalToUtc } from "../utils/timezone.js";

const resolveUtcRange = ({
  startAt,
  endAt,
  timezone,
  startLocal,
  endLocal,
}) => {
  if (!timezone || !isValidTimezone(timezone))
    throw createAppError(MESSAGES.INVALID_TIMEZONE, 400);

  let resolvedStart;
  let resolvedEnd;

  if (startLocal && endLocal) {
    resolvedStart = zonedLocalToUtc(startLocal, timezone);
    resolvedEnd = zonedLocalToUtc(endLocal, timezone);
  } else {
    if (!startAt) throw createAppError(MESSAGES.EVENT_START_REQUIRED, 400);
    if (!endAt) throw createAppError(MESSAGES.EVENT_END_REQUIRED, 400);

    resolvedStart = new Date(startAt);
    resolvedEnd = new Date(endAt);

    if (
      Number.isNaN(resolvedStart.getTime()) ||
      Number.isNaN(resolvedEnd.getTime())
    )
      throw createAppError(MESSAGES.EVENT_INVALID_RANGE, 400);
  }

  if (resolvedEnd <= resolvedStart)
    throw createAppError(MESSAGES.EVENT_INVALID_RANGE, 400);

  return { startAt: resolvedStart, endAt: resolvedEnd, timezone };
};

// check profiles exist
const validateProfiles = async (profileIds) => {
  if (!Array.isArray(profileIds) || profileIds.length === 0)
    throw createAppError(MESSAGES.EVENT_PROFILES_REQUIRED, 400);

  const uniqueIds = [...new Set(profileIds.map((id) => id.toString()))];
  const profiles = await profileRepository.findByIds(uniqueIds);

  if (profiles.length !== uniqueIds.length)
    throw createAppError(MESSAGES.INVALID_PROFILE_IDS, 400);

  return uniqueIds;
};

// convert profile list to ids
const serializeProfiles = (profiles) => {
  return profiles.map((profile) =>
    typeof profile === "object" && profile._id
      ? profile._id.toString()
      : profile.toString(),
  );
};

// find what changed in the event
const buildChanges = (previous, next) => {
  const changes = [];
  const fields = ["profiles", "timezone", "startAt", "endAt"];

  for (const field of fields) {
    const prevValue =
      field === "profiles"
        ? serializeProfiles(previous.profiles).sort().join(",")
        : field === "startAt" || field === "endAt"
          ? new Date(previous[field]).toISOString()
          : previous[field];

    const nextValue =
      field === "profiles"
        ? serializeProfiles(next.profiles).sort().join(",")
        : field === "startAt" || field === "endAt"
          ? new Date(next[field]).toISOString()
          : next[field];

    if (prevValue !== nextValue) {
      changes.push({
        field,
        previousValue:
          field === "profiles"
            ? serializeProfiles(previous.profiles)
            : field === "startAt" || field === "endAt"
              ? new Date(previous[field]).toISOString()
              : previous[field],
        newValue:
          field === "profiles"
            ? serializeProfiles(next.profiles)
            : field === "startAt" || field === "endAt"
              ? new Date(next[field]).toISOString()
              : next[field],
      });
    }
  }

  return changes;
};

// create a new event
const createEvent = async (payload) => {
  const { profiles, timezone, startAt, endAt, startLocal, endLocal } = payload;

  const profileIds = await validateProfiles(profiles);

  const range = resolveUtcRange({
    startAt,
    endAt,
    timezone,
    startLocal,
    endLocal,
  });

  const event = await eventRepository.create({
    profiles: profileIds,
    timezone: range.timezone,
    startAt: range.startAt,
    endAt: range.endAt,
  });

  // save create log
  await eventLogRepository.create({
    eventId: event._id,
    changes: [
      {
        field: "event",
        previousValue: null,
        newValue: "created",
      },
    ],
    updatedByProfileId: payload.updatedByProfileId || null,
  });

  return eventRepository.findById(event._id);
};

// get events for a profile
const getEventsByProfile = async (profileId) => {
  if (!profileId) throw createAppError(MESSAGES.EVENT_PROFILES_REQUIRED, 400);

  const profile = await profileRepository.findById(profileId);

  if (!profile) throw createAppError(MESSAGES.PROFILE_NOT_FOUND, 404);

  return eventRepository.findByProfileId(profileId);
};

// get one event
const getEventById = async (id) => {
  const event = await eventRepository.findById(id);

  if (!event) throw createAppError(MESSAGES.EVENT_NOT_FOUND, 404);

  return event;
};

// update event and save change log
const updateEvent = async (id, payload) => {
  const existing = await eventRepository.findById(id);

  if (!existing) throw createAppError(MESSAGES.EVENT_NOT_FOUND, 404);

  const profileIds = await validateProfiles(
    payload.profiles ?? serializeProfiles(existing.profiles),
  );

  const timezone = payload.timezone ?? existing.timezone;
  const range = resolveUtcRange({
    startAt: payload.startAt ?? existing.startAt,
    endAt: payload.endAt ?? existing.endAt,
    timezone,
    startLocal: payload.startLocal,
    endLocal: payload.endLocal,
  });

  const updated = await eventRepository.updateById(id, {
    profiles: profileIds,
    timezone: range.timezone,
    startAt: range.startAt,
    endAt: range.endAt,
  });

  const changes = buildChanges(existing, updated);

  if (changes.length > 0) {
    await eventLogRepository.create({
      eventId: id,
      changes,
      updatedByProfileId: payload.updatedByProfileId || null,
    });
  }

  return updated;
};

// get event history logs
const getEventLogs = async (eventId) => {
  const event = await eventRepository.findById(eventId);

  if (!event) throw createAppError(MESSAGES.EVENT_NOT_FOUND, 404);

  return eventLogRepository.findByEventId(eventId);
};

const eventService = {
  createEvent,
  getEventsByProfile,
  getEventById,
  updateEvent,
  getEventLogs,
};

export default eventService;
