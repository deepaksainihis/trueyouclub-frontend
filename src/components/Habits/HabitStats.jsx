import React from 'react';
import { Badge } from 'react-bootstrap';

const HabitStats = ({ currentStreak, longestStreak }) => {
    return (
        <div className="habit-stats d-flex gap-2">
            <Badge bg="warning" text="dark" className="p-2" style={{ fontSize: '14px' }}>
                🔥 {currentStreak} Day Streak
            </Badge>
            <Badge bg="info" className="p-2" style={{ fontSize: '14px' }}>
                🏆 Best: {longestStreak}
            </Badge>
        </div>
    );
};

export default HabitStats;
