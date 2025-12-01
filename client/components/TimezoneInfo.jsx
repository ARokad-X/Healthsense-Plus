import React, { useState, useEffect } from "react";
import { Clock } from "lucide-react";
import { getCurrentIndiaTime, formatDateTimeInIndiaTime } from "@/lib/timezone";

const TimezoneInfo = () => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(
        formatDateTimeInIndiaTime(new Date(), {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }),
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
      <Clock className="h-3 w-3 mr-1" />
      <span>{currentTime} IST</span>
    </div>
  );
};

export default TimezoneInfo;
