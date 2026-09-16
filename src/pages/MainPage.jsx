import React from 'react'
import { Col, Container, Image, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'

const MainPage = () => {
  return (
    <section className='mainPage'>
        <Container fluid className='px-0'>
            <Row className='mx-0'>
                <Col md={6} className='px-0'>
                    <div className='text-center mainPageColumn mainPageColumnLeft'>
                        <Image src='/asset/images/logo.svg' alt='logo' />
                        <h2>Charity</h2>
                        <Link href="#" className="custom-btn fill-btn shodow-btn">Visit Now! 
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path d="M5 12H19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                                <path d="M12 5L19 12L12 19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                            </svg>
                        </Link>
                    </div>
                </Col>
                <Col md={6} className='px-0'>
                    <div className='text-center mainPageColumn mainPageColumnRight'>
                        <Image src='/asset/images/logo.svg' alt='logo' />
                        <h2>personal development</h2>
                        <Link href="#" className="custom-btn fill-btn shodow-btn">Visit Now!
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                                <path d="M5 12H19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                                <path d="M12 5L19 12L12 19" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></path>
                            </svg>
                        </Link>
                    </div>
                </Col>
            </Row>
        </Container>
    </section>
  )
}

export default MainPage