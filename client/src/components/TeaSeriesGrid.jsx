/**
 * Creates list of buttons of menu items matching the baseteaid.
 * ex. teaId = 1, return buttons for all menu items made with black tea.
 * 
 * Author: Henry Hoover
 */

import '../styles/menu.css';
import Grid from '@mui/material/Grid';

export default function TeaSeriesGrid({menuItems, teaId, onClick, style=""}) {
    return (
        <Grid container spacing={2} columns={6} sx={{width: '100%', maxWidth: '100%'}}>
          
          {//filter to only include drinks made with the same tea
          }
          {menuItems.filter(function(item) { return item.baseteaid === teaId; }).map(item => (
            <Grid size={1} key={item.id}>
              <button onClick={() => {onClick(item)}} className={`menu-card${style}`} >
                {//load images only for customers and default to drink0 if no image exists
                }
                <img 
                  src={style !== "" ? `/drinkIcon.png` : `/drink${item.id}.png`}
                  onError={(e) => { e.target.src = '/drink0.png'; }}
                  alt={item.name}
                  className={style !== "" ? `${style}-icon` : style}
                />
                <h4>{item.name}</h4>
                ${Number(item.price).toFixed(2)}
              </button>
            </Grid>
          ))}
        </Grid>
    );
}