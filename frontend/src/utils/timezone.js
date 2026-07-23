import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import advancedFormat from "dayjs/plugin/advancedFormat";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(advancedFormat);

export const TIMEZONE_OPTIONS = [
  { value: "UTC", label: "UTC" },
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HST)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Paris", label: "Paris (CET)" },
  { value: "Europe/Berlin", label: "Berlin (CET)" },
  { value: "Asia/Kolkata", label: "India (IST)" },
  { value: "Asia/Dubai", label: "Dubai (GST)" },
  { value: "Asia/Singapore", label: "Singapore (SGT)" },
  { value: "Asia/Tokyo", label: "Tokyo (JST)" },
  { value: "Australia/Sydney", label: "Sydney (AEST)" },
];

export const getTimezoneLabel = (value) => {
  const match = TIMEZONE_OPTIONS.find((tz) => tz.value === value);
  return match ? match.label : value || "UTC";
};

// show a UTC timestamp in a given timezone
export const formatInTimezone = (
  utcValue,
  tz,
  format = "MMM D, YYYY [at] hh:mm A",
) => {
  if (!utcValue) return "—";

  return dayjs
    .utc(utcValue)
    .tz(tz || "UTC")
    .format(format);
};

export const formatDateInTimezone = (utcValue, tz) => {
  return formatInTimezone(utcValue, tz, "MMM D, YYYY");
};

export const formatTimeInTimezone = (utcValue, tz) => {
  return formatInTimezone(utcValue, tz, "hh:mm A");
};

// break a UTC value into date + time for the form
export const splitUtcToLocalParts = (utcValue, tz) => {
  if (!utcValue) return { date: "", time: "09:00" };

  const local = dayjs.utc(utcValue).tz(tz || "UTC");
  return {
    date: local.format("YYYY-MM-DD"),
    time: local.format("HH:mm"),
  };
};

// join date + time from the form back into UTC ISO
export const combineLocalPartsToUtcIso = (date, time, tz) => {
  if (!date || !time) return null;

  return dayjs
    .tz(`${date}T${time}`, tz || "UTC")
    .utc()
    .toISOString();
};

export default dayjs;
