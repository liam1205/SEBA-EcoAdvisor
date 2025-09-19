import Menu from './menu/menu';
import { Outlet } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div>
            <div className='w-full'>
                <Menu />
                <Outlet />
            </div>
        </div>
    )
};

export default LandingPage;
