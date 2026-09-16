import React, { useEffect, useState, useRef } from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import NavbarTop from "../components/NavbarTop";
import CopyFooter from "../components/CopyFooter";
import SideBar from "../components/Sidebar";
import { Container, Card, Form, Button, Row, Col, Badge, Dropdown, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";

import { fetchUserDetailsAsync } from "../redux/auth/authSlice";
import { collection, query, onSnapshot, orderBy, addDoc, doc, setDoc, getDocs, where, deleteDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "../config/firebase";
import moment from "moment";
import PageLoader from "../components/PageLoader";
import { fetchChatRooms, fetchRoomMembers, joinRoom, leaveRoom, blockUser, blockUserAdmin, reportMessage, uploadChatFile } from "../request/user/community.service";
import EmojiPicker from 'emoji-picker-react';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';

const ChatRoom = () => {
    const { roomId } = useParams();
    const [toggleClass, setToggleClass] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [roomDetails, setRoomDetails] = useState(null);
    const [loading, setLoading] = useState(true);
    const [members, setMembers] = useState([]);
    const [isMember, setIsMember] = useState(false);
    const [isBlocked, setIsBlocked] = useState(false);
    const [checkingMembership, setCheckingMembership] = useState(true);
    const [membersFetched, setMembersFetched] = useState(false);
    const [presenceData, setPresenceData] = useState({});
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const [uploadingFile, setUploadingFile] = useState(false);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const dispatch = useDispatch();
    const location = useLocation();
    const searchParams = new URLSearchParams(useLocation().search);
    const isEmbed = searchParams.get("embed") === "true";
    const forceAdmin = searchParams.get("forceAdmin") === "true";

    const { responseData } = useSelector((state) => state.auth);
    let user = responseData?.data;

    const dummyAdmin = React.useMemo(() => ({
        id: 1,
        name: "Admin",
        role: 1,
        profile_image_url: "/asset/images/user-2.svg"
    }), []);

    if (forceAdmin) {
        user = dummyAdmin;
    }

    const isAdmin = forceAdmin || (user?.role?.id == 1 || user?.role == 1); // Assuming 1 is Admin

    const loadMembers = async () => {
        try {
            const roomMembers = await fetchRoomMembers(roomId);
            setMembers(roomMembers);

            if (user) {
                const myMembership = roomMembers.find(m => String(m.id) === String(user.id));
                setIsMember(!!myMembership);
                setIsBlocked(myMembership?.pivot?.is_blocked == 1);
            }
        } catch (err) {
            console.error("Failed to fetch members", err);
        } finally {
            setMembersFetched(true);
            setCheckingMembership(false);
        }
    };

    useEffect(() => {
        if (user && membersFetched) {
            const myMembership = members.find(m => String(m.id) === String(user.id));
            setIsMember(!!myMembership);
            setIsBlocked(myMembership?.pivot?.is_blocked == 1);
        }
    }, [user, members, membersFetched]);

    useEffect(() => {
        if (isEmbed) {
            dispatch(fetchUserDetailsAsync());
        }
    }, [isEmbed, dispatch]);

    useEffect(() => {
        // Fetch room details and members
        dispatch(fetchChatRooms()).then((result) => {
            if (result.payload && Array.isArray(result.payload)) {
                const currentRoom = result.payload.find(r => r.id.toString() === roomId);
                setRoomDetails(currentRoom);
            }
        }).catch(err => console.error("Failed to fetch chat rooms", err));

        loadMembers();

        // Setup Firebase Message Listener
        const messagesRef = collection(db, `chat_rooms/${roomId}/messages`);
        const q = query(messagesRef, orderBy("createdAt", "asc"));

        const unsubscribeMessages = onSnapshot(q, (snapshot) => {
            const msgs = [];
            snapshot.forEach((doc) => {
                msgs.push({ id: doc.id, ...doc.data() });
            });
            setMessages(msgs);
            setLoading(false);
            scrollToBottom();
        }, (error) => {
            console.error("Firebase message error:", error);
            setLoading(false);
        });

        // Setup Firebase Presence Listener
        const presenceRef = collection(db, "presence");
        const unsubscribePresence = onSnapshot(presenceRef, (snapshot) => {
            const pData = {};
            snapshot.forEach((doc) => {
                pData[doc.id] = doc.data().online;
            });
            setPresenceData(pData);
        });

        // Mark self as online
        if (user) {
            const userPresenceRef = doc(db, "presence", String(user.id));
            setDoc(userPresenceRef, { online: true, lastSeen: serverTimestamp() }, { merge: true });

            const handleUnload = () => {
                setDoc(userPresenceRef, { online: false, lastSeen: serverTimestamp() }, { merge: true });
            };
            window.addEventListener("beforeunload", handleUnload);

            return () => {
                unsubscribeMessages();
                unsubscribePresence();
                handleUnload();
                window.removeEventListener("beforeunload", handleUnload);
            };
        }

        return () => {
            unsubscribeMessages();
            unsubscribePresence();
        };
    }, [roomId, dispatch, user]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        const canSend = isMember || isAdmin;
        if ((!newMessage.trim() && !uploadingFile) || !user || !canSend || isBlocked) return;

        try {
            const messagesRef = collection(db, `chat_rooms/${roomId}/messages`);
            await addDoc(messagesRef, {
                text: newMessage || "",
                userId: user?.id || "",
                userName: user?.name || "Unknown User",
                userAvatar: user?.profile_image_url || user?.profile_image || "",
                createdAt: serverTimestamp(),
                isDeleted: false,
                fileUrl: null,
                fileType: null,
                fileName: null
            });
            setNewMessage("");
            setShowEmojiPicker(false);
        } catch (error) {
            console.error("Error sending message: ", error);
            toast.error("Error sending message: " + error.message);
        }
    };

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        const canSend = isMember || isAdmin;
        if (!file || !user || !canSend || isBlocked) return;

        setUploadingFile(true);
        try {
            const uploadRes = await uploadChatFile(roomId, file);
            if (uploadRes.success) {
                const messagesRef = collection(db, `chat_rooms/${roomId}/messages`);
                await addDoc(messagesRef, {
                    text: "",
                    userId: user?.id || "",
                    userName: user?.name || "Unknown User",
                    userAvatar: user?.profile_image_url || user?.profile_image || "",
                    createdAt: serverTimestamp(),
                    isDeleted: false,
                    fileUrl: uploadRes.file_url,
                    fileType: uploadRes.file_type,
                    fileName: uploadRes.file_name
                });
            }
        } catch (error) {
            console.error("File upload failed", error);
            toast.error("File upload failed");
        } finally {
            setUploadingFile(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    const onEmojiClick = (emojiObject) => {
        setNewMessage(prevInput => prevInput + emojiObject.emoji);
    };

    const handleDeleteMessage = async (messageId) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "Do you want to delete this message?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete it!"
        });

        if (result.isConfirmed) {
            try {
                await deleteDoc(doc(db, `chat_rooms/${roomId}/messages`, messageId));
                Swal.fire('Deleted!', 'Message deleted successfully.', 'success');
            } catch (error) {
                console.error("Error deleting message:", error);
                Swal.fire('Error!', 'Failed to delete message.', 'error');
            }
        }
    };

    const handleReportMessage = async (msgId) => {
        const { value: reason } = await Swal.fire({
            title: 'Report Message',
            input: 'text',
            inputLabel: 'Reason for reporting',
            inputPlaceholder: 'Enter your reason here...',
            showCancelButton: true,
            inputValidator: (value) => {
                if (!value) {
                    return 'You need to write something!'
                }
            }
        });

        if (reason) {
            try {
                await reportMessage(roomId, msgId, reason);
                toast.success("Message reported to admins.");
            } catch (err) {
                toast.error("Failed to report message.");
            }
        }
    };

    const handleBlockUser = async (userId) => {
        const confirm = await Swal.fire({
            title: "Are you sure?",
            text: "This user's block status will be toggled.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, toggle it!",
        });

        if (confirm.isConfirmed) {
            try {
                if (forceAdmin) {
                    await blockUserAdmin(roomId, userId);
                } else {
                    await blockUser(roomId, userId);
                }
                toast.success("User block status updated.");
                loadMembers(); // Refresh members list
            } catch (err) {
                console.error("Failed to block user", err);
                toast.error(err?.response?.data?.message || "Failed to update block status.");
            }
        }
    };

    const handleJoin = async () => {
        setLoading(true);
        try {
            await joinRoom(roomId);
            await loadMembers();
        } catch (error) {
            console.error("Failed to join room", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLeave = async () => {
        setLoading(true);
        try {
            await leaveRoom(roomId);
            await loadMembers();
        } catch (error) {
            console.error("Failed to leave room", error);
        } finally {
            setLoading(false);
        }
    };

    const renderMessageContent = (msg) => {
        if (msg.isDeleted) {
            return <div className="text-muted fst-italic">🚫 {msg.text}</div>;
        }

        return (
            <>
                <div>{msg.text}</div>
                {msg.fileUrl && (
                    <div className="mt-2">
                        {msg.fileType && msg.fileType.startsWith("image/") ? (
                            <img src={msg.fileUrl} alt="attachment" style={{ maxWidth: "100%", maxHeight: "200px", borderRadius: "8px" }} />
                        ) : (
                            <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-light">
                                📎 {msg.fileName || "Download Attachment"}
                            </a>
                        )}
                    </div>
                )}
            </>
        );
    };

    const isShareHistoryEnabled = roomDetails ? (roomDetails.share_history !== false && roomDetails.share_history !== 0) : true;
    const hideHistory = !isShareHistoryEnabled && !isAdmin;
    let joinDate = null;
    if (hideHistory && membersFetched && user) {
        const myMembership = members.find(m => String(m.id) === String(user.id));
        if (myMembership && myMembership.pivot && myMembership.pivot.created_at) {
            joinDate = new Date(myMembership.pivot.created_at);
        }
    }

    const visibleMessages = messages.filter(msg => {
        if (hideHistory && joinDate && msg.createdAt) {
            const msgDate = msg.createdAt.toDate();
            return msgDate >= joinDate;
        }
        return true;
    });

    return (
        <>
            {loading && <PageLoader />}
            {!isEmbed && <NavbarTop />}
            <div className={!isEmbed ? (toggleClass ? "maincontentouter opensidebar" : "maincontentouter") : ""} style={isEmbed ? { padding: 0 } : {}}>
                {!isEmbed && (
                    <div className="leftsidebar">
                        <SideBar setToggleClass={setToggleClass} toggleClass={toggleClass} />
                    </div>
                )}
                <div className={!isEmbed ? "maincontent" : "w-100 p-2 p-md-3"}>
                    <div className="dashboardtext">
                        <Container fluid>
                            <div className="d-flex align-items-center justify-content-between mb-4">
                                <div className="d-flex align-items-center">
                                    {!isEmbed && (
                                        <Link to="/community" className="btn btn-light me-3">
                                            <i data-feather="arrow-left"></i> Back
                                        </Link>
                                    )}
                                    <h2 className="mb-0">
                                        {roomDetails ? roomDetails.name : "Loading Room..."}
                                    </h2>
                                </div>
                                {isMember && !isAdmin && (
                                    <Button variant="outline-danger" size="sm" onClick={handleLeave}>
                                        Leave Group
                                    </Button>
                                )}
                            </div>

                            <Row>
                                {/* Chat Area */}
                                <Col md={8} lg={9}>
                                    <Card className="shadow-sm border-0" style={{ height: "calc(100vh - 180px)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                        <Card.Body className="d-flex flex-column position-relative p-3">
                                            {!isMember && !isAdmin && !checkingMembership && (
                                                <div className="position-absolute w-100 h-100 top-0 start-0 d-flex align-items-center justify-content-center bg-white bg-opacity-75" style={{ zIndex: 10, backdropFilter: "blur(5px)", borderRadius: "var(--bs-card-border-radius)" }}>
                                                    <div className="text-center p-4 bg-white rounded shadow">
                                                        <h4 className="mb-3">You are not a member</h4>
                                                        <p className="text-muted mb-4">Join this group to read and send messages.</p>
                                                        <Button variant="primary" size="lg" onClick={handleJoin}>
                                                            Join Group
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                            {checkingMembership && (
                                                <div className="position-absolute w-100 h-100 top-0 start-0 d-flex align-items-center justify-content-center bg-white" style={{ zIndex: 10 }}>
                                                    <Spinner animation="border" variant="primary" />
                                                </div>
                                            )}

                                            <div className="chat-messages mb-3 p-3" style={{ flex: "1 1 0", minHeight: 0, overflowY: "auto", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                                                {visibleMessages.length === 0 && (
                                                    <div className="text-center text-muted mt-5">
                                                        <p>No messages yet. Be the first to say hello!</p>
                                                    </div>
                                                )}
                                                {visibleMessages.map((msg) => {
                                                    const isMe = String(msg.userId) === String(user?.id);
                                                    return (
                                                        <div key={msg.id} className={`d-flex mb-3 ${isMe ? "justify-content-end" : ""}`}>
                                                            {!isMe && (
                                                                <div className="me-2">
                                                                    <img
                                                                        src={(msg.userAvatar && msg.userAvatar !== "" && msg.userAvatar !== "null") ? msg.userAvatar : "/asset/images/user-2.svg"}
                                                                        alt={msg.userName}
                                                                        className="rounded-circle"
                                                                        width="40" height="40"
                                                                        style={{ objectFit: "cover" }}
                                                                    />
                                                                </div>
                                                            )}
                                                            <div className={`p-3 rounded position-relative ${isMe ? "bg-primary text-white" : "bg-white border"}`} style={{ maxWidth: "70%" }}>

                                                                {/* Options Dropdown */}
                                                                {((!isMe && !isAdmin) || (isAdmin && !msg.isDeleted)) && (
                                                                    <div className="position-absolute top-0 end-0 mt-1 me-1">
                                                                        <Dropdown align="end">
                                                                            <Dropdown.Toggle as="div" style={{ cursor: 'pointer', padding: '0 5px', color: isMe ? '#fff' : '#6c757d' }} bsPrefix="custom-toggle">
                                                                                <i data-feather="more-vertical" style={{ width: '14px', height: '14px' }}></i> ⋮
                                                                            </Dropdown.Toggle>
                                                                            <Dropdown.Menu size="sm">
                                                                                {!isMe && !isAdmin && (
                                                                                    <Dropdown.Item onClick={() => handleReportMessage(msg.id)}>🚩 Report</Dropdown.Item>
                                                                                )}
                                                                                {isAdmin && !msg.isDeleted && (
                                                                                    <Dropdown.Item onClick={() => handleDeleteMessage(msg.id)} className="text-danger">🗑️ Delete</Dropdown.Item>
                                                                                )}
                                                                            </Dropdown.Menu>
                                                                        </Dropdown>
                                                                    </div>
                                                                )}

                                                                {isAdmin && (
                                                                    <button
                                                                        className="btn btn-sm btn-link text-danger position-absolute"
                                                                        style={{ top: "5px", right: isMe ? "auto" : "5px", left: isMe ? "5px" : "auto" }}
                                                                        onClick={() => handleDeleteMessage(msg.id)}
                                                                        title="Delete Message"
                                                                    >
                                                                        <i data-feather="trash-2"></i>
                                                                    </button>
                                                                )}

                                                                {!isMe && <div className="fw-bold small mb-1 pe-4">{msg.userName}</div>}
                                                                <div className="pe-2">
                                                                    {renderMessageContent(msg)}
                                                                </div>
                                                                <div className={`small mt-1 ${isMe ? "text-light" : "text-muted"}`} style={{ fontSize: "0.75rem", textAlign: "right" }}>
                                                                    {msg.createdAt ? moment(msg.createdAt.toDate()).format("h:mm A") : "Sending..."}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                                <div ref={messagesEndRef} />
                                            </div>

                                            {isBlocked ? (
                                                <div className="alert alert-danger mb-0 text-center">
                                                    You have been blocked from sending messages in this group.
                                                </div>
                                            ) : (
                                                <div className="position-relative">
                                                    {showEmojiPicker && (
                                                        <div className="position-absolute bottom-100 mb-2 shadow rounded">
                                                            <EmojiPicker onEmojiClick={onEmojiClick} />
                                                        </div>
                                                    )}

                                                    <Form onSubmit={handleSendMessage} className="d-flex align-items-center p-2 chat_bottom_bar">
                                                        <Button variant="link" className="text-secondary" onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-smile text-brand-950" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M8 14s1.5 2 4 2 4-2 4-2"></path><line x1="9" x2="9.01" y1="9" y2="9"></line><line x1="15" x2="15.01" y1="9" y2="9"></line>
                                                            </svg>
                                                        </Button>

                                                        <Button variant="link" className="text-secondary position-relative" onClick={() => fileInputRef.current.click()} disabled={uploadingFile}>
                                                            <svg style={{ width: "20px", height: "20px" }} viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>

                                                            <input
                                                                type="file"
                                                                ref={fileInputRef}
                                                                style={{ display: "none" }}
                                                                onChange={handleFileUpload}
                                                                accept="image/*,application/pdf,.doc,.docx"
                                                            />
                                                        </Button>

                                                        <Form.Control
                                                            type="text"
                                                            placeholder={uploadingFile ? "Uploading attachment..." : "Type a message..."}
                                                            value={newMessage}
                                                            onChange={(e) => setNewMessage(e.target.value)}
                                                            disabled={!user || (!isMember && !isAdmin) || uploadingFile}
                                                            className="border-0 bg-transparent shadow-none"
                                                            style={{ flex: 1 }}
                                                        />
                                                        <Button type="submit" variant="primary" disabled={(!newMessage.trim() && !uploadingFile) || !user || (!isMember && !isAdmin) || uploadingFile}>
                                                            {/* {uploadingFile ? <Spinner size="sm" animation="border" /> : "Send"} */}
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none"  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                                                <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"></path>
                                                                <path d="m21.854 2.147-10.94 10.939"></path>
                                                            </svg>
                                                        </Button>
                                                    </Form>
                                                </div>
                                            )}
                                        </Card.Body>
                                    </Card>
                                </Col>

                                {/* Members Sidebar */}
                                <Col md={4} lg={3} className="mt-3 mt-md-0">
                                    <Card className="shadow-sm border-0" style={{ height: "calc(100vh - 180px)", overflow: "hidden", display: "flex", flexDirection: "column" }}>
                                        <Card.Header className="bg-white border-bottom-0 pt-3">
                                            <h5 className="mb-0">Members ({members.length})</h5>
                                        </Card.Header>
                                        <Card.Body className="overflow-auto p-0" style={{ flex: "1 1 0" }}>
                                            <ul className="list-group list-group-flush">
                                                {members.map(member => {
                                                    const isOnline = presenceData[member.id] === true;
                                                    const isUserBlocked = member.pivot?.is_blocked == 1;
                                                    return (
                                                        <li key={member.id} className="list-group-item d-flex align-items-center border-0 py-3">
                                                            <div className="position-relative me-3">
                                                                <img
                                                                    src={(member.profile_image_url && member.profile_image_url !== "" && member.profile_image_url !== "null") ? member.profile_image_url : "/asset/images/user-2.svg"}
                                                                    alt={member.name}
                                                                    className="rounded-circle"
                                                                    width="40" height="40"
                                                                    style={{ objectFit: "cover", opacity: isUserBlocked ? 0.5 : 1 }}
                                                                />
                                                                {!isUserBlocked && (
                                                                    <span
                                                                        className={`position-absolute bottom-0 end-0 p-1 rounded-circle border border-white ${isOnline ? 'bg-success' : 'bg-secondary'}`}
                                                                        style={{ width: "12px", height: "12px" }}
                                                                        title={isOnline ? "Online" : "Offline"}
                                                                    ></span>
                                                                )}
                                                            </div>
                                                            <div className="flex-grow-1">
                                                                <h6 className={`mb-0 ${isUserBlocked ? 'text-decoration-line-through text-muted' : ''}`}>{member.name}</h6>
                                                                <small className={isUserBlocked ? 'text-danger' : (isOnline ? "text-success" : "text-muted")}>
                                                                    {isUserBlocked ? "Blocked" : (isOnline ? "Online" : "Offline")}
                                                                </small>
                                                            </div>

                                                            {isAdmin && String(member.id) !== String(user?.id) && (
                                                                <div>
                                                                    {!isUserBlocked ? (
                                                                        <Button variant="outline-danger" size="sm" onClick={() => handleBlockUser(member.id)} title="Block User">
                                                                            🚫
                                                                        </Button>
                                                                    ) : (
                                                                        <Button variant="outline-success" size="sm" onClick={() => handleBlockUser(member.id)} title="Unblock User">
                                                                            ✅
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                            {members.length === 0 && (
                                                <div className="text-center text-muted p-4">
                                                    <p>No members yet.</p>
                                                </div>
                                            )}
                                        </Card.Body>
                                    </Card>
                                </Col>
                            </Row>
                        </Container>
                    </div>
                </div>
            </div>
        </>
    );
}

export default ChatRoom;
