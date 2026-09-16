import React, { useEffect, useState } from 'react';
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
import SideBar from '../components/Sidebar';
import PageLoader from '../components/PageLoader';
import RequestTable from '../components/RequestTable';
import { useDispatch, useSelector } from 'react-redux';
import { fetchEventAsync,updateEventRequestAsync } from '../redux/auth/eventSlice';
import { Button, ButtonGroup, Card, Col, Container, Image, ListGroup, Modal, Row } from 'react-bootstrap';
import Swal from 'sweetalert2';
import Pagination from '../components/Pagination';

const EventRequests = () => {
    const [toggleClass, setToggleClass] = useState(false);
    const { auth: { loading }, user: { userLoading } } = useSelector((state) => state);

    const [searchText, setSearchText] = useState('');
    const [requestedData, setRequestedData] = useState([]);
    const [activePageNumber,setActivePageNumber] = useState(1);
    const [totalRecord,setTotalRecord] = useState('');
    const [perPageRecord,setPerPageRecord] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [eventData, setEventData] = useState([]);


    const handleCloseModal = () => setShowModal(false);

    const dispatch = useDispatch();

    const fetchData = () => {
        dispatch(fetchEventAsync({activePageNumber:activePageNumber})).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setRequestedData(payload.data.data);
                setTotalRecord(payload.data.total);
                setPerPageRecord(payload.data.per_page);
            }
        })
    }
    useEffect(()=>{
        fetchData();
    },[activePageNumber]);
    const handleShowModal = (data) => {
        setShowModal(true);
        setEventData(data);
    }
    const ConfirmBox = (status,requestId)=>{
        Swal.fire({
            text: `Are you sure want to ${status==1 ? 'Accept' : 'Decline'} this request?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes"
        }).then((result) => {
            if (result.isConfirmed) {
                handleConfirm(status,requestId);
            }
        });
    }

    const handleConfirm = (status,requestId) => {
        let data ={id : requestId, status :status};
        dispatch(updateEventRequestAsync(data)).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                fetchData();
                if (requestedData.length === 1) {
                    setRequestedData([]); 
                }
            }
        });
    }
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
                                    <h2 className='after-line line-bottom-space'>Event Requests</h2>
                                </Col>
                                {
                                    requestedData.length > 0 ?
                                        requestedData.map((data, index) => (
                                          <RequestTable data={data} key={index} handleShowModal={handleShowModal} ConfirmBox={ConfirmBox}/>    
                                    )) :<> <h5 className='text-center'>No data found</h5></>
                                }
                                <Pagination activePageNumber={activePageNumber} setActivePageNumber={setActivePageNumber} totalRecord={totalRecord} perPageRecord={perPageRecord}/>

                            </Row>
                        </Container>
                    </div>
                    <CopyFooter />
                </div>
            </div>

            {/* Modal for Event Show Details */}
            <Modal show={showModal} onHide={handleCloseModal} centered className='commonModal'>
                <Modal.Header closeButton>
                    <Modal.Title>Event Details</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <ul className='eventFullDetails'>
                        <li><span>Event Name</span> <p>{eventData.title}</p></li>
                        <li><span>Event Date/Time</span> <p>{eventData.formatted_event_date} , {eventData.start_time} - {eventData.end_time}</p></li>
                        <li><span>Event description</span> 
                            <p className='EventDescription'>
                            <div dangerouslySetInnerHTML={{ __html: eventData.description }} />
                            </p>
                        </li>
                    </ul>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={handleCloseModal}>
                        Close
                    </Button>
                </Modal.Footer>
            </Modal>
        </>
    );
}

export default EventRequests;
