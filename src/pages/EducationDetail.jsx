import React,{useEffect, useState, useRef } from 'react';
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
// import HomeBanner from '../components/HomeBanner';
import PageLoader from '../components/PageLoader';
import { useDispatch, useSelector } from 'react-redux';
// import Card from 'react-bootstrap/Card';
import ListGroup from 'react-bootstrap/ListGroup';
import { Col, Container, Image, Ratio, Row } from 'react-bootstrap';
import { Link, useParams } from 'react-router-dom';
import { fetchEducationDetailAsync } from '../redux/auth/userSlice';

const EducationDetail = () => {
    const [educationDetailData,setEducationDetailsDetailData] = useState([]);
    const [isPlaying, setIsPlaying] = useState(false);
    const videoRef = useRef(null);

    const dispatch = useDispatch();
    const { slug } = useParams();

    const { auth: {loading }, user: {userLoading }} = useSelector((state)=>state);


    useEffect(()=>{
        dispatch(fetchEducationDetailAsync({slug})).then((result)=>{
            const payload = result.payload;
            setEducationDetailsDetailData(payload.data);
        })
    },[]);

    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleVideoEnd = () => {
        setIsPlaying(false);
    };

    return (
        <>
            {userLoading ? <PageLoader/>:''}
             <NavbarTop />
                <section className='blogdetailbanner ptb-100' style={{backgroundImage: `url('/asset/images/banner-bg.png')`, backgroundPosition:"center",backgroundSize:"cover",backgroundRepeat:"no-repeat" }}>
                    <Container>
                        <Row className='justify-content-center'>
                            <Col md={8} xs={12}>
                                <div className='blogdetailbannertext text-center'>
                                    <h1>{educationDetailData.title}</h1>
                                    <ListGroup as="ul" className='blogauther-detail'>
                                        <ListGroup.Item as="li">                                      
                                            <span><Image src='/asset/images/user-1.svg' alt='user-1'/></span>  By : {educationDetailData.created_by}
                                        </ListGroup.Item>
                                        <ListGroup.Item as="li">                                  
                                            <span><Image src='/asset/images/calendar-dark.svg' alt='calendar-dark'/></span> {educationDetailData.created_at}
                                        </ListGroup.Item>
                                    </ListGroup>
                                </div>
                            </Col>
                        </Row>
                    </Container>
                </section>
                <section className='blogdetailcontent-sec EducationDetailContent'>
                    <Container>
                        <Row className='justify-content-center'>
                            <Col md={8} xs={12}>
                                <div className='blogdetailcontent'>
                                    <div className='position-relative'>
                                        {educationDetailData.video_type === 'upload_video' ? 
                                        <>
                                            <video width="=560" height="315" preload="none" poster={educationDetailData.image_url} id="clip-video" playsinline ref={videoRef} onEnded={handleVideoEnd}>
                                                <source class="js-video" src={educationDetailData.video_url}  type={`video/${educationDetailData.videoExtenstion}`} />
                                            </video>
                                            <span className='positionPlayPause' onClick={handlePlayPause}>
                                                <Image
                                                    src={isPlaying ? '/asset/images/pause-icon.svg' : '/asset/images/play-icon.svg'}
                                                    alt={isPlaying ? 'Pause' : 'Play'}
                                                />
                                            </span>
                                        </>
                                        :
                                        <>
                                            {educationDetailData.image_url && 
                                            <Image className='large-img' src={educationDetailData.image_url || '/asset/images/no-image.jpg' } alt='blog-fetaure-img' />
                                            } 
                                            {educationDetailData.video_type === 'video_link' &&
                                            <div className="text-center pb-4">
                                                <Ratio aspectRatio="16x9">
                                                    <iframe
                                                        src={educationDetailData.video_link}
                                                        title="YouTube video player"
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                                        referrerPolicy="strict-origin-when-cross-origin"
                                                        allowFullScreen
                                                    ></iframe>
                                                </Ratio>
                                            </div>
                                            }
                                        </>
                                        }
                                       
                                    </div>
                                    <span dangerouslySetInnerHTML={{ __html: educationDetailData.description }} />
                                    {/* <Image className='large-img' src={educationDetailData.image_url || '/asset/images/no-image.jpg' } alt='blog-fetaure-img' />
                                    <span dangerouslySetInnerHTML={{ __html: educationDetailData.description }} /> */}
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
export default EducationDetail;