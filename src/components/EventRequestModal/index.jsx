import React from 'react'
import Modal from 'react-bootstrap/Modal';

const EventRequestModal = (props) => {
    const {show, setModalShow} =props;
    return (
        <>
           <Modal show={show} centered className='taskmodal guestusermodalmain'>
                <Modal.Header closeButton onClick={()=>{setModalShow(false)}}>
                </Modal.Header>
                <Modal.Body>
                    <div className='taskmodaltext'>
                        <h1>Please enter the detail for complete your payment</h1>
                        <p>Lorem Empowering individuals to fulfill their full potential and live their dreams.</p>
                    </div>
                </Modal.Body>                
            </Modal>
        </>
    );
}

export default EventRequestModal