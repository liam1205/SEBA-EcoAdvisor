import { Badge } from 'primereact/badge';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import houseImage from '../../../assets/images/house-landingpage.jpg';
import { Link } from 'react-router-dom';
import { useState } from 'react';
const GetStarted = () => {
    const [emailForRegistration, setEmailForRegistration] = useState('');
    return (
        <div className='flex min-h-screen flex-col bg-white'>
            <main className='flex-1'>
                {/* Hero Section */}
                <section className='w-full bg-gradient-to-br from-green-50 to-blue-50 py-12 pl-10 md:py-24 lg:py-32'>
                    <div className='container mx-auto px-4 md:px-6'>
                        <div className='grid gap-6 lg:grid-cols-[1fr_500px] lg:gap-12 xl:grid-cols-[1fr_600px]'>
                            <div className='flex flex-col justify-center space-y-4'>
                                <div className='space-y-2'>
                                    <Badge
                                        value='For Energy Consultants'
                                        className='bg-green-100 text-green-800 hover:bg-green-100'
                                    ></Badge>
                                    <h1 className='text-3xl font-bold tracking-tighter text-gray-900 sm:text-5xl xl:text-6xl/none'>
                                        Grow Your Energy Consulting Business
                                    </h1>
                                    <p className='max-w-[600px] text-gray-600 md:text-xl'>
                                        The all-in-one platform that helps
                                        energy consultants acquire more
                                        customers, manage projects efficiently,
                                        and scale their business with
                                        confidence.
                                    </p>
                                </div>
                                <div className='flex flex-col gap-2 min-[400px]:flex-row'>
                                    <Link to='#register'>
                                        <Button className='bg-green-600 hover:bg-green-700'>
                                            Start Free Trial
                                        </Button>
                                    </Link>
                                    <Link to='/app'>
                                        <Button>
                                            Login as Energy Consultant
                                        </Button>
                                    </Link>
                                </div>
                                <div className='flex items-center gap-4 text-sm text-gray-600'>
                                    <div className='flex items-center gap-1'>
                                        Start for free
                                    </div>
                                    <div className='flex items-center gap-1'>
                                        No credit card required
                                    </div>
                                </div>
                                <div>
                                    <Link to='/houseowner-portal'>
                                        <Button>Login as House Owner</Button>
                                    </Link>
                                </div>
                            </div>
                            <div className='flex items-center justify-center'>
                                <div className='relative w-full max-w-md'>
                                    <img
                                        src={houseImage}
                                        alt='Energy consultant dashboard'
                                        className='mx-auto aspect-[4/3] overflow-hidden rounded-xl object-cover shadow-2xl'
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                {/* Stats Section */}
                <section className='w-full border-b bg-white py-12 md:py-16'>
                    <div className='container mx-auto px-4 md:px-6'>
                        <div className='grid grid-cols-2 gap-8 text-center md:grid-cols-4'>
                            <div>
                                <div className='text-3xl font-bold text-green-600'>
                                    500+
                                </div>
                                <div className='text-sm text-gray-600'>
                                    Active Consultants
                                </div>
                            </div>
                            <div>
                                <div className='text-3xl font-bold text-green-600'>
                                    10k+
                                </div>
                                <div className='text-sm text-gray-600'>
                                    Projects Managed
                                </div>
                            </div>
                            <div>
                                <div className='text-3xl font-bold text-green-600'>
                                    $2M+
                                </div>
                                <div className='text-sm text-gray-600'>
                                    Revenue Generated
                                </div>
                            </div>
                            <div>
                                <div className='text-3xl font-bold text-green-600'>
                                    98%
                                </div>
                                <div className='text-sm text-gray-600'>
                                    Client Satisfaction
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                {/* Features Section */}
                <section
                    id='features'
                    className='w-full bg-gray-50 py-12 md:py-24 lg:py-32'
                >
                    <div className='container mx-auto px-4 md:px-6'>
                        <div className='flex flex-col items-center justify-center space-y-4 text-center'>
                            <div className='space-y-2'>
                                <h2 className='text-3xl font-bold tracking-tighter text-gray-900 sm:text-5xl'>
                                    Everything You Need to Scale
                                </h2>
                                <p className='max-w-[900px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed'>
                                    From lead generation to project completion,
                                    our platform provides all the tools energy
                                    consultants need to grow their business.
                                </p>
                            </div>
                        </div>
                        <div className='mx-auto grid max-w-5xl items-start gap-6 py-12 lg:grid-cols-3 lg:gap-8'>
                            <Card className='border-0 shadow-lg'>
                                <div>
                                    <div className='mb-4 flex items-center gap-2 text-green-600'>
                                        <i className='pi pi-fast-forward mr-2 text-2xl' />
                                        <h3 className='text-xl font-bold'>
                                            Fast Lead Generation
                                        </h3>
                                    </div>
                                    <p className='mb-4 text-gray-600'>
                                        Attract new clients with our built-in
                                        lead generation tool and marketing
                                        automation.
                                    </p>
                                    <ul className='space-y-2 text-sm'>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>
                                                Targeted marketing campaigns
                                            </span>
                                        </li>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>
                                                Lead scoring and tracking
                                            </span>
                                        </li>
                                    </ul>
                                </div>
                            </Card>
                            <Card className='border-0 shadow-lg'>
                                <div>
                                    <div className='mb-4 flex items-center gap-2 text-green-600'>
                                        <i className='pi pi-pen-to-square mr-2 text-2xl' />
                                        <h3 className='text-xl font-bold'>
                                            Client Management
                                        </h3>
                                    </div>
                                    <p className='mb-4 text-gray-600'>
                                        Comprehensive client portal and project
                                        management system to keep everything
                                        organized.
                                    </p>
                                    <ul className='space-y-2 text-sm'>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>
                                                Client communication over
                                                integrated chat
                                            </span>
                                        </li>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>Document management</span>
                                        </li>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>Progress tracking</span>
                                        </li>
                                    </ul>
                                </div>
                            </Card>
                            <Card className='border-0 shadow-lg'>
                                <div>
                                    <div className='mb-4 flex items-center gap-2 text-green-600'>
                                        <i className='pi pi-chart-line mr-2 text-2xl' />
                                        <h3 className='text-xl font-bold'>
                                            Business Growth
                                        </h3>
                                    </div>
                                    <p className='mb-4 text-gray-600'>
                                        Tools and insights to help you scale
                                        your energy consulting business
                                        effectively.
                                    </p>
                                    <ul className='space-y-2 text-sm'>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>Competitive insights</span>
                                        </li>
                                        <li className='flex items-center gap-2'>
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>
                                                Scalable to infinite number of
                                                customers
                                            </span>
                                        </li>
                                        {/*
                                        <li className="flex items-center gap-2">
                                            <i className='pi pi-check-circle h-4 w-4 text-green-600' />
                                            <span>CRM integration</span>
                                        </li>*/}
                                    </ul>
                                </div>
                            </Card>
                        </div>
                    </div>
                </section>
                {/* How It Works Section */}
                <section
                    id='how-it-works'
                    className='w-full bg-white py-12 md:py-24 lg:py-32'
                >
                    <div className='container mx-auto px-4 md:px-6'>
                        <div className='flex flex-col items-center justify-center space-y-4 text-center'>
                            <div className='space-y-2'>
                                <h2 className='text-3xl font-bold tracking-tighter text-gray-900 sm:text-5xl'>
                                    How It Works
                                </h2>
                                <p className='max-w-[900px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed'>
                                    Get started in minutes and start growing
                                    your energy consulting business today.
                                </p>
                            </div>
                        </div>
                        <div className='mx-auto grid max-w-5xl items-start gap-8 py-12 lg:grid-cols-3'>
                            <div className='flex flex-col items-center space-y-4 text-center'>
                                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
                                    <span className='text-2xl font-bold text-green-600'>
                                        1
                                    </span>
                                </div>
                                <h3 className='text-xl font-bold'>
                                    Sign Up & Setup
                                </h3>
                                <p className='text-gray-600'>
                                    Create your account and customize your
                                    profile. Import your existing client data in
                                    minutes.
                                </p>
                            </div>
                            <div className='flex flex-col items-center space-y-4 text-center'>
                                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
                                    <span className='text-2xl font-bold text-green-600'>
                                        2
                                    </span>
                                </div>
                                <h3 className='text-xl font-bold'>
                                    Acquire Customers
                                </h3>
                                <p className='text-gray-600'>
                                    Use our lead generation tools to find
                                    prospects and convert them into paying
                                    clients.
                                </p>
                            </div>
                            <div className='flex flex-col items-center space-y-4 text-center'>
                                <div className='flex h-16 w-16 items-center justify-center rounded-full bg-green-100'>
                                    <span className='text-2xl font-bold text-green-600'>
                                        3
                                    </span>
                                </div>
                                <h3 className='text-xl font-bold'>
                                    Manage & Grow
                                </h3>
                                <p className='text-gray-600'>
                                    Deliver exceptional service, track your
                                    progress, and scale your business with
                                    confidence.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
                {/* Testimonials Section */}
                <section className='w-full bg-gray-50 py-12 md:py-24 lg:py-32'>
                    <div className='container mx-auto px-4 md:px-6'>
                        <div className='flex flex-col items-center justify-center space-y-4 text-center'>
                            <div className='space-y-2'>
                                <h2 className='text-3xl font-bold tracking-tighter text-gray-900 sm:text-5xl'>
                                    What Our Consultants Say
                                </h2>
                                <p className='max-w-[900px] text-gray-600 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed'>
                                    Join hundreds of energy consultants who have
                                    transformed their business with our
                                    platform.
                                </p>
                            </div>
                        </div>
                        <div className='mx-auto grid max-w-5xl items-start gap-6 py-12 lg:grid-cols-3 lg:gap-8'>
                            <Card className='border-0 shadow-lg'>
                                <div className='mb-4 flex items-center gap-1'>
                                    {[...Array(5)].map((_, i) => (
                                        <i
                                            className='pi pi-star-fill h-4 w-4 fill-yellow-400 text-yellow-400'
                                            key={i}
                                        />
                                    ))}
                                </div>
                                <p className='mb-4 text-gray-600'>
                                    "EcoAdvisor has completely transformed how I
                                    run my consulting business. I've increased
                                    my client base by 300% in just 6 months."
                                </p>
                                <div className='flex items-center gap-3'>
                                    <div className='flex h-10 w-10 items-center justify-center rounded-full bg-green-100'>
                                        <span className='text-sm font-semibold text-green-600'>
                                            SM
                                        </span>
                                    </div>
                                    <div>
                                        <div className='font-semibold'>
                                            Sarah Mitchell
                                        </div>
                                        <div className='text-sm text-gray-600'>
                                            Energy Efficiency Consultant
                                        </div>
                                    </div>
                                </div>
                            </Card>
                            <Card className='border-0 shadow-lg'>
                                <div className='mb-4 flex items-center gap-1'>
                                    {[...Array(5)].map((_, i) => (
                                        <i
                                            className='pi pi-star-fill h-4 w-4 fill-yellow-400 text-yellow-400'
                                            key={i}
                                        />
                                    ))}
                                </div>
                                <p className='mb-4 text-gray-600'>
                                    "The automation features save me 10+ hours
                                    per week. I can focus on what I do best -
                                    helping clients reduce their energy costs."
                                </p>
                                <div className='flex items-center gap-3'>
                                    <div className='flex h-10 w-10 items-center justify-center rounded-full bg-green-100'>
                                        <span className='text-sm font-semibold text-green-600'>
                                            MJ
                                        </span>
                                    </div>
                                    <div>
                                        <div className='font-semibold'>
                                            Michael Johnson
                                        </div>
                                        <div className='text-sm text-gray-600'>
                                            Renewable Energy Consultant
                                        </div>
                                    </div>
                                </div>
                            </Card>
                            <Card className='border-0 shadow-lg'>
                                <div className='mb-4 flex items-center gap-1'>
                                    {[...Array(5)].map((_, i) => (
                                        <i
                                            className='pi pi-star-fill h-4 w-4 fill-yellow-400 text-yellow-400'
                                            key={i}
                                        />
                                    ))}
                                </div>
                                <p className='mb-4 text-gray-600'>
                                    "The client management tools are incredible.
                                    My clients love the transparency and I love
                                    how organized everything is."
                                </p>
                                <div className='flex items-center gap-3'>
                                    <div className='flex h-10 w-10 items-center justify-center rounded-full bg-green-100'>
                                        <span className='text-sm font-semibold text-green-600'>
                                            LC
                                        </span>
                                    </div>
                                    <div>
                                        <div className='font-semibold'>
                                            Lisa Chen
                                        </div>
                                        <div className='text-sm text-gray-600'>
                                            Sustainability Consultant
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </div>
                </section>
                {/* CallToAction Section */}
                <section className='w-full bg-gradient-to-r from-green-600 to-blue-600 py-12 md:py-24 lg:py-32'>
                    <div className='container mx-auto px-4 md:px-6'>
                        <div className='flex flex-col items-center justify-center space-y-4 text-center'>
                            <div className='space-y-2'>
                                <h2 className='text-3xl font-bold tracking-tighter text-white sm:text-5xl'>
                                    Ready to Transform Your Business?
                                </h2>
                                <p className='max-w-[600px] text-green-100 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed'>
                                    Join hundreds of energy consultants who are
                                    already growing their business with
                                    EnergyPro.
                                </p>
                            </div>
                            <div className='w-full max-w-sm space-y-2'>
                                <form className='flex gap-2'>
                                    <InputText
                                        value={emailForRegistration}
                                        onChange={(e) =>
                                            setEmailForRegistration(
                                                e.target.value,
                                            )
                                        }
                                        type='email'
                                        placeholder='Enter your email'
                                        className='max-w-lg flex-1 border-white/20 bg-white/10 text-white placeholder:text-green-100'
                                    />
                                    <Link
                                        to={`?email=${emailForRegistration}#register`}
                                    >
                                        <Button className='bg-white text-green-600 hover:bg-gray-100'>
                                            Start Free Trial
                                        </Button>
                                    </Link>
                                </form>
                                <p className='text-xs text-green-100'>
                                    Start for free • No credit card required •
                                    Cancel anytime
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
};
export default GetStarted;
