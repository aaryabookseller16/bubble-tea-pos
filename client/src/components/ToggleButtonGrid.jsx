/**
 * Returns grid of toggle buttons in a group, labeled with provided labels.
 * The group ensures one and only one toggle button in the group is selected at any time.
 * 
 * Author: Henry Hoover
 */

import {useState, useEffect, useRef} from 'react';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import '../styles/menu.css';

export default function ToggleButtonGrid({labels, start, style, onChange}) {
    const [selected, setSelected] = useState(labels[start]);
    const prevStart = useRef(start);

    //selects the desired button to start on based on start prop
    useEffect(() => {
        if (prevStart.current !== start) {
            setSelected(labels[start]);
            prevStart.current = start;
        }
    }, [start, labels]);

    //change buttons, not allowing the user to deselect all buttons
    const handleChange = (event, newButton) => {
        if (newButton !== null) {
            setSelected(newButton);
            onChange(newButton);
        }
    };

    return (
        <>
        <ToggleButtonGroup exclusive value={selected} onChange={handleChange} className={`toggle-button-grid ${style}`}>
            {labels.map(label => (
                <ToggleButton value={label} className={`toggle-button-element ${style}`}>
                    {label}
                </ToggleButton>
            ))}
        </ToggleButtonGroup>
        </>
    );
}