import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import NavbarTop from "../components/NavbarTop";
import CopyFooter from "../components/CopyFooter";
import SideBar from "../components/Sidebar";
import { Container, Card, Row, Col } from "react-bootstrap";
import PageLoader from "../components/PageLoader";
import { useDispatch } from "react-redux";
import { fetchChatRooms } from "../request/user/community.service";

const Community = () => {
    const [toggleClass, setToggleClass] = useState(false);
    const dispatch = useDispatch();
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        dispatch(fetchChatRooms()).then((result) => {
            if (result.payload && Array.isArray(result.payload)) {
                setRooms(result.payload);
            }
            setLoading(false);
        });
    }, [dispatch]);

    return (
        <>
            {loading && <PageLoader />}
            <NavbarTop />
            <div className={toggleClass ? "maincontentouter opensidebar" : "maincontentouter"}>
                <div className="leftsidebar">
                    <SideBar setToggleClass={setToggleClass} toggleClass={toggleClass} />
                </div>
                <div className="maincontent">
                    <div className="dashboardtext">
                        <Container>
                            <h2 className="after-line mb-4">Community Chat Rooms</h2>
                            <Row className="row-gap-24">
                                {rooms.length > 0 ? (
                                    rooms.map((room) => (
                                        <Col sm={12} md={6} lg={4} key={room.id}>
                                            <Card className="h-100 shadow-sm border-0">
                                                <Card.Body className="d-flex flex-column">
                                                    <Card.Title className="d-flex align-items-center mb-3 text-primary">
                                                        {room.icon && <i data-feather={room.icon} className="me-2"></i>}
                                                        {room.name}
                                                    </Card.Title>
                                                    <Card.Text className="text-muted flex-grow-1">
                                                        {room.description || "Join the conversation."}
                                                    </Card.Text>
                                                    <Link to={`/community/${room.id}`} className="btn btn-primary mt-auto">
                                                        Join Room
                                                    </Link>
                                                </Card.Body>
                                            </Card>
                                        </Col>
                                    ))
                                ) : (
                                    !loading && <p className="text-center w-100">No chat rooms available yet.</p>
                                )}
                            </Row>
                        </Container>
                    </div>
                    <CopyFooter />
                </div>
            </div>
        </>
    );
}

export default Community;
