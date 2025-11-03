import {useState} from 'react';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import '../styles/menu.css';

export default function ToggleButtonGrid({labels, style}) {
    const [selected, setSelected] = useState(labels[0]);

    const handleChange = (event, newButton) => {
        if (newButton !== null) {
            setSelected(newButton);
        }
    };

    return (
        <>
        <ToggleButtonGroup exclusive value={selected} onChange={handleChange} className={`toggle-button-grid ${style}`}>
            {labels.map(label => (
                <ToggleButton value={label}>
                    {label}
                </ToggleButton>
            ))}
        </ToggleButtonGroup>
        </>
    );
}