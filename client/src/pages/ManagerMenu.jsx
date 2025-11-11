import {Link} from 'react-router-dom';

export default function ManagerMenu() {   
    return (
        <>  
        <Link to="/analyzeSales">
            Analyze Sales
        </Link>
        <br />
        <Link to="/manageMenu">
            Manage Menu
        </Link>
        <br />
        <Link to="/manageInventory">
            Manage Inventory
        </Link>
        <br />
        <Link to="/manageStaff">
            Manage Staff
        </Link>



        </>
    );
}