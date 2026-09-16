import React from 'react'
import { Button, ButtonGroup, Card, Col, Container, Image, ListGroup, Modal, Row } from 'react-bootstrap';

const index = ({data,ConfirmBox,handleShowModal}) => {
    console.log(data,"data in request table component");
  return (
    <Col sm={6} md={4} lg={4} key={index}>
        <Card className='blogcard eventRequestCard'>
            <div className='cradimg overflow-hidden position-relative'>  
                <Image className='h-100 w-100 object-fit-cover' src={data.event.image_url ?? '/asset/images/no-image.jpg'} alt='card img' />
                <Button variant="primary" onClick={()=>{handleShowModal(data.event)}} className='viewDetails' title='Event Details'>
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path fillRule="evenodd" clipRule="evenodd" d="M17.9864 10.3438C16.3726 13.242 13.312 15.0424 10.0006 15.0424C6.68707 15.0424 3.62648 13.242 2.01258 10.3438C1.88828 10.1188 1.88828 9.88092 2.01258 9.65607C3.62648 6.75795 6.68707 4.95779 10.0006 4.95779C13.312 4.95779 16.3725 6.75795 17.9864 9.65607C18.1129 9.88092 18.1129 10.1188 17.9864 10.3438ZM19.0174 9.08146C17.1956 5.80932 13.7406 3.77686 10.0006 3.77686C6.2584 3.77686 2.80344 5.80932 0.981641 9.08146C0.655859 9.66529 0.655859 10.3346 0.981641 10.918C2.80344 14.1902 6.2584 16.2231 10.0006 16.2231C13.7406 16.2231 17.1956 14.1902 19.0174 10.918C19.3432 10.3347 19.3432 9.66529 19.0174 9.08146ZM10.0006 12.4224C11.3359 12.4224 12.4225 11.3358 12.4225 9.99986C12.4225 8.66396 11.3359 7.57732 10.0006 7.57732C8.66316 7.57732 7.57652 8.66396 7.57652 9.99986C7.57652 11.3358 8.6632 12.4224 10.0006 12.4224ZM10.0006 6.39639C8.0116 6.39639 6.39559 8.01307 6.39559 9.9999C6.39559 11.9872 8.01164 13.6032 10.0006 13.6032C11.9874 13.6032 13.6034 11.9871 13.6034 9.9999C13.6034 8.01307 11.9874 6.39639 10.0006 6.39639Z" fill="#ffffff"/>
                    </svg>
                </Button>
            </div>
            <div className='cradtextouter d-flex flex-wrap'>
                <div className='cradtext'>
                    <Card.Title>{data.event.title}</Card.Title>
                    <ListGroup as="ul">
                        <ListGroup.Item as="li">                                  
                            <Image src='/asset/images/clock.svg' alt='clock' /> {data.event.start_time} -  {data.event.end_time}
                        </ListGroup.Item>
                        <ListGroup.Item as="li">
                            <Image src='/asset/images/calendar-dark.svg' alt='calendar-dark' /> {data.event.formatted_event_date}
                        </ListGroup.Item>
                    </ListGroup>
                    <Card.Text>
                        {data.custom_message}
                    </Card.Text>
                </div>
                <div className='cradlink RequestBottomBtn'>
                    <ButtonGroup>
                        <Button variant="primary" onClick={()=>{ConfirmBox(1,data.id)}}>Accept</Button>
                        <Button variant="secondary" onClick={()=>{ConfirmBox(2,data.id)}}>Decline</Button>
                    </ButtonGroup>
                </div>
            </div>
        </Card>
    </Col>
  )
}

export default index