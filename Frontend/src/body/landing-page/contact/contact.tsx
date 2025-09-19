import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Badge } from 'primereact/badge';

export default function ContactPage() {
  const handleContactClick = () => {
    window.location.href = "mailto:contact@eco-advisor.com?subject=Energy Consulting Inquiry"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="text-center space-y-4">
          <Badge value="Energy Consulting Solutions" className="mb-4">
         </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900">Get In Touch</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Ready to scale your energy consulting business? We're here to help you find quality leads, manage customers
            efficiently, and grow your consultancy to new heights.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Business Information */}
          <div className="space-y-6">
            <Card>
              <div>
                <div className="flex items-center gap-2">
                    About Our Platform
                </div>
                <div>Empowering energy consultants with cutting-edge tools</div>
              </div>
              <div className="space-y-4">
                <p className="text-gray-700">
                  Our comprehensive platform is designed specifically for energy consultants who want to streamline
                  their operations and accelerate business growth. We understand the unique challenges in the energy
                  consulting industry.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <div>
                      <h4 className="font-semibold">Lead Generation</h4>
                      <p className="text-sm text-gray-600">Find qualified prospects efficiently</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div>
                      <h4 className="font-semibold">Customer Management</h4>
                      <p className="text-sm text-gray-600">Organize and track client relationships</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div>
                      <h4 className="font-semibold">Business Scaling</h4>
                      <p className="text-sm text-gray-600">Tools to grow your consultancy</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div>
                      <h4 className="font-semibold">Industry Expertise</h4>
                      <p className="text-sm text-gray-600">Built by energy professionals</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div>
                <div>Why Choose Our Platform?</div>
              </div>
              <div>
                <ul className="space-y-3">
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <span className="text-gray-700">Specialized tools designed for energy consultants</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <span className="text-gray-700">Proven track record of helping consultants scale</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <span className="text-gray-700">Comprehensive lead management and CRM features</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <span className="text-gray-700">Dedicated support from industry experts</span>
                  </li>
                </ul>
              </div>
            </Card>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <Card>
              <div>
                <div className="flex items-center gap-2">
                  Contact Information
                </div>
                <div>Ready to transform your energy consulting business?</div>
              </div>
              <div className="space-y-6">
                <div className="text-center">
                  <Button
                    onClick={handleContactClick}
                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-white px-8 py-3 text-lg"
                  >
                    Contact Us Now
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">Click to open your email client</p>
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-gray-600">contact@eco-advisor.com</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium">Phone</p>
                      <p className="text-gray-600">0049 (0) 123 456789</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium">Address</p>
                      <p className="text-gray-600">
                        Leo-Graetz Straße 17
                        <br />
                        81379 München
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div>
                <div className="flex items-center gap-2">
                  Business Hours
                </div>
              </div>
              <div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Monday - Friday</span>
                    <span className="font-medium">9:00 AM - 6:00 PM EST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Saturday</span>
                    <span className="font-medium">10:00 AM - 4:00 PM EST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sunday</span>
                    <span className="font-medium">Closed</span>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Response Time:</strong> We typically respond to inquiries within 2-4 business hours.
                  </p>
                </div>
              </div>
            </Card>

            <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
              <div className="p-6">
                <h3 className="text-xl font-bold mb-2">Ready to Get Started?</h3>
                <p className="mb-4 opacity-90">
                  Join hundreds of energy consultants who have already transformed their business with our platform.
                </p>
                <Button
                  onClick={handleContactClick}
                  className="bg-white text-gray-900 hover:bg-gray-100"
                >
                  Send Us a Message
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
