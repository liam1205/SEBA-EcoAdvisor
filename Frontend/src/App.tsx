import { PrimeReactProvider } from 'primereact/api';
import { Navigate, Route, Routes } from 'react-router-dom';
import { lazy } from 'react';
import ProtectedRoute from './utils/protected-route';
import { AuthProvider } from './utils/AuthProvider';
import { ToastProvider } from './utils/ToastProvider';
import { Role } from './types/Role'; // Adjust the import path as necessary
import Messages from './body/app/messages/messages';
import OverviewPanel from './body/houseowner-portal/overview-panel/overview-panel';
import PropertiesPanel from './body/houseowner-portal/properties-panel/properties-panel';
import ProjectsPanel from './body/houseowner-portal/projects-panel/projects-panel';
import MessagesPanel from './body/houseowner-portal/messages-panel/messages-panel';
import { SpinnerProvider } from './utils/SpinnerProvider';
import { SocketProvider } from './utils/SocketProvider';

const HouseOwnerPortal = lazy(
    () => import('./body/houseowner-portal/landing-page'),
);
const EmailValidation = lazy(
    () => import('./registration-validation/registration-validation'),
);
const HouseOwnerPortalLogin = lazy(
    () => import('./body/houseowner-portal/login/login'),
);
const HoueseOwnerSettings = lazy(
    () => import('./body/houseowner-portal/settings/settings'),
);
const HouseOwnerResetPassword = lazy(
    () => import('./body/houseowner-portal/reset-password/reset-password'),
);

const HouseOwnerPropertyDetail = lazy(
    () => import('./body/houseowner-portal/property-detail/property-detail'),
);

const LandingPage = lazy(() => import('./body/landing-page/landing-page'));
const Home = lazy(() => import('./body/landing-page/get-started/get-started'));
const Team = lazy(() => import('./body/landing-page/team/team'));
const Contact = lazy(() => import('./body/landing-page/contact/contact'));
const ForgotPassword = lazy(
    () => import('./body/landing-page/forgot-password/forgot-password'),
);
const ResetPassword = lazy(
    () => import('./body/landing-page/forgot-password/reset-password'),
);

const Application = lazy(() => import('./body/app/app'));
const Customer = lazy(() => import('./body/app/customer/customer'));
const Dashboard = lazy(() => import('./body/app/dashboard/dashboard'));
const Lead = lazy(() => import('./body/app/lead/lead'));
const Property = lazy(() => import('./body/app/property/property'));
const AppPropertyDetail = lazy(
    () => import('./body/app/property/property-detail/property-detail'),
);
const CustomerDetails = lazy(
    () => import('./body/app/customer/customer-details/customer-details'),
);
const Settings = lazy(() => import('./body/app/settings/settings'));
const LogoutComponent = lazy(() => import('./body/shared-components/logout-component'));
const ProjectDetails = lazy(
    () => import('./body/app/project/project-details'),
);
const ProjectDetailsHouseownerPortal = lazy(
    () => import('./body/houseowner-portal/projects-panel/project-details-houseowner-portal'),
);  

const App = () => {
    return (
        <PrimeReactProvider>
            <AuthProvider>
                <SocketProvider>
                    <ToastProvider>
                        <SpinnerProvider>
                            <Routes>
                                <Route path='/' element={<LandingPage />}>
                                    <Route index element={<Home />} />
                                    <Route
                                        path='team'
                                        element={<Team />}
                                    ></Route>
                                    <Route
                                        path='contact'
                                        element={<Contact />}
                                    ></Route>
                                    <Route
                                        path='forgot-password'
                                        element={<ForgotPassword />}
                                    ></Route>
                                    <Route
                                        path='reset-password'
                                        element={<ResetPassword />}
                                    ></Route>
                                    <Route
                                        path='/email-validation'
                                        element={<EmailValidation />}
                                    />
                                </Route>

                                <Route
                                    element={
                                        <ProtectedRoute
                                            redirectPath='/#login'
                                            allowedRoles={[
                                                Role.EnergyConsultant,
                                            ]}
                                        />
                                    }
                                >
                                    <Route
                                        path='/app'
                                        element={<Application />}
                                    >
                                        <Route
                                            index
                                            element={
                                                <Navigate
                                                    to='dashboard'
                                                    replace
                                                />
                                            }
                                        />
                                        <Route
                                            path='dashboard'
                                            element={<Dashboard />}
                                        ></Route>
                                        <Route
                                            path='lead'
                                            element={<Lead />}
                                        ></Route>
                                        <Route
                                            path='customer'
                                            element={<Customer />}
                                        ></Route>
                                        <Route
                                            path='customer/details'
                                            element={<CustomerDetails />}
                                        />
                                        <Route
                                            path='property'
                                            element={<Property />}
                                        ></Route>
                                        <Route
                                            path="project/:id"
                                            element={<ProjectDetails />}
                                        ></Route>
                                        <Route
                                            path='property/:id'
                                            element={<AppPropertyDetail />}
                                        />
                                        <Route
                                            path='messages'
                                            element={<Messages />}
                                        ></Route>
                                        <Route
                                            path='profile'
                                            element={<Settings />}
                                        ></Route>
                                        <Route
                                            path='*'
                                            element={
                                                <Navigate to='/app' replace />
                                            }
                                        ></Route>
                                    </Route>
                                </Route>

                                <Route
                                    path='/houseowner-portal/login'
                                    element={<HouseOwnerPortalLogin />}
                                ></Route>
                                <Route
                                    path='/houseowner-portal/reset-password'
                                    element={<HouseOwnerResetPassword />}
                                ></Route>
                                <Route
                                    element={
                                        <ProtectedRoute
                                            redirectPath='/houseowner-portal/login'
                                            allowedRoles={[Role.HouseOwner]}
                                        />
                                    }
                                >
                                    <Route
                                        path='/houseowner-portal'
                                        element={<HouseOwnerPortal />}
                                    >
                                        <Route
                                            index
                                            element={
                                                <Navigate
                                                    to='dashboard'
                                                    replace
                                                />
                                            }
                                        />
                                        <Route
                                            path='dashboard'
                                            element={<OverviewPanel />}
                                        ></Route>
                                        <Route
                                            path='properties'
                                            element={<PropertiesPanel />}
                                        ></Route>
                                        <Route
                                            path='projects'
                                            element={<ProjectsPanel />}
                                        ></Route>
                                        <Route
                                            path='messages'
                                            element={<MessagesPanel />}
                                        ></Route>
                                        <Route
                                            path='profile'
                                            element={<HoueseOwnerSettings />}
                                        />
                                        <Route
                                            path='property/:id'
                                            element={
                                                <HouseOwnerPropertyDetail />
                                            }
                                        />
                                        <Route
                                            path='project/:id'
                                            element={
                                                <ProjectDetailsHouseownerPortal />
                                            }
                                        />
                                        <Route
                                            path='*'
                                            element={
                                                <Navigate
                                                    to='/houseowner-portal'
                                                    replace
                                                />
                                            }
                                        ></Route>
                                    </Route>
                                </Route>

                                <Route
                                    path='/logout'
                                    element={<LogoutComponent />}
                                ></Route>

                                <Route
                                    path='*'
                                    element={<Navigate to='/' replace />}
                                ></Route>
                            </Routes>
                        </SpinnerProvider>
                    </ToastProvider>
                </SocketProvider>
            </AuthProvider>
        </PrimeReactProvider>
    );
};

export default App;
