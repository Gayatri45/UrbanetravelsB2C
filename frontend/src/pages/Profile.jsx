import Breadcrumb from '../components/Breadcrumb';
import CoverOne from '../images/cover/cover-01.png';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Building2,
  User,
  Mail,
  Phone,
  FileText,
  MapPin,
  Globe,
  Smartphone,
  Link,
  MessageSquare,
  Check,
  Camera,
  Loader2,
} from 'lucide-react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { API_URL } from '../api/api';

// Placeholder image for when orgLogo is unavailable or fails to load
const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/150?text=No+Image';

const Profile = () => {
  const [coverImage, setCoverImage] = useState(CoverOne);
  const [orgLogo, setOrgLogo] = useState(null);
  const [formData, setFormData] = useState({
    orgName: '',
    orgAddress: '',
    gst: '',
    yearOfIncorporation: '',
    description: '',
    contactPersonName: '',
    email: '',
    phoneNo: '',
    username: '',
    country: '',
    state: '',
    city: '',
    pincode: '',
    fax: '',
    website_url: '',
    orgLogo: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const agentInfo = JSON.parse(localStorage.getItem('agentInfo') || '{}');
  const agentId = agentInfo.agentId;
  const isAuthenticated = !!agentId;

  const fetchAgentProfile = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to view your profile.');
      navigate('/', { state: { from: location } });
      setIsLoading(false);
      return;
    }

    try {
      const response = await axios.get(`${API_URL}/agents/api/profile`, {
        withCredentials: true,
      });

      const { agent } = response.data;
      console.log('Fetched agent profile:', agent);
      console.log('Backend orgLogo:', agent.orgLogo);
      console.log('Constructed orgLogo URL:', agent.orgLogo ? `${API_URL}${agent.orgLogo}` : 'No orgLogo provided');

      setFormData({
        orgName: agent.orgName || '',
        orgAddress: agent.orgAddress || '',
        gst: agent.gst || '',
        yearOfIncorporation: agent.yearOfIncorporation || '',
        description: agent.description || '',
        contactPersonName: agent.contactPersonName || '',
        email: agent.email || '',
        phoneNo: agent.phoneNo || '',
        username: agent.username || '',
        country: agent.country || '',
        state: agent.state || '',
        city: agent.city || '',
        pincode: agent.pincode || '',
        fax: agent.fax || '',
        website_url: agent.website_url || '',
        orgLogo: null,
      });
      setOrgLogo(agent.orgLogo || null);
      setImageError(false);
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error(error.response?.data?.message || 'Failed to load profile');
      if (error.response?.status === 401) {
        navigate('/', { state: { from: location } });
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAgentProfile();
  }, [navigate, location, agentId, isAuthenticated]);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleProfileImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size exceeds 5MB limit');
        return;
      }
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        toast.error('Only JPEG or PNG images are allowed');
        return;
      }
      console.log('Selected file:', {
        name: file.name,
        size: file.size,
        type: file.type,
      });
      setFormData((prev) => ({ ...prev, orgLogo: file }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setOrgLogo(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size exceeds 5MB limit');
        return;
      }
      if (!['image/jpeg', 'image/png'].includes(file.type)) {
        toast.error('Only JPEG or PNG images are allowed');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!isAuthenticated) {
      toast.error('Please sign in to update your profile.');
      navigate('/login', { state: { from: location } });
      setIsSubmitting(false);
      return;
    }

    const submitData = new FormData();
    Object.keys(formData).forEach((key) => {
      if (key === 'orgLogo' && formData[key]) {
        console.log('Appending orgLogo:', formData[key].name);
        submitData.append('orgLogo', formData[key]);
      } else if (formData[key]) {
        console.log(`Appending ${key}:`, formData[key]);
        submitData.append(key, formData[key]);
      }
    });

    console.log('FormData contents:');
    for (let [key, value] of submitData.entries()) {
      console.log(`${key}:`, value instanceof File ? value.name : value);
    }

    try {
      const response = await axios.put(`${API_URL}/api/agents/api/profile`, submitData, {
        withCredentials: true,
      });

      const updatedAgent = response.data.agent;
      console.log('Updated agent profile:', updatedAgent);
      console.log('Updated orgLogo:', updatedAgent.orgLogo);

      setFormData((prev) => ({
        ...prev,
        orgName: updatedAgent.orgName || '',
        orgAddress: updatedAgent.orgAddress || '',
        gst: updatedAgent.gst || '',
        yearOfIncorporation: updatedAgent.yearOfIncorporation || '',
        description: updatedAgent.description || '',
        contactPersonName: updatedAgent.contactPersonName || '',
        email: updatedAgent.email || '',
        phoneNo: updatedAgent.phoneNo || '',
        username: updatedAgent.username || '',
        country: updatedAgent.country || '',
        state: updatedAgent.state || '',
        city: updatedAgent.city || '',
        pincode: updatedAgent.pincode || '',
        fax: updatedAgent.fax || '',
        website_url: updatedAgent.website_url || '',
        orgLogo: null, // Reset after upload
      }));
      setOrgLogo(updatedAgent.orgLogo || null);
      setImageError(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.message || 'Failed to update profile');
      if (error.response?.status === 401) {
        navigate('/login', { state: { from: location } });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageError = () => {
    setImageError(true);
    console.warn('Failed to load orgLogo, using placeholder image');
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-100">
        <div className="text-gray-800 text-lg flex items-center">
          <Loader2 className="h-6 w-6 mr-2 animate-spin text-orange-400" />
          Loading profile...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Breadcrumb pageName="Agent Profile" breadcrumbs={[{ name: 'Admin /', link: '#' }]} />

        <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
          <div className="relative h-48 sm:h-64">
            <img
              src={coverImage}
              alt="profile cover"
              className="h-full w-full object-cover object-center opacity-80"
            />
            <div className="absolute inset-0 bg-orange-300/30"></div>
            <div className="absolute right-4 top-4">
              <label
                htmlFor="cover"
                className="flex items-center justify-center gap-2 rounded-lg bg-orange-300 text-gray-800 py-2 px-4 text-sm font-medium hover:bg-orange-400 transition-all duration-300 cursor-pointer shadow-md"
              >
                <Camera className="w-5 h-5 text-orange-400" />
                <span>Change Cover</span>
                <input
                  type="file"
                  name="cover"
                  id="cover"
                  className="sr-only"
                  accept="image/jpeg,image/png"
                  onChange={handleCoverChange}
                />
              </label>
            </div>
          </div>

          <div className="px-4 sm:px-6 pb-8">
            <div className="flex flex-col items-center -mt-16 sm:-mt-20 relative z-10">
              <div className="relative group">
                <div className="h-32 w-32 sm:h-40 sm:w-40 rounded-full border-4 border-gray-200 bg-gray-100 shadow-md overflow-hidden">
                  <img
                    src={orgLogo ? (typeof orgLogo === 'string' ? `${API_URL}${orgLogo}` : orgLogo) : PLACEHOLDER_IMAGE}
                    alt="profile"
                    className="h-full w-full object-cover"
                    onError={handleImageError}
                  />
                </div>
                <label
                  htmlFor="profile"
                  className="absolute bottom-2 right-2 flex items-center justify-center h-10 w-10 rounded-full bg-orange-300 text-gray-800 hover:bg-orange-400 transition-all duration-300 cursor-pointer shadow-md opacity-0 group-hover:opacity-100"
                >
                  <Camera className="w-5 h-5 text-orange-400" />
                  <input
                    type="file"
                    name="profile"
                    id="profile"
                    className="sr-only"
                    accept="image/jpeg,image/png"
                    onChange={handleProfileImageChange}
                    disabled={isSubmitting}
                  />
                </label>
              </div>

              <div className="mt-4 text-center">
                <h1 className="text-2xl font-bold text-gray-800">
                  {formData.orgName || 'Urbane Travel LLP'}
                </h1>
                <div className="mt-2 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
                  <span className="bg-orange-50 text-orange-400 text-xs font-medium px-3 py-1 rounded-full">
                    Agent
                  </span>
                  <span className="text-gray-600 font-medium text-sm">
                    {formData.username || 'URBANEIN39489169'}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full mx-auto mt-8 sm:mt-12">
              <div className="rounded-lg border border-gray-200 bg-gray-100 shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
                <div className="bg-gray-200 py-3 px-4">
                  <div className="flex items-center">
                    <User className="h-5 w-5 text-orange-400 mr-2" />
                    <div>
                      <h3 className="text-base font-semibold text-gray-800">Update Agent Profile</h3>
                      <p className="text-gray-600 text-xs mt-0.5">Fill in your details below</p>
                    </div>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="p-4 space-y-6">
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="orgName"
                        >
                          <Building2 className="h-4 w-4 mr-1.5 text-orange-400" />
                          Agency Name<span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="orgName"
                            type="text"
                            value={formData.orgName}
                            onChange={handleInputChange}
                            placeholder="Enter Agency Name"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                            required
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Building2 className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="username"
                        >
                          <User className="h-4 w-4 mr-1.5 text-orange-400" />
                          Agency Code
                        </label>
                        <div className="relative">
                          <input
                            id="username"
                            type="text"
                            value={formData.username}
                            onChange={handleInputChange}
                            placeholder="Enter Agency Code"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                            readOnly
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <User className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="contactPersonName"
                        >
                          <User className="h-4 w-4 mr-1.5 text-orange-400" />
                          Contact Person Name<span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="contactPersonName"
                            type="text"
                            value={formData.contactPersonName}
                            onChange={handleInputChange}
                            placeholder="Enter contact person name"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                            required
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <User className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="email"
                        >
                          <Mail className="h-4 w-4 mr-1.5 text-orange-400" />
                          Email<span className="text-red-500 ml-1">*</span>
                        </label>
                        <div className="relative">
                          <input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="Enter email"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                            required
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Mail className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="phoneNo"
                        >
                          <Phone className="h-4 w-4 mr-1.5 text-orange-400" />
                          Contact No.
                        </label>
                        <div className="relative">
                          <input
                            id="phoneNo"
                            type="tel"
                            value={formData.phoneNo}
                            onChange={handleInputChange}
                            placeholder="Enter contact number"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Phone className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="fax"
                        >
                          <Smartphone className="h-4 w-4 mr-1.5 text-orange-400" />
                          Fax
                        </label>
                        <div className="relative">
                          <input
                            id="fax"
                            type="text"
                            value={formData.fax}
                            onChange={handleInputChange}
                            placeholder="Enter fax number"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Smartphone className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="gst"
                        >
                          <FileText className="h-4 w-4 mr-1.5 text-orange-400" />
                          GST Number
                        </label>
                        <div className="relative">
                          <input
                            id="gst"
                            type="text"
                            value={formData.gst}
                            onChange={handleInputChange}
                            placeholder="Enter GST number"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <FileText className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="yearOfIncorporation"
                        >
                          <FileText className="h-4 w-4 mr-1.5 text-orange-400" />
                          Year of Incorporation
                        </label>
                        <div className="relative">
                          <input
                            id="yearOfIncorporation"
                            type="number"
                            value={formData.yearOfIncorporation}
                            onChange={handleInputChange}
                            placeholder="Enter year of incorporation"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <FileText className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        className="flex items-center text-sm font-medium text-gray-800 mb-1"
                        htmlFor="orgAddress"
                      >
                        <MapPin className="h-4 w-4 mr-1.5 text-orange-400" />
                        Address
                      </label>
                      <div className="relative">
                        <input
                          id="orgAddress"
                          type="text"
                          value={formData.orgAddress}
                          onChange={handleInputChange}
                          placeholder="Enter address"
                          className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                        />
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <MapPin className="h-4 w-4 text-orange-400" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="country"
                        >
                          <Globe className="h-4 w-4 mr-1.5 text-orange-400" />
                          Country
                        </label>
                        <div className="relative">
                          <select
                            id="country"
                            value={formData.country}
                            onChange={handleInputChange}
                            className="w-full px-4 pl-10 pr-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300 appearance-none"
                          >
                            <option value="">-Select-</option>
                            <option value="USA">USA</option>
                            <option value="UK">UK</option>
                            <option value="Canada">Canada</option>
                            <option value="India">India</option>
                          </select>
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <Globe className="h-4 w-4 text-orange-400" />
                          </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg className="h-4 w-4 text-orange-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="state"
                        >
                          <MapPin className="h-4 w-4 mr-1.5 text-orange-400" />
                          State
                        </label>
                        <div className="relative">
                          <select
                            id="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className="w-full px-4 pl-10 pr-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300 appearance-none"
                          >
                            <option value="">-Select-</option>
                            <option value="Andhra Pradesh">Andhra Pradesh</option>
                            <option value="Bihar">Bihar</option>
                            <option value="Chandigarh">Chandigarh</option>
                            <option value="Haryana">Haryana</option>
                          </select>
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <MapPin className="h-4 w-4 text-orange-400" />
                          </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg className="h-4 w-4 text-orange-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="city"
                        >
                          <MapPin className="h-4 w-4 mr-1.5 text-orange-400" />
                          City
                        </label>
                        <div className="relative">
                          <select
                            id="city"
                            value={formData.city}
                            onChange={handleInputChange}
                            className="w-full px-4 pl-10 pr-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300 appearance-none"
                          >
                            <option value="">-Select-</option>
                            <option value="Rohtak">Rohtak</option>
                            <option value="Kurukshetra">Kurukshetra</option>
                            <option value="Gurgaon">Gurgaon</option>
                          </select>
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <MapPin className="h-4 w-4 text-orange-400" />
                          </div>
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <svg className="h-4 w-4 text-orange-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label
                          className="flex items-center text-sm font-medium text-gray-800 mb-1"
                          htmlFor="pincode"
                        >
                          <MapPin className="h-4 w-4 mr-1.5 text-orange-400" />
                          Pincode
                        </label>
                        <div className="relative">
                          <input
                            id="pincode"
                            type="text"
                            value={formData.pincode}
                            onChange={handleInputChange}
                            placeholder="Enter pincode"
                            className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                          />
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                            <MapPin className="h-4 w-4 text-orange-400" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        className="flex items-center text-sm font-medium text-gray-800 mb-1"
                        htmlFor="website_url"
                      >
                        <Link className="h-4 w-4 mr-1.5 text-orange-400" />
                        Website
                      </label>
                      <div className="relative">
                        <input
                          id="website_url"
                          type="url"
                          value={formData.website_url}
                          onChange={handleInputChange}
                          placeholder="Enter website URL"
                          className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                        />
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                          <Link className="h-4 w-4 text-orange-400" />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        className="flex items-center text-sm font-medium text-gray-800 mb-1"
                        htmlFor="description"
                      >
                        <MessageSquare className="h-4 w-4 mr-1.5 text-orange-400" />
                        Description
                      </label>
                      <div className="relative">
                        <textarea
                          id="description"
                          rows={4}
                          value={formData.description}
                          onChange={handleInputChange}
                          placeholder="Enter agency description"
                          className="w-full px-4 pl-10 py-2 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm focus:ring-2 focus:ring-orange-300/50 hover:border-gray-300 transition-all duration-300"
                        ></textarea>
                        <div className="absolute top-2 left-0 flex items-start pl-3 pointer-events-none">
                          <MessageSquare className="h-4 w-4 text-orange-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className={`w-full px-6 py-2 rounded-lg bg-orange-300 text-gray-800 font-medium transition-all duration-300 hover:bg-orange-400 hover:shadow-lg focus:ring-2 focus:ring-orange-300/50 flex items-center justify-center text-sm ${
                        isSubmitting ? 'opacity-60 cursor-not-allowed' : ''
                      }`}
                    >
                      {isSubmitting ? (
                        <Loader2 className="h-5 w-5 mr-2 animate-spin text-orange-400" />
                      ) : (
                        <Check className="h-5 w-5 mr-2 text-orange-400" />
                      )}
                      {isSubmitting ? 'Updating...' : 'Update Profile'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;