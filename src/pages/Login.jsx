import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { Container, Row, Col } from "react-bootstrap";
import NavbarTop from '../components/NavbarTop';
import CopyFooter from '../components/CopyFooter';
import NewsAndBlogs from '../components/NewsAndBlogs';
import LoginForm from '../form/auth/LoginForm';
import UpcommingSeminars from '../components/UpcomingSeminars';
import { fetchLoginAsync,ResetStateAsync } from '../redux/auth/authSlice';
import { validationErrors } from '../request/errorHandler';
import { HelperFunction } from '../util/Helper';
import { fetchLatestSeminarBlogAsync,fetchBannerDataAsync } from '../redux/auth/userSlice';
import PageLoader from '../components/PageLoader';
import GuestUserModal from '../components/GuestUserModal';
const Login = () => {
    const [latestBlogSeminar, setLatestBlogSeminar] = useState('');
    const {loading, errors} = useSelector((state)=>state.auth);
    const {bannerloading} = useSelector((state)=>state.user);
    const validationErrorMessage = validationErrors(errors);
    const [bannerData,setBannerData] = useState('');
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const [modalShow, setModalShow] = useState('');
    const [seminarId,setSeminarId] = useState('');

    const {setlocalStorageData, encryptData, decryptData} = HelperFunction();
    const dispatch = useDispatch();
    let navigate = useNavigate();

    useEffect(()=>{
        // dispatch(ResetStateAsync());
        dispatch(fetchBannerDataAsync('login')).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setBannerData(payload.data);
            }
        })
    },[])

    const onSubmit = (e) => {
        e.preventDefault()
        const formData = {
            email: email,
            password:password,
            remember:remember,
        }
        dispatch(fetchLoginAsync({ loginData: formData })).then((result)=>{
            let response = result.payload;
            if(response.status === true){
                const loggedInUserData = {role:response.userData.role,access_token:response.access_token,remember_me_token:response.remember_me_token};
                setlocalStorageData(loggedInUserData);
                if(remember && formData !==null){
                    let encryptRemember = encryptData(formData);
                    localStorage.setItem("remember_me", encryptRemember);
                }else{
                    localStorage.removeItem("remember_me");
                }
                navigate("/dashboard");
            }else if(response.message === 'Request failed with status code 401'){
                dispatch(ResetStateAsync());
            }
        });
    };
    
    useEffect(()=>{
        // remember me user data
        let localStorageData = localStorage.getItem("remember_me");
        if(localStorageData !== null){
            let decryptRemember = decryptData(localStorageData);
            setEmail(decryptRemember.email);
            setPassword(decryptRemember.password);
            setRemember(decryptRemember.remember);
        }
        dispatch(fetchLatestSeminarBlogAsync('login')).then((result)=>{
            if(result.payload.status === true){
                setLatestBlogSeminar(result.payload.data);
            }
        });
    },[]);

    const bookSeats = (id) => {
        setSeminarId(id);
        setModalShow(true);
    }
    
    const { news, seminar } = latestBlogSeminar;
    return (
        <>
            <NavbarTop />
            {/* <HomeBanner bannerData={bannerData}/> */}
            <section className='login-news-sec  ptb-100'>
                <Container>
                    <Row className="justify-content-between">
                        <Col sm={12} md={6}>
                            <LoginForm onSubmit={onSubmit} loading={loading} validationErrorMessage={validationErrorMessage} setEmail={setEmail} email={email} setPassword={setPassword} password={password} remember={remember} setRemember={setRemember}/>
                        </Col>
                        <Col sm={12} md={6}>
                            <div className='news-blog-outer-home'>
                                <div className='titel-holder'>
                                    <h2>News & Blogs</h2>
                                    {/* <p>Lorem distracted by the readable content of a page when looking at.</p> */}
                                </div>
                                { bannerloading ? <PageLoader/>:''}
                                { Object.keys(latestBlogSeminar).length >0 ? 
                                    <>
                                        {seminar && <UpcommingSeminars data={seminar} bookSeats={bookSeats}/>}
                                        {
                                        (news) ? 
                                            news.map((data, index) => (
                                                <NewsAndBlogs data={data} key={index} />
                                            )):''
                                        }
                                    </> : <p className="text-center">No Data Found</p>
                                }
                            </div>                        
                        </Col>
                    </Row>
                    <GuestUserModal show={modalShow} setModalShow={setModalShow} seminarId={seminarId}/>
                </Container>
            </section>
            <CopyFooter />
        </>
    );
}
export default Login;