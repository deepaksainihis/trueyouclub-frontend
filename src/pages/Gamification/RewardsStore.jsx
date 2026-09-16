import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Row, Col, Card, Button, Modal, Form } from 'react-bootstrap';
import { fetchRewardsAsync, redeemRewardAsync } from '../../redux/gamification/gamificationSlice';
import NavbarTop from '../../components/NavbarTop';
import SideBar from '../../components/Sidebar';
import CopyFooter from '../../components/CopyFooter';
import PageLoader from '../../components/PageLoader';
import { toast } from 'react-toastify';

const API_BASE_URL = process.env.REACT_APP_API_URL;

const RewardsStore = () => {
    const [toggleClass, setToggleClass] = useState(false);
    const dispatch = useDispatch();
    const { rewards, loading } = useSelector((state) => state.gamification);
    const { userLoading } = useSelector((state) => state.user);

    const [showModal, setShowModal] = useState(false);
    const [selectedReward, setSelectedReward] = useState(null);
    const [shippingAddress, setShippingAddress] = useState('');

    useEffect(() => {
        dispatch(fetchRewardsAsync());
    }, [dispatch]);

    const handleRedeemClick = (reward) => {
        setSelectedReward(reward);
        setShowModal(true);
    };

    const confirmRedeem = () => {
        if (!shippingAddress.trim()) {
            toast.error("Shipping address is required");
            return;
        }

        dispatch(redeemRewardAsync({
            reward_id: selectedReward.id,
            shipping_address: shippingAddress
        })).then((res) => {
            if (res.payload?.status === 200) {
                toast.success("Reward redeemed successfully!");
                setShowModal(false);
                setShippingAddress('');
                dispatch(fetchRewardsAsync());
            } else {
                toast.error(res.payload?.message || "Failed to redeem reward");
            }
        });
    };

    return (
        <>
            {loading || userLoading ? <PageLoader /> : <>
                <NavbarTop />
                <div className={toggleClass ? "maincontentouter opensidebar" : "maincontentouter"}>
                    <div className='leftsidebar'>
                        <SideBar setToggleClass={setToggleClass} toggleClass={toggleClass} />
                    </div>
                    <div className='maincontent'>
                        <div className='dashboardtext'>
                            <Container>
                                <h2 className="mb-4">Rewards Store</h2>
                                <Row>
                                    {rewards.map((reward) => (
                                        <Col key={reward.id} md={4} sm={6} className="mb-4">
                                            <Card className="h-100 shadow-sm">
                                                <Card.Img 
                                                    variant="top" 
                                                    src={reward.image_path ? `${API_BASE_URL.replace(/\/api\/?$/, '')}/storage/${reward.image_path}` : "/asset/images/no-image.jpg"} 
                                                    onError={(e) => { e.target.onerror = null; e.target.src = "/asset/images/no-image.jpg" }}
                                                    style={{ height: '200px', objectFit: 'cover' }} 
                                                />
                                                <Card.Body className="d-flex flex-column">
                                                    <Card.Title>{reward.title}</Card.Title>
                                                    <Card.Text className="text-muted">{reward.description}</Card.Text>
                                                    <div className="mt-auto">
                                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                                            <span className="fw-bold text-primary">{reward.points_cost} pts</span>
                                                            <span className="badge bg-secondary">{reward.stock} left</span>
                                                        </div>
                                                        <Button 
                                                            variant="primary" 
                                                            className="w-100" 
                                                            disabled={reward.stock <= 0}
                                                            onClick={() => handleRedeemClick(reward)}
                                                        >
                                                            {reward.stock > 0 ? 'Redeem' : 'Out of Stock'}
                                                        </Button>
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    ))}
                                    {rewards.length === 0 && (
                                        <Col>
                                            <p className="text-center text-muted">No rewards available in the store right now.</p>
                                        </Col>
                                    )}
                                </Row>
                            </Container>
                        </div>
                        <CopyFooter />
                    </div>
                </div>
            </>}

            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton>
                    <Modal.Title>Redeem Reward</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedReward && (
                        <>
                            <p>You are about to redeem <strong>{selectedReward.title}</strong> for <strong>{selectedReward.points_cost} points</strong>.</p>
                            <Form.Group className="mb-3">
                                <Form.Label>Shipping Address</Form.Label>
                                <Form.Control 
                                    as="textarea" 
                                    rows={3} 
                                    value={shippingAddress}
                                    onChange={(e) => setShippingAddress(e.target.value)}
                                    placeholder="Enter your full shipping address..."
                                />
                            </Form.Group>
                        </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Cancel
                    </Button>
                    <Button variant="primary" onClick={confirmRedeem}>
                        Confirm Redeem
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default RewardsStore;
