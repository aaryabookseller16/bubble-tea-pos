/**
 * Creates list of buttons of menu items matching the baseteaid.
 * ex. teaId = 1, return buttons for all menu items made with black tea.
 * 
 * Author: Henry Hoover
 */

import '../styles/menu.css';
import Grid from '@mui/material/Grid';

export default function TeaSeriesGrid({menuItems, teaId, onClick}) {
    return (
        <Grid container spacing={2} columns={6}>
          
          {//filter to only include drinks made with the same tea
          }
          {menuItems.filter(function(item) { return item.baseteaid === teaId; }).map(item => (
            <Grid size={1} key={item.id}>
              <button onClick={() => {onClick(item)}} className="menu-card" >
                <h4>{item.name}</h4>
                ${Number(item.price).toFixed(2)}
              </button>
            </Grid>
          ))}
        </Grid>
    );
}