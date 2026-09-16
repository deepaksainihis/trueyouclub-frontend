import React, { useEffect, useState } from 'react';
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
import SideBar from '../components/Sidebar';
import PageLoader from '../components/PageLoader';
import { useDispatch, useSelector } from 'react-redux';
import { Col, Container, Image, Row, Table } from 'react-bootstrap';
import { fetchEventHistoryAsync } from '../redux/auth/eventSlice';
import Pagination from '../components/Pagination';

const EventHistory = () => {
    const [toggleClass, setToggleClass] = useState(false);
    const [totalRecord,setTotalRecord] = useState('');
    const [perPageRecord,setPerPageRecord] = useState('');
    const [activePageNumber,setActivePageNumber] = useState(1);
    const [requestedData, setRequestedData] = useState([]);

    const { auth: { loading }, user: { userLoading } } = useSelector((state) => state);
    const dispatch = useDispatch();

    useEffect(()=>{
        dispatch(fetchEventHistoryAsync({activePageNumber:activePageNumber})).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setRequestedData(payload.data.data);
                setTotalRecord(payload.data.total);
                setPerPageRecord(payload.data.per_page);
            }
        })
        
    },[activePageNumber]);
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
                                    <h2 className='after-line line-bottom-space'>Event History</h2>
                                </Col>
                                <Col sm={12}>
                                    <Table className='HistoryTable' responsive>
                                        <thead>
                                            <tr>
                                                <th>S.No.</th>
                                                <th>Image</th>
                                                <th>Name</th>
                                                <th>Date/Time</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                            requestedData.length > 0 ?
                                                requestedData.map((data, index)=>{
                                                    return (
                                                        <tr key={index}>
                                                            <td>{index+1}</td>
                                                            <td><Image className='EventHisImg' src={data.event?.image_url} alt='card img' /></td>
                                                            <td>{data.event?.title}</td>
                                                            <td>{data.event?.formatted_event_date}, {data.event?.start_time}</td>
                                                            <td>
                                                                {
                                                                data.status == 1 ? <span className='accept'>Accept</span> : data.status ==2 ? <span className='decline'>Decline</span>:<span className='pending'>Pending</span>
                                                                }
                                                                
                                                            </td>
                                                        </tr>
                                                    )
                                                }) :<> <tr><td colSpan="5"><h5 className='text-center'>No data found</h5></td></tr></>
                                            }
                                        </tbody>
                                    </Table>
                                    <Pagination activePageNumber={activePageNumber} setActivePageNumber={setActivePageNumber} totalRecord={totalRecord} perPageRecord={perPageRecord}/>
                                </Col>
                            </Row>
                            
                        </Container>
                    </div>
                    <CopyFooter />
                </div>
            </div>  
        </>
    );
}

export default EventHistory;
