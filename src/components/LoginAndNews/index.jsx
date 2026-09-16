import React from 'react';
import './index.css';
import { Container, Row, Col } from "react-bootstrap";
import NewsAndBlogs from '../NewsAndBlogs';
import Login from '../../form/LoginForm';
 
const LoginAndNews = ()=>{
    return (
        <>
            <section className='login-news-sec  ptb-100'>
                <Container>
                    <Row className="justify-content-between">
                        <Col sm={12} md={6}>
                            <Login />
                        </Col>
                        <Col sm={12} md={6}>
                            <div className='news-blog-outer-home'>
                                <div className='titel-holder'>
                                    <h2>News & Blogs</h2>
                                    <p>Lorem distracted by the readable content of a page when looking at.</p>
                                </div>
                                <NewsAndBlogs />   
                            </div>                        
                        </Col>
                    </Row>
                </Container>
            </section>
        </>
    )
}
export default LoginAndNews;