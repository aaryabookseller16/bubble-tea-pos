/**
 * Grid of numbers, can be used to input phone numbers.
 * 
 * Author: Henry Hoover
 */
import '../styles/customer-start.css';

export default function Numpad({ onInput, onBackspace, onSubmit }) {
    const buttons = [
        "1", "2", "3",
        "4", "5", "6",
        "7", "8", "9",
        "0"
    ];

    return (
        <div className="numpad-container">
            {buttons.map((btn) => (
                <button
                    key={btn}
                    className="numpad-btn"
                    onClick={() => onInput && onInput(btn)}
                >
                    {btn}
                </button>
            ))}

            <button className="numpad-btn special" onClick={onBackspace}>
                ⌫
            </button>

            <button className="numpad-btn special" onClick={onSubmit}>
                ✔
            </button>
        </div>
    );
}
