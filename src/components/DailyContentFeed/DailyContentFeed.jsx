import React, { useState, useEffect } from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import axios from 'axios';
import { HelperFunction } from '../../util/Helper';

const API_BASE_URL = process.env.REACT_APP_API_URL;
const { getlocalStorageData } = HelperFunction();

const DailyContentFeed = () => {
    const [contents, setContents] = useState([]);
    const [loading, setLoading] = useState(true);

    const getHeaders = () => ({
        Accept: "application/json",
        Authorization: "Bearer " + getlocalStorageData().access_token,
    });

    useEffect(() => {
        const fetchTodayContent = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}daily-content/today`, { headers: getHeaders() });
                if (response.data.status === 200) {
                    setContents(response.data.data);
                }
            } catch (error) {
                console.error("Error fetching daily content:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchTodayContent();
    }, []);

    if (loading) {
        return <div className="text-center my-3">Loading today's content...</div>;
    }

    if (contents.length === 0) {
        return null; // Don't show the widget if there is no content for today
    }

    return (
        <div className="daily-content-feed mt-4 mb-4">
            <h2 className="after-line">Daily Motivation</h2>
            <Row>
                {contents.map((content) => (
                    <Col lg={12} key={content.id} className="mb-4">
                        <Card className="shadow-sm border-0 rounded-4" style={{ backgroundColor: '#f8fbff' }}>
                            <Card.Body className="p-4">
                                <div className="d-flex align-items-center mb-3">
                                    <span className="badge bg-primary rounded-pill me-2" style={{ fontSize: '0.85rem' }}>
                                        {content.type === 'micro_learning' ? '💡 Read' : content.type === 'audio' ? '🎧 Listen' : '🎥 Watch'}
                                    </span>
                                    <h4 className="mb-0 fw-bold" style={{ color: '#0A2540' }}>{content.title}</h4>
                                </div>

                                {content.type === 'micro_learning' && (
                                    <p className="text-muted mb-0" style={{ fontSize: '1.1rem', lineHeight: '1.6' }}>
                                        {content.description}
                                    </p>
                                )}

                                {content.type === 'audio' && content.media_url && (
                                    <div className="audio-player-container">
                                        <audio controls className="w-100 mt-2">
                                            <source src={content.media_url} />
                                            Your browser does not support the audio element.
                                        </audio>
                                    </div>
                                )}

                                {content.type === 'video' && content.media_url && (
                                    <div className="video-player-container">
                                        <video controls className="w-100 rounded-3 mt-2" style={{ maxHeight: '400px' }}>
                                            <source src={content.media_url} />
                                            Your browser does not support the video element.
                                        </video>
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </div>
    );
};

export default DailyContentFeed;
