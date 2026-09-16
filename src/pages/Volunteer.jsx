import React, { useEffect, useState } from 'react';
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
import SideBar from '../components/Sidebar';
import PageLoader from '../components/PageLoader';
import { useDispatch, useSelector } from 'react-redux';
import { Col, Container, Row, Modal, Button, Form,Spinner  } from 'react-bootstrap';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import TimePicker from 'react-time-picker';
import { addAvailabilityAsync, fetchAvailabilityAsync, deleteEventAvailabilityAsync,fetchEventDetailsAsync } from '../redux/auth/eventSlice';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import moment from 'moment';
import Swal from 'sweetalert2';
import { json } from 'react-router-dom';

const Volunteer = () => {
    const dispatch = useDispatch();
    const { auth: { loading }, user: { userLoading } } = useSelector((state) => state);
    const { errors } = useSelector((state) => state);

    const [toggleClass, setToggleClass] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [eventDateRange, setEventDateRange] = useState([null, null]);
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const [timeSlots, setTimeSlots] = useState([]);
    const [availability, setAvailability] = useState([]);
    const [isAvailabilityAdded, setIsAvailabilityAdded] = useState(false);
    const [currentDate, setCurrentDate] = useState(moment().startOf('month'));
    const [error, setError] = useState('');
    const [selectedEvent, setSelectedEvent] = useState(null);

    const handleCloseAddModal = () => {
        setShowAddModal(false);
        resetAddModal();
    };

    const handleShowAddModal = () => {
        setShowAddModal(true);
        resetAddModal();
    };

    const handleCloseViewModal = () => {
        setShowViewModal(false);
        setSelectedEvent(null);
    };

    const handleShowViewModal = (event) => {
        let eventId = event._def.extendedProps.event_id;
        if(eventId == null) return false;
        dispatch(fetchEventDetailsAsync({'event_id':eventId})).then((result) => {
            const payload = result.payload;
            if (payload.status) {
                setSelectedEvent(payload.data);
            }
        });
        setShowViewModal(true); //open event details 
    };

    const resetAddModal = () => {
        setTimeSlots([]);
        setEventDateRange([null, null]);
        setStartTime('');
        setEndTime('');
        setError('');
    };

    useEffect(() => {
        const formData = {
            month: currentDate.month() + 1,
            year: currentDate.year(),
        };
        dispatch(fetchAvailabilityAsync(formData)).then((result) => {
            const payload = result.payload;
            if (payload.status) {
                setAvailability(payload.data);
            }
        });
    }, [currentDate, isAvailabilityAdded]);

    const handleSaveEvent = (e) => {
        e.preventDefault();
        if (!eventDateRange[0] || !eventDateRange[1]) {
            setError({ date: ['Please select both start and end dates.'] });
            return;
        }
        let formData = {
            start_date: moment(eventDateRange[0]).format('YYYY-MM-DD'),
            end_date: moment(eventDateRange[1]).format('YYYY-MM-DD'),
            time_slots: timeSlots,
        };
        dispatch(addAvailabilityAsync(formData)).then((result) => {
            const payload = result.payload;
            if (payload.status) {
                handleCloseAddModal();
                setIsAvailabilityAdded(!isAvailabilityAdded);
            } else if (payload.response.status === 422) {
                setError(payload.response.data.errors);
            }
        });
    };

    // const handleAddTimeSlot = () => {
    //     if (startTime && endTime) {
            
    //         setTimeSlots([...timeSlots, { start_time: startTime, end_time: endTime }]);
    //         setStartTime('');
    //         setEndTime('');
    //         setError('');  // Clear any previous error
    //     } else {
    //         setError({ time_slots: ['Please provide both start and end times.'] });
    //     }
    // };
    const formatTime = (time) => {
        return moment(time, 'HH:mm').format('h:mm A');
    };
    const handleAddTimeSlot = () => {
        const formattedStartTime = moment(startTime, 'HH:mm');
        const formattedEndTime = moment(endTime, 'HH:mm');

        if (!startTime || !endTime) {
            setError({ time_slots: ['Please select both start and end times.'] });
        } 
        else if (formattedStartTime.isSame(formattedEndTime)) {
            setError({ time_slots: ['The end time must be after the start time.'] });
        } 
        else {
            const formattedStartTimeStr = formatTime(startTime);
            const formattedEndTimeStr = formatTime(endTime);
            setTimeSlots([...timeSlots, { start_time: formattedStartTimeStr, end_time: formattedEndTimeStr }]);
            setStartTime('');
            setEndTime('');
            setError('');
        }
    };

    const handleRemoveSlot = (index) => {
        const newSlots = timeSlots.filter((_, i) => i !== index);
        setTimeSlots(newSlots);
    };

    const handleEventClick = (eventClickInfo) => {
        handleShowViewModal(eventClickInfo.event);
    };

    const handleRemoveEvent = (eventId) => {
        Swal.fire({
            text: "Are you sure you want to delete?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes"
        }).then((result) => {
            if (result.isConfirmed) {
                dispatch(deleteEventAvailabilityAsync(eventId)).then((result) => {
                    const payload = result.payload;
                    if (payload.status === true) {
                        const updatedAvailability = availability.filter(event => event.id !== Number(eventId));
                        setAvailability(updatedAvailability);
                    }
                });
            }
        });
    };

    const renderEventContent = (eventInfo) => (
        <>
            <div className={eventInfo.event.extendedProps.event_id ? 'availability-confirm':''} onClick={(e)=>handleEventClick(eventInfo)}>
                <span>{eventInfo.event.title}</span>
                <button
                    onClick={() => handleRemoveEvent(eventInfo.event.id)}
                    style={{ color: 'white', cursor: 'pointer', border: 'none' }}
                >
                    &times;
                </button>
            </div>
            <button onClick={() => handleRemoveEvent(eventInfo.event.id)} style={{ color: 'red', cursor: 'pointer', border: 'none', background: 'none' }}>&times;
            </button>
        </>
    );

    const handleDateSet = (dateInfo) => {
        setCurrentDate(moment(dateInfo.view.currentStart).startOf('month'));
    };

    return (
        <>
            {loading ? <PageLoader /> : ''}
            <NavbarTop />
            <div className={toggleClass ? "maincontentouter opensidebar" : "maincontentouter"}>
                <div className='leftsidebar'>
                    <SideBar setToggleClass={setToggleClass} toggleClass={toggleClass} />
                </div>
                <div className='maincontent'>
                    <div className='dashboardtext'>
                        <Container>
                            <Row className='row-gap-24'>
                                <Col sm={12}>
                                    <div className='d-flex align-items-center justify-content-between mb-4 TopTitleBtn'>
                                        <h2 className='after-line line-bottom-space'>Volunteer</h2>
                                        <Button variant="primary" onClick={handleShowAddModal}>
                                            Add Availability
                                        </Button>
                                    </div>
                                    <FullCalendar
                                        plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
                                        initialView="dayGridMonth"
                                        headerToolbar={{
                                            left: 'prev,next today',
                                            center: 'title',
                                            right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
                                        }}
                                        weekends={true}
                                        events={availability}
                                        eventContent={renderEventContent}
                                        datesSet={handleDateSet}
                                        dayMaxEvents={2}
                                    />
                                </Col>
                            </Row>
                        </Container>
                    </div>
                    <CopyFooter />
                </div>
            </div>

            {/* Modal for Adding Event */}
            <Modal show={showAddModal} onHide={handleCloseAddModal} centered className='commonModal'>
                <Form onSubmit={handleSaveEvent} className='AddEventModal'>
                    <Modal.Header closeButton>
                        <Modal.Title>Add Availability</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <Form.Group controlId="formEventDate">
                            <Form.Label className='w-100'> Date</Form.Label>
                            <DatePicker
                                selected={eventDateRange[0]}
                                onChange={(dates) => {
                                    const [start, end] = dates;
                                    setEventDateRange([start, end]);
                                    setTimeSlots([]);
                                }}
                                startDate={eventDateRange[0]}
                                endDate={eventDateRange[1]}
                                selectsRange
                                className='form-control'
                                placeholderText="Select a date range"
                                dateFormat="yyyy-MM-dd"
                                required
                                minDate={new Date()}
                            />
                            {error.date && <p className='error'>{error.date[0]}</p>}
                        </Form.Group>
                        <Form.Group controlId="formEventTime" className='mt-4'>
                            <Form.Label>Time Slots</Form.Label>
                            <div className="timeSlotArea">
                                <TimePicker
                                    onChange={setStartTime}
                                    value={startTime}
                                    disableClock
                                    format="h a"
                                    hourPlaceholder="HH"
                                />
                                <span>To</span>
                                <TimePicker
                                    onChange={setEndTime}
                                    value={endTime}
                                    disableClock
                                    format="h a"
                                    hourPlaceholder="HH"
                                />
                            </div>
                            {error.time_slots && <p className='error mb-0 mt-1'>{error.time_slots[0]}</p>}
                            <Button variant="secondary" onClick={handleAddTimeSlot} className='mt-2'>
                                Add Time Slot
                            </Button>
                            <ul className="time-slot-list">
                                {timeSlots.map((slot, index) => (
                                    <li key={index}>
                                        {moment(slot.start_time, 'HH:mm:ss').format('h a')} to {moment(slot.end_time, 'HH:mm:ss').format('h a')}
                                        <span onClick={() => handleRemoveSlot(index)}>&times;</span>
                                    </li>
                                ))}
                            </ul>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={handleCloseAddModal}>
                            Close
                        </Button>
                        <Button variant="primary" type="submit">
                            Save Changes
                        </Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            {/* Modal for Viewing Event */}
            <Modal show={showViewModal} onHide={handleCloseViewModal} centered className='commonModal'>
                <Modal.Header closeButton>
                    <Modal.Title>View Event</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className='text-center'>
                    {selectedEvent == null && <Spinner animation="border" role="status"><span className="visually-hidden">Loading...</span></Spinner>}</div>
                    {selectedEvent && (
                        <>
                            <div className='view_event_row'>
                                <div className='half_col'>
                                    <p><strong>Title:</strong> {selectedEvent.title}</p>
                                    <p><strong>Start:</strong> {selectedEvent.formatted_event_date} {selectedEvent.start_time}</p>
                                    <p><strong>End:</strong> {selectedEvent.formatted_event_date} {selectedEvent.end_time} </p>
                                </div>
                                <div className='half_col'>
                                    <p><img className="event-detail-img" src={selectedEvent.image_url}/></p>
                                </div>
                            </div>
                            <p><strong>Description:</strong> <div dangerouslySetInnerHTML={{ __html:selectedEvent.description }} /> </p>
                                                    </>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseViewModal}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
};

export default Volunteer;
