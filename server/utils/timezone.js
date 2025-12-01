// Server-side timezone utility for India/Kolkata
const INDIA_TIMEZONE = "Asia/Kolkata";

export const formatDateInIndiaTime = (date, options = {}) => {
  if (!date) return "";

  const dateObj = new Date(date);

  const defaultOptions = {
    timeZone: INDIA_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    ...options,
  };

  return dateObj.toLocaleDateString("en-IN", defaultOptions);
};

export const formatDateTimeInIndiaTime = (date, options = {}) => {
  if (!date) return "";

  const dateObj = new Date(date);

  const defaultOptions = {
    timeZone: INDIA_TIMEZONE,
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    ...options,
  };

  return dateObj.toLocaleString("en-IN", defaultOptions);
};

export const getCurrentIndiaTime = () => {
  return new Date(
    new Date().toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }),
  );
};

export const convertToIndiaTime = (date) => {
  if (!date) return null;

  const dateObj = new Date(date);
  return new Date(
    dateObj.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }),
  );
};

export const getIndiaStartOfDay = (date = new Date()) => {
  const indiaDate = convertToIndiaTime(date);
  indiaDate.setHours(0, 0, 0, 0);
  return indiaDate;
};

export const getIndiaEndOfDay = (date = new Date()) => {
  const indiaDate = convertToIndiaTime(date);
  indiaDate.setHours(23, 59, 59, 999);
  return indiaDate;
};

export const isToday = (date) => {
  const today = getIndiaStartOfDay();
  const checkDate = getIndiaStartOfDay(new Date(date));

  return today.getTime() === checkDate.getTime();
};

export const isFuture = (date) => {
  const now = getCurrentIndiaTime();
  const checkDate = new Date(date);

  return checkDate > now;
};

export default {
  formatDateInIndiaTime,
  formatDateTimeInIndiaTime,
  getCurrentIndiaTime,
  convertToIndiaTime,
  getIndiaStartOfDay,
  getIndiaEndOfDay,
  isToday,
  isFuture,
  INDIA_TIMEZONE,
};
