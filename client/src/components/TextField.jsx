/**
 * Simple text field, accepts keyboard input.
 * 
 * Author: Henry Hoover
 */

export default function TextField({prompt, onChange, style, value}) {
    const handleInputChange = (e) => {
        onChange(e.target.value);
    };

    return(
        <textarea 
            type="text"
            placeholder={prompt}
            onChange={handleInputChange} 
            className={style}
            value={value}
        />
    );
}