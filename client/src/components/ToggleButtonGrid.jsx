import {useState, useEffect, useRef} from 'react';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import '../styles/menu.css';

export default function ToggleButtonGrid({labels, start, style, onChange}) {
    const [selected, setSelected] = useState(labels[start]);
    const prevStart = useRef(start);

    useEffect(() => {
        if (prevStart.current !== start) {
            setSelected(labels[start]);
            prevStart.current = start;
        }
    }, [start, labels]);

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
                <ToggleButton value={label}>
                    {label}
                </ToggleButton>
            ))}
        </ToggleButtonGroup>
        </>
    );
}