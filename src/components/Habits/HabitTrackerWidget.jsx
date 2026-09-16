import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HelperFunction } from '../../util/Helper';
import { toast } from 'react-toastify';
import { Button, Form, ListGroup, Badge } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { fetchLeaderboardAsync } from '../../redux/gamification/gamificationSlice';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const { getlocalStorageData } = HelperFunction();

const HabitTrackerWidget = () => {
    const [habits, setHabits] = useState([]);
    const [loading, setLoading] = useState(true);
    const dispatch = useDispatch();


    const getHeaders = () => ({
        Accept: "application/json",
        Authorization: "Bearer " + getlocalStorageData().access_token,
    });

    const fetchHabitsAndStats = async () => {
        try {
            const resHabits = await axios.get(API_BASE_URL + 'habits/today', { headers: getHeaders() });
            if (resHabits.data.status === 200) {
                setHabits(resHabits.data.data);
            }

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHabitsAndStats();
    }, []);

    const handleCheckIn = async (id) => {
        const habitToUpdate = habits.find(h => h.id === id);
        const isNowCompleted = !habitToUpdate.completed_today;

        setHabits(prevHabits => prevHabits.map(h => 
            h.id === id ? { ...h, completed_today: isNowCompleted } : h
        ));

        try {
            const res = await axios.post(API_BASE_URL + `habits/${id}/check-in`, {}, { headers: getHeaders() });
            if (res.data.status === 200) {
                if (isNowCompleted) {
                    toast.success("Habit completed!");
                } else {
                    toast.info("Habit unmarked.");
                }
                fetchHabitsAndStats();
                dispatch(fetchLeaderboardAsync());
            } else {
                fetchHabitsAndStats();
                dispatch(fetchLeaderboardAsync());
            }
        } catch (error) {
            toast.error("Error updating habit.");
            fetchHabitsAndStats();
        }
    };


    if (loading) return <div>Loading habits...</div>;

    return (
        <div className="task-trakingouter mb-4">
            <div className="task-trakingcard">
                <div className="d-flex justify-content-between align-items-center">
                    <h2 className="after-line m-0">Daily Habits</h2>
                </div>
                
                <ListGroup variant="flush">
                    {habits.length === 0 ? (
                        <ListGroup.Item className="text-muted text-center py-0 border-0">No habits added yet. Start building your routine!</ListGroup.Item>
                    ) : (
                        habits.map(habit => (
                            <ListGroup.Item key={habit.id} className="d-flex justify-content-between align-items-center px-0 border-bottom">
                                <Form.Check 
                                    type="checkbox"
                                    id={`habit-${habit.id}`}
                                    label={<span style={{ textDecoration: habit.completed_today ? 'line-through' : 'none', color: habit.completed_today ? '#aaa' : '#000', fontSize: '18px' }}>{habit.title} <Badge bg="warning" text="dark" className="ms-2" style={{fontSize: '12px'}}>🔥 {habit.current_streak}</Badge> <Badge bg="info" className="ms-1" style={{fontSize: '12px'}}>🏆 Best: {habit.longest_streak}</Badge></span>}
                                    checked={habit.completed_today}
                                    onChange={() => handleCheckIn(habit.id)}
                                />

                            </ListGroup.Item>
                        ))
                    )}
                </ListGroup>

            </div>
        </div>
    );
};

export default HabitTrackerWidget;
