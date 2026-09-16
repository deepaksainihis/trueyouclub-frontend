import React from 'react';
import './ourheros.css';
import { Card, Col, Image } from "react-bootstrap";
import { Link } from 'react-router-dom';

const OurHero = ({heroesData}) => {
    return (
        <>
            {
                heroesData!== undefined && heroesData.length > 0 && 
                heroesData.map((data, index) => (
                    <Col md={6} lg={4} key={index}>
                        <Card className='HeroCards'>
                            <div className='CardTop'>
                                <div className='hero-img'>
                                    <Image className='object-fit-cover h-100' src={data.image_url || '/asset/images/hero-profile.png' } alt='profile img'/>
                                </div>
                                <div className='heroTopright'>
                                    <h4>{data.name}</h4>
                                </div>
                            </div>
                            <div className='CardBottom'>
                                <div dangerouslySetInnerHTML={{ __html: data.description }} />
                                <div className='cradlink'>
                                    <Link className='custom-btn light-color-btn w-100 text-center stretched-link' to={'/our-heroes/details/'+ data.slug}>Read More</Link>
                                </div>
                            </div>
                        </Card>
                    </Col>
                ))
            }
            
        </>
    );
}
export default OurHero;