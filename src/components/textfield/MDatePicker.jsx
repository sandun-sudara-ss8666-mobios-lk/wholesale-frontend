import React, { useState } from "react";
import PropTypes from "prop-types";
import { Box, Button, Typography, Tooltip } from "@mui/material";
import { useThemeConfig } from "../../context/themeHooks.js";

// Helper function to generate calendar days for a specific month
const generateCalendarDays = (year, month) => {
    const days = [];
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);

    const startingDay = firstDayOfMonth.getDay(); // Day of the week of the 1st day
    const totalDays = lastDayOfMonth.getDate(); // Total number of days in the month

    // Add empty cells for days before the 1st day of the month
    for (let i = 0; i < startingDay; i++) {
        days.push(null); // Empty cells before the first day of the month
    }

    // Add actual day numbers to the calendar
    for (let day = 1; day <= totalDays; day++) {
        days.push(day);
    }

    return days;
};

const MDatePicker = ({ title, backgroundColor, placeholder, value, onChange, ...props }) => {
    const { themeConfig } = useThemeConfig();
    const [calendarVisible, setCalendarVisible] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

    const today = new Date();
    const minimumDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3);

    const handleDateClick = (day) => {
        if (day !== null) {
            const clickedDate = new Date(currentYear, currentMonth, day);
            if (clickedDate >= minimumDate) {
                onChange(clickedDate); // Pass the selected date back to the parent component
                setCalendarVisible(false);
            }
        }
    };

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(currentYear - 1);
        } else {
            setCurrentMonth(currentMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(currentYear + 1);
        } else {
            setCurrentMonth(currentMonth + 1);
        }
    };

    const formatDate = (date) => {
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
    };

    const calendarDays = generateCalendarDays(currentYear, currentMonth);

    // Helper function to check if a date is today
    const isToday = (day) => {
        return day &&
            today.getDate() === day &&
            today.getMonth() === currentMonth &&
            today.getFullYear() === currentYear;
    };

    // Helper function to check if a date is selected
    const isSelected = (day) => {
        return day &&
            value?.getDate() === day &&
            value?.getMonth() === currentMonth &&
            value?.getFullYear() === currentYear;
    };

    const isBetweenTodayAndMinimum = (day) => {
        if (!day) return false;
        const current = new Date(currentYear, currentMonth, day);
        return current > today && current < minimumDate;
    };

    return (
        <Box>
            {title && <Typography variant={"subtitle1"}>{title}</Typography>}
            <input
                type="text"
                placeholder={placeholder || "Select Date"}
                value={value ? formatDate(value) : ""}
                onClick={() => setCalendarVisible((prevState) => !prevState)}
                style={{
                    backgroundColor: backgroundColor || "transparent",
                    padding: "8px",
                    fontSize: "16px",
                    borderRadius: "8px",
                    border: `2px solid ${themeConfig.colors.border}`,
                    width: "100%",
                }}
                {...props}
            />
            {calendarVisible && (
                <Box
                    style={{
                        position: "absolute",
                        border: `1px solid ${themeConfig.colors.border}`,
                        borderRadius: "8px",
                        padding: "10px",
                        backgroundColor: themeConfig.colors.background.paper,
                        boxShadow: themeConfig.custom.shadow.z1,
                        zIndex: 1000,
                        marginLeft: "-15px",
                    }}
                >
                    {/* Calendar Controls */}
                    <Box style={{ textAlign: "center", marginBottom: "10px" }}>
                        <Button onClick={handlePrevMonth}>Prev</Button>
                        <span style={{ margin: "0 10px", fontWeight: "bold" }}>
                            {`${new Date(currentYear, currentMonth).toLocaleString("default", { month: "long" })} ${currentYear}`}
                        </span>
                        <Button onClick={handleNextMonth}>Next</Button>
                    </Box>

                    {/* Calendar Days */}
                    <Box
                        style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(7, 1fr)",
                            gridGap: "5px",
                            textAlign: "center",
                        }}
                    >
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                            <Box key={day}>{day}</Box>
                        ))}
                        {calendarDays.map((day, index) => {
                            const clickedDate = new Date(currentYear, currentMonth, day);
                            const isPastDate = day === null || clickedDate < minimumDate;
                            const isTodayDate = isToday(day);
                            const isSelectedDate = isSelected(day);
                            const isBetweenRange = isBetweenTodayAndMinimum(day);

                            return (
                                <Box
                                    key={index}
                                    onClick={() => !isPastDate && handleDateClick(day)}
                                    style={{
                                        padding: "8px",
                                        cursor: isPastDate ? "not-allowed" : "pointer",
                                        backgroundColor: isSelectedDate
                                        ? themeConfig.colors.secondary.main
                                        : isTodayDate
                                            ? themeConfig.colors.info.lighter
                                                : isBetweenRange
                                                    ? "#cfd8dc" // 👈 darker shade for between today and minimumDate
                                                    : "transparent",
                                        color: isPastDate
                                            ? themeConfig.colors.text.primary
                                            : isSelectedDate
                                                ? themeConfig.colors.background.paper
                                                : isTodayDate
                                                    ? themeConfig.colors.primary.main
                                                    : isBetweenRange
                                                        ? themeConfig.colors.text.primary
                                                        : themeConfig.colors.text.primary,
                                        borderRadius: "4px",
                                        border: "none",
                                        opacity: isPastDate ? 0.4 : 1,
                                        minHeight: "30px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    {day}
                                </Box>
                            );
                        })}
                    </Box>
                </Box>
            )}
        </Box>
    );
};

MDatePicker.propTypes = {
    title: PropTypes.string,
    placeholder: PropTypes.string,
    backgroundColor: PropTypes.string,
    value: PropTypes.instanceOf(Date),
    onChange: PropTypes.func.isRequired,
};

export default MDatePicker;
