import React, { useEffect, useState } from 'react';
import { Container, Row, Col } from "react-bootstrap";
import NavbarTop from '../components/NavbarTop';
import OtherPagesBanner from '../components/OtherPagesBanner';
import CopyFooter from '../components/CopyFooter';
import NewsBlogs from '../components/NewsBlogs';
import Pagination from '../components/Pagination';
import { useDispatch,useSelector } from 'react-redux';
import { fetchBannerDataAsync , fetchHeroesAsync } from '../redux/auth/userSlice';
import OurHero from '../components/OurHeroes';
const OurHeros = () => {
    const dispatch = useDispatch();
    const [bannerData,setBannerData] = useState('');
    const [heroesData, setHeroesData] = useState('');
    const [totalRecord,setTotalRecord] = useState('');
    const [perPageRecord,setPerPageRecord] = useState('');
    const [activePageNumber,setActivePageNumber] = useState(1);
    const {userLoading} = useSelector((state)=>state.user);
    // const { auth: {loading }, user: {userLoading }} = useSelector((state)=>state);


    useEffect(()=>{
        dispatch(fetchHeroesAsync({activePageNumber:activePageNumber})).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setHeroesData(payload.data.data);
                setTotalRecord(payload.data.total);
                setPerPageRecord(payload.data.per_page);
            }
        })
    },[activePageNumber]);

    useEffect(()=>{
        dispatch(fetchBannerDataAsync('our-heroes')).then((result)=>{
            const payload = result.payload;
            if(payload.status){
                setBannerData(payload.data);
            }
        })
    },[])
    return (
        <>
            <NavbarTop />
            <OtherPagesBanner bannerData={bannerData}/>
            <section className='health-sec  position-relative ptb-100'>
                    { userLoading ? <div className='header-loader'> <span className="fa fa-spinner fa-spin m-2"/></div>:''}
                    <Container>
                        <Row className='row-gap-24'>
                            <OurHero heroesData={heroesData}/>
                            <Pagination activePageNumber={activePageNumber} setActivePageNumber={setActivePageNumber} totalRecord={totalRecord} perPageRecord={perPageRecord}/>
                        </Row>
                    </Container>
                {/* } */}
            </section>
            <CopyFooter />
        </>
    );
}
export default OurHeros;