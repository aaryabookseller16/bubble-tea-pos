/**
 * Feedback form displayed to the customer after placing an order.
 * 
 * Author: Henry Hoover
 */
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { sendFeedback } from '../services/orderService'
import '../styles/checkout.css'
import TextField from './TextField'
import { ToggleButton, ToggleButtonGroup } from '@mui/material'

export default function FeedbackForm() {
    const navigate = useNavigate(); 

    const [value, setValue] = useState(null);
    const [text, setText] = useState('');

    const handleTextChange = (newText) => {
        setText(newText);
    }

    const handleSubmitFeedback = () => {
        sendFeedback({rating: value, comments: text});
        navigate("/customerStart");
    }

    return (
      <>
        <div className='feedback-pane'>
            <h1 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', color: '#111' }}>How was your experience today?</h1>
            <ToggleButtonGroup 
                value={value}
                exclusive
                onChange={(e, newValue) => {setValue(newValue)}}
                fullWidth 
                className="feedback-buttons">
                <ToggleButton value="1" className="btn-red feedback-button">
                    <div className="btn-inner">
                        <span className="emoji">☹️</span>
                        <span className="label">Bad</span>
                    </div>
                </ToggleButton>

                <ToggleButton value="2" className="btn-orange feedback-button">
                    <div className="btn-inner">
                        <span className="emoji">😕</span>
                        <span className="label">Poor</span>
                    </div>
                </ToggleButton>

                <ToggleButton value="3" className="btn-yellow feedback-button">
                    <div className="btn-inner">
                        <span className="emoji">😐</span>
                        <span className="label">Neutral</span>
                    </div>
                </ToggleButton>

                <ToggleButton value="4" className="btn-lightgreen feedback-button">
                    <div className="btn-inner">
                        <span className="emoji">🙂</span>
                        <span className="label">Good</span>
                    </div>
                </ToggleButton>

                <ToggleButton value="5" className="btn-green feedback-button">
                    <div className="btn-inner">
                        <span className="emoji">😃</span>
                        <span className="label">Excellent</span>
                    </div>
                </ToggleButton>
            </ToggleButtonGroup>

            <TextField 
                prompt='Anything else? Let us know!'
                onChange={handleTextChange}
                style='text-input'
            />

            <button 
                disabled={value === null} 
                onClick={handleSubmitFeedback}
                className='submit-button'>Submit
            </button>

            <p className='feedback-disclaimer'>
                Your responses are anonymous and help us improve our system. Thank you for taking the time to give us feedback!
            </p>

            <Link to="/customerStart" className='feedback-exit'>
                No thanks, maybe next time 
            </Link>
        </div>
      </>  
    );
}