import dayjs from "dayjs";
import utc from "dayjs/plugin/utc.js";
import timezone from "dayjs/plugin/timezone.js";

dayjs.extend(utc);
dayjs.extend(timezone);

// check if timezone is valid
export const isValidTimezone = (tz) => {
  if (!tz || typeof tz !== "string") return false;

  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

// convert local time to utc
export const zonedLocalToUtc = (localDateTime, tz) => {
  return dayjs.tz(localDateTime, tz).utc().toDate();
};

export default dayjs;
