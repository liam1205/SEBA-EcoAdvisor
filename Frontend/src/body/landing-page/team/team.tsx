import { Card } from 'primereact/card';
import { Badge } from 'primereact/badge';
import { Button } from 'primereact/button';

export default function TeamPage() {
    const handleContactClick = () => {
        window.location.href =
            'mailto:contact@eco-advisor.com?subject=Energy Consulting Inquiry';
    };

    const teamMembers = [
        {
            name: 'Liam Greißing',
            role: 'Senior Energy Consultant',
            specialization: 'Renewable Energy Systems',
            image: '/src/assets/images/ecoAdvisorTeam/Liam.jpeg',
            email: 'l.g@eco-advisor.com',
            phone: '0049 (0) 123 456789',
            bio: '15+ years experience in solar and wind energy projects. Certified DIN V 18599 with expertise in commercial energy audits.',
        },
        {
            name: 'Jonas Hoffmann',
            role: 'Lead Energy Analyst',
            specialization: 'Energy Efficiency & Auditing',
            image: '/src/assets/images/ecoAdvisorTeam/Jonas.jpeg',
            email: 'j.h@eco-advisor.com',
            phone: '0049 (0) 123 456789',
            bio: 'Specialized in building energy modeling and HVAC optimization. Over 200 successful energy efficiency projects completed.',
        },
        {
            name: 'Dominik Rammelsberger',
            role: 'Sustainability Consultant',
            specialization: 'Carbon Footprint Analysis',
            image: '/src/assets/images/ecoAdvisorTeam/Dominik.jpeg',
            email: 'd.r@eco-advisor.com',
            phone: '0049 (0) 123 456789',
            bio: 'Expert in ESG reporting and carbon reduction strategies. Helps organizations achieve net-zero emissions goals.',
        },
        {
            name: 'Elias Singer',
            role: 'Project Manager',
            specialization: 'Energy Infrastructure',
            image: '/src/assets/images/ecoAdvisorTeam/Elias.jpeg',
            email: 'e.s@eco-advisor.com',
            phone: '0049 (0) 123 456789',
            bio: 'ISO 50001 certified with extensive experience managing large-scale renewable energy installations and grid modernization projects.',
        },
    ];

    return (
        <div className='min-h-screen bg-gradient-to-br from-green-50 to-blue-50'>
            <div className='container mx-auto px-4 py-12'>
                {/* Header Section */}
                <div className='mb-16 text-center'>
                    <h1 className='mb-6 text-4xl font-bold text-gray-900 md:text-5xl'>
                        Meet Our Expert Team
                    </h1>
                    <div className='mx-auto max-w-3xl'>
                        <p className='mb-8 text-lg leading-relaxed text-gray-600'>
                            Our team of certified energy consultants brings
                            decades of combined experience in renewable energy,
                            sustainability, energy efficiency and software
                            development. We're passionate about helping energy
                            consultants and organizations to scale their impact,
                            reduce costs for their clients and optimize their
                            services.
                        </p>
                        <div className='flex flex-wrap justify-center gap-4'>
                            <Badge
                                severity='secondary'
                                value='DIN V 18599 Certified Professionals'
                                className='px-4'
                            ></Badge>
                            <Badge
                                severity='secondary'
                                value='500+ Projects Completed'
                                className='px-4'
                            ></Badge>
                            <Badge
                                severity='secondary'
                                value='ISO 50001 Experts'
                                className='px-4'
                            ></Badge>
                        </div>
                    </div>
                </div>

                {/* Team Grid */}
                <div className='grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4'>
                    {teamMembers.map((member, index) => (
                        <Card
                            key={index}
                            className='group transform border-0 bg-white/80 shadow-lg backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl'
                        >
                            <div className='p-6'>
                                {/* Profile Image */}
                                <div className='relative mb-6'>
                                    <div className='mx-auto h-32 w-32 overflow-hidden rounded-full ring-4 ring-green-100 transition-all duration-300 group-hover:ring-green-200'>
                                        <img
                                            src={member.image || '/Elias.jpeg'}
                                            alt={member.name}
                                            width={128}
                                            height={128}
                                            className='h-full w-full object-cover'
                                        />
                                    </div>
                                </div>

                                {/* Member Info */}
                                <div className='mb-4 text-center'>
                                    <h3 className='mb-1 text-xl font-bold text-gray-900'>
                                        {member.name}
                                    </h3>
                                    <p className='mb-2 font-semibold text-green-600'>
                                        {member.role}
                                    </p>
                                    <Badge
                                        value={member.specialization}
                                        className='mb-3'
                                    ></Badge>
                                </div>

                                {/* Bio */}
                                <p className='mb-6 text-sm leading-relaxed text-gray-600'>
                                    {member.bio}
                                </p>

                                {/* Contact Info */}
                                <div className='space-y-3'>
                                    <div className='flex items-center justify-center gap-2 text-sm text-gray-600 transition-colors hover:text-green-600'>
                                        {/* <Mail className="w-4 h-4" /> */}
                                        <span className='truncate'>
                                            {member.email}
                                        </span>
                                    </div>
                                    <div className='flex items-center justify-center gap-2 text-sm text-gray-600 transition-colors hover:text-green-600'>
                                        {/* <Phone className="w-4 h-4" /> */}
                                        <span>{member.phone}</span>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Bottom CTA Section */}
                <div className='mt-16 rounded-2xl bg-white/60 p-8 text-center shadow-lg backdrop-blur-sm'>
                    <h2 className='mb-4 text-2xl font-bold text-gray-900'>
                        Ready to Start Your Energy Journey?
                    </h2>
                    <p className='mx-auto mb-6 max-w-2xl text-gray-600'>
                        Our team is here to help you scaling your energy
                        consulting business, optimize your services and reduce
                        costs for your clients.
                    </p>
                    <div className='flex flex-col justify-center gap-4 sm:flex-row'>
                        <Button
                            onClick={handleContactClick}
                            className='rounded-lg bg-green-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-green-700'
                        >
                            Schedule Consultation
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
