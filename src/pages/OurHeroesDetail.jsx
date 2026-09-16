import React,{useState, useEffect} from 'react';
import { Container, Row, Col, Image } from "react-bootstrap";
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
import ListGroup from 'react-bootstrap/ListGroup';
import { useDispatch,useSelector } from 'react-redux';
import {Link, useParams } from 'react-router-dom';
import { fetchBannerDataAsync , fetchHeroesDetailAsync } from '../redux/auth/userSlice';
import PageLoader from '../components/PageLoader';

const OurHeroesDetail = () => {
    const {userLoading} = useSelector((state)=>state.user);

    const [heroDetailData,setHeroDetailData] = useState([]);

    const dispatch = useDispatch();
    const { slug } = useParams();

    useEffect(()=>{
        dispatch(fetchHeroesDetailAsync({slug:slug})).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setHeroDetailData(payload.data);
            }
        })
    },[]);

    return (
        <>
            {userLoading ? <PageLoader/>:''}
            <NavbarTop />
                <section className='blogdetailbanner Herodetailbanner ptb-100' style={{backgroundImage: `url('/asset/images/banner-bg.png')`, backgroundPosition:"center",backgroundSize:"cover",backgroundRepeat:"no-repeat" }}>
                    <Container>
                        <Row className='justify-content-center'>
                            <Col md={8} xs={12}>
                                <div className='blogdetailbannertext text-center'>
                                    <h1>{heroDetailData.name}</h1>
                                    <ListGroup as="ul" className='blogauther-detail'>
                                        <ListGroup.Item as="li">                                      
                                            <span><Image src='/asset/images/user-1.svg' alt='user-1'/></span>  By : {heroDetailData.created_by}
                                        </ListGroup.Item>
                                        <ListGroup.Item as="li">                                  
                                            <span><Image src='/asset/images/calendar-dark.svg' alt='calendar-dark'/></span> {heroDetailData.created_at}
                                        </ListGroup.Item>
                                    </ListGroup>
                                    
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </section>
                <section className='blogdetailcontent-sec ourHerosContent'>
                    <Container>
                        <Row className='justify-content-center'>
                            <Col md={8} xs={12}>
                                <div className='blogdetailcontent'>
                                    <div className='text-center'>
                                        <Image className='Herolarge-img' src={heroDetailData.image_url || '/asset/images/no-image.jpg' } alt='blog-fetaure-img' />
                                    </div>
                                    <span dangerouslySetInnerHTML={{ __html: heroDetailData.description }} />
                                </div>
                                <div className='text-center pt-4'>
                                    <Link className='custom-btn light-color-btn text-center read-btn2 w-240' onClick={()=>{window.history.back()}}>Back</Link>
                                </div>
                            </Col>
                        </Row>
                        
                    </Container>
                </section>
            <CopyFooter />
        </>
    );
}
export default OurHeroesDetail;