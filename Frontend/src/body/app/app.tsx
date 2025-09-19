import SideBarApp from './side-bar-app/side-bar-app';
import { Outlet } from 'react-router-dom';

const App = () => {
    return (
        <div className='flex h-full p-2'>
            <div className='h-full'>
                <SideBarApp></SideBarApp>
            </div>
            <div className='h-full w-full overflow-y-scroll p-2'>
                <Outlet></Outlet>
            </div>
        </div>
    );
};

export default App;
