// Timezone utility for India/Kolkata timezone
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

export const formatTimeInIndiaTime = (date, options = {}) => {
  if (!date) return "";

  const dateObj = new Date(date);

  const defaultOptions = {
    timeZone: INDIA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    ...options,
  };

  return dateObj.toLocaleTimeString("en-IN", defaultOptions);
};

export const getCurrentIndiaTime = () => {
  return new Date().toLocaleString("en-IN", {
    timeZone: INDIA_TIMEZONE,
  });
};

export const convertToIndiaTime = (date) => {
  if (!date) return null;

  const dateObj = new Date(date);
  return new Date(
    dateObj.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }),
  );
};

export const getIndiaTimeZoneOffset = () => {
  const now = new Date();
  const indiaTime = new Date(
    now.toLocaleString("en-US", { timeZone: INDIA_TIMEZONE }),
  );
  const localTime = new Date(now.toLocaleString());

  return (indiaTime.getTime() - localTime.getTime()) / (1000 * 60 * 60); // in hours
};

// Helper to format date for input fields in India timezone
export const formatDateForInput = (date) => {
  if (!date) return "";

  const indiaDate = convertToIndiaTime(date);
  return indiaDate.toISOString().split("T")[0];
};

// Helper to create date in India timezone
export const createIndiaDate = (year, month, day, hour = 0, minute = 0) => {
  // Create date string in India timezone format
  const dateString = `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}T${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}:00`;

  // Parse as if it's in India timezone
  const tempDate = new Date(dateString);
  const offset = getIndiaTimeZoneOffset();

  return new Date(tempDate.getTime() - offset * 60 * 60 * 1000);
};
