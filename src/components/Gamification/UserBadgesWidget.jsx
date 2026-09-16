import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HelperFunction } from '../../util/Helper';
import { Card, Row, Col, Badge, Spinner } from 'react-bootstrap';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const { getlocalStorageData } = HelperFunction();

const UserBadgesWidget = () => {
    const [badges, setBadges] = useState([]);
    const [loading, setLoading] = useState(true);

    const getHeaders = () => ({
        Accept: "application/json",
        Authorization: "Bearer " + getlocalStorageData().access_token,
    });

    useEffect(() => {
        const fetchBadges = async () => {
            try {
                const res = await axios.get(API_BASE_URL + 'user-badges', { headers: getHeaders() });
                if (res.data.status === 200) {
                    setBadges(res.data.data);
                }
            } catch (error) {
                console.error("Error fetching user badges", error);
            } finally {
                setLoading(false);
            }
        };

        fetchBadges();
    }, []);

    if (loading) {
        return (
            <div className="task-trakingouter mb-4">
                <Card className="task-trakingcard border-0 shadow-sm p-4 text-center">
                    <Spinner animation="border" variant="primary" />
                </Card>
            </div>
        );
    }

    return (
        <div className="task-trakingouter mb-4">
            <div className="task-trakingcard">
                <h2 className="after-line m-0 mb-4">My Badges & Trophies</h2>
                
                {badges.length === 0 ? (
                    <div className="text-muted text-center py-4">
                        <p>No badges earned yet. Keep completing habits and earning points!</p>
                    </div>
                ) : (
                    <Row className="g-3">
                        {badges.map((badge) => (
                            <Col xs={6} md={4} lg={3} key={badge.id}>
                                <Card className="h-100 border-0 shadow-sm text-center p-3" style={{ background: 'linear-gradient(145deg, #f8f9fa, #e9ecef)', borderRadius: '15px' }}>
                                    <div className="mb-2 d-flex justify-content-center align-items-center" style={{ height: '80px' }}>
                                        {badge.image ? (
                                            <img src={`${process.env.REACT_APP_STORAGE_URL || 'http://localhost:8000/storage/'}${badge.image}`} alt={badge.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                        ) : (
                                            <div style={{ fontSize: '3rem' }}>
                                                {badge.type === 'trophy' ? '🏆' : '🏅'}
                                            </div>
                                        )}
                                    </div>
                                    <h6 className="fw-bold text-dark mb-1">{badge.name}</h6>
                                    <small className="text-muted d-block mb-2">{badge.points_required} Pts</small>
                                    <Badge bg={badge.type === 'trophy' ? 'warning' : 'primary'} text={badge.type === 'trophy' ? 'dark' : 'light'} className="rounded-pill w-75 mx-auto">
                                        {badge.type === 'trophy' ? 'Trophy' : 'Badge'}
                                    </Badge>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </div>
        </div>
    );
};

export default UserBadgesWidget;
