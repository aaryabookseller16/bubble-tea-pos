import '../styles/menu.css';
import Grid from '@mui/material/Grid';

export default function TeaSeriesGrid({menuItems, teaId, onClick}) {
    return (
        <Grid container spacing={2} columns={6}>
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