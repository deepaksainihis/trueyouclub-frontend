import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchLeaderboardAsync } from '../../redux/gamification/gamificationSlice';
import { Row, Col, Card } from 'react-bootstrap';

const LeaderboardWidget = () => {
    const dispatch = useDispatch();
    const { leaderboard, loading } = useSelector((state) => state.gamification);

    useEffect(() => {
        dispatch(fetchLeaderboardAsync());
    }, [dispatch]);

    return (
        <div className="task-trakingouter mt-4">
            <div className="task-trakingcard">
                <h2 className="after-line">Leaderboard - Top 10</h2>
                <Row>
                    <Col>
                        <Card className="border-0 shadow-sm">
                            <Card.Body>
                                {loading ? (
                                    <p>Loading leaderboard...</p>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-hover align-middle">
                                            <thead>
                                                <tr>
                                                    <th>Rank</th>
                                                    <th>Name</th>
                                                    <th>Points</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {leaderboard.map((user, index) => (
                                                    <tr key={user.id}>
                                                        <td>
                                                            {index === 0 && <span className="badge bg-warning text-dark me-2">🥇 1st</span>}
                                                            {index === 1 && <span className="badge bg-secondary me-2">🥈 2nd</span>}
                                                            {index === 2 && <span className="badge bg-danger me-2">🥉 3rd</span>}
                                                            {index > 2 && <span className="fw-bold text-muted">#{index + 1}</span>}
                                                        </td>
                                                        <td>{user.name}</td>
                                                        <td className="fw-bold text-primary">{user.points} pts</td>
                                                    </tr>
                                                ))}
                                                {leaderboard.length === 0 && (
                                                    <tr>
                                                        <td colSpan="3" className="text-center text-muted">No data available</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default LeaderboardWidget;
