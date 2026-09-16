import React,{useEffect, useState} from 'react';
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
import HomeBanner from '../components/HomeBanner';
import PageLoader from '../components/PageLoader';
import { useDispatch, useSelector } from 'react-redux';
import Card from 'react-bootstrap/Card';
import ListGroup from 'react-bootstrap/ListGroup';
import { Col, Container, Image, Row } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { fetchBannerDataAsync,fetchCategoriesAsync } from '../redux/auth/userSlice';
import Pagination from '../components/Pagination';

const Categories = () => {
    // const [toggleClass, setToggleClass] = useState(false);
    const [bannerData,setBannerData] = useState('');
    const [education,setEducation] = useState([]);
    const [activePageNumber,setActivePageNumber] = useState(1);
    const [totalRecord,setTotalRecord] = useState('');
    const [perPageRecord,setPerPageRecord] = useState('');

    const dispatch = useDispatch();

    const { auth: {loading }, user: {userLoading }} = useSelector((state)=>state);
    useEffect(()=>{
        dispatch(fetchBannerDataAsync('education')).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setBannerData(payload.data);
            }
        })
    },[]);

    useEffect(()=>{
        dispatch(fetchCategoriesAsync({activePageNumber})).then((result)=>{
            const payload = result.payload;
            setEducation(payload.data.data);
            setTotalRecord(payload.data.total);
            setPerPageRecord(payload.data.per_page);
        })
    },[activePageNumber]);

    return (
        <>
            {loading ? <PageLoader/>:''}
            <NavbarTop/>
            <HomeBanner bannerData={bannerData}/>
            <section className='position-relative ptb-100'>
                <div className='maincontent'>
                    <div className='dashboardtext'>
                        <Container>
                            <Row className='row-gap-24'>
                                {/* <Col sm={12}>
                                    <h2 className='after-line line-bottom-space'>Education</h2>
                                </Col> */}
                                {education.length > 0 ? (
                                        education.map((data, index) => (
                                            <Col sm={6} md={4} lg={4} key={index}>
                                                <Card className="blogcard">
                                                    <div className="cradimg overflow-hidden">
                                                        <Image className="h-100 w-100 object-fit-cover" src={data.image_url ?? "/asset/images/no-image.jpg"} alt="card img" />
                                                    </div>
                                                    <div className="cradtextouter d-flex flex-wrap">
                                                        <div className="cradtext">
                                                            <Card.Title>{data.name}</Card.Title>
                                                            <ListGroup as="ul">
                                                                <ListGroup.Item as="li">
                                                                    <Image src="/asset/images/user-1.svg" alt="user-1" /> {data.created_by}
                                                                </ListGroup.Item>
                                                                <ListGroup.Item as="li">
                                                                    <Image src="/asset/images/calendar-dark.svg" alt="calendar-dark" /> {data.formatted_date}
                                                                </ListGroup.Item>
                                                            </ListGroup>
                                                            <Card.Text>
                                                                <span dangerouslySetInnerHTML={{ __html: data.description }} />
                                                            </Card.Text>
                                                        </div>
                                                        <div className="cradlink">
                                                            <Link to={'./'+data.slug} className="custom-btn light-color-btn w-100 text-center stretched-link">Read More</Link>
                                                        </div>
                                                    </div>
                                                </Card>
                                            </Col>
                                        ))
                                    ) : (
                                        <p className='text-center'>No Data Found</p>
                                    )}
                            </Row>
                        </Container>
                        <Pagination activePageNumber={activePageNumber} setActivePageNumber={setActivePageNumber} totalRecord={totalRecord} perPageRecord={perPageRecord}/>
                    </div>
                </div>
            </section> 
            <CopyFooter />
        </>
    );
}
export default Categories;