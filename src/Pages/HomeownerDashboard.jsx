import React, { useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import TenderForm from "./TenderForm";
import axios from "axios";
import { loadStripe } from '@stripe/stripe-js';
import { CardElement, Elements, useStripe, useElements } from '@stripe/react-stripe-js';
import "./HomeownerDashboard.css";
import { FaBell } from "react-icons/fa";

// Mock data for payments (will be replaced with real data)
const mockPayments = [
  {
    id: 1,
    projectId: 2,
    amount: 5000,
    date: "2025-07-15",
    status: "Completed",
    method: "Bank Transfer",
    invoice: "INV-2025-07-001",
  },
  {
    id: 2,
    projectId: 2,
    amount: 3000,
    date: "2025-08-01",
    status: "Pending",
    method: "Credit Card",
    invoice: "INV-2025-08-001",
  },
];

// SVG Icons Components
const DashboardIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

const TenderIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const ContractorsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);

const PaymentsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
    <line x1="1" y1="10" x2="23" y2="10"></line>
  </svg>
);

const DocumentsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 14 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const SettingsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="3"></circle>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
  </svg>
);

const LogoutIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
    <polyline points="16 17 21 12 16 7"></polyline>
    <line x1="21" y1="12" x2="9" y2="12"></line>
  </svg>
);

const LocationIcon = () => (
  <svg className="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const CalendarIcon = () => (
  <svg className="icon-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const HomeIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);

// Stripe Payment Form Component
const StripePaymentForm = ({ amount, projectId, onSuccess, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);
    setError(null);

    if (!stripe || !elements) {
      return;
    }

    try {
      // Create payment intent
      const response = await axios.post('http://localhost:5000/api/payments/create-intent', {
        amount: amount * 100, // Convert to cents
        currency: 'usd',
        metadata: { projectId }
      });

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        response.data.clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: {
              name: "Homeowner",
            },
          }
        }
      );

      if (stripeError) {
        setError(stripeError.message);
        setProcessing(false);
        return;
      }

      if (paymentIntent.status === 'succeeded') {
        onSuccess(paymentIntent);
      }
    } catch (err) {
      setError(err.message);
      setProcessing(false);
    }
  };

  return (
    <div className="payment-modal">
      <h3>Pay ${amount.toLocaleString()}</h3>
      <form onSubmit={handleSubmit}>
    <CardElement options={{ style: { base: { fontSize: '16px' } } }} />

        {error && <div className="payment-error">{error}</div>}
        <div className="payment-actions">
          <button type="button" onClick={onClose} disabled={processing}>
            Cancel
          </button>
          <button type="submit" disabled={!stripe || processing}>
            {processing ? 'Processing...' : `Pay $${amount.toLocaleString()}`}
          </button>
        </div>
      </form>
    </div>
  );
};

const HomeownerDashboard = () => {
  const { userData, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contractors, setContractors] = useState([]);
  const [contractorsLoading, setContractorsLoading] = useState(true);
  const [contractorsError, setContractorsError] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showNewProjectForm, setShowNewProjectForm] = useState(false);
  const [selectedContractor, setSelectedContractor] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [timeRangeFilter, setTimeRangeFilter] = useState("all");
  const [payments, setPayments] = useState(mockPayments);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [stripePromise, setStripePromise] = useState(null);
  const [newProject, setNewProject] = useState({
    title: "",
    budget: "",
    location: "",
    startDate: "",
    completionDate: "",
    description: "",
  });

  const [contractorBids, setContractorBids] = useState([]);
  const [bidsLoading, setBidsLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Load notifications from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('homeownerNotifications');
    if (saved) {
      setNotifications(JSON.parse(saved));
    }
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('homeownerNotifications', JSON.stringify(notifications));
  }, [notifications]);

  // API base URL
  const apiBaseUrl = "http://localhost:5000/api";
  const projectsApiBaseUrl = `${apiBaseUrl}/tenders`;
  const paymentsApiBaseUrl = `${apiBaseUrl}/payments`;

  // Initialize Stripe
  useEffect(() => {
    const initializeStripe = async () => {
      const stripeInstance = await loadStripe('your_publishable_key');
      setStripePromise(stripeInstance);
    };
    initializeStripe();
  }, []);

  // Fetch projects from the database
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true);
        setError(null);
        const config = {
          headers: { Authorization: `Bearer ${userData?.token || ""}` },
        };
        const response = await axios.get(projectsApiBaseUrl, config);
        
        console.log('🔍 Raw API response:', response.data);
        
        // Handle both array and object responses
        let tenderData = response.data;
        if (response.data.tenders) {
          tenderData = response.data.tenders;
        }
        
        const fetchedProjects = tenderData.map((project) => ({
          id: project._id || project.id || Math.random().toString(36).substr(2, 9),
          title: project.title || project.contractor || project.originalFilename || "Untitled Project",
          budget: Number(project.budget || project.bidAmount || 0),
          location: project.location || "N/A",
          startDate: project.startDate || project.lastUpdated ? new Date(project.lastUpdated).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
          completionDate: project.completionDate || new Date().toISOString().split("T")[0],
          status: project.status || "Planning",
          contractor: project.contractor || null,
          bids: project.bids || [],
          documents: project.documents || [],
          progress: Number(project.progress || 0),
        }));
        
        console.log('🔍 Processed projects:', fetchedProjects);
        setProjects(fetchedProjects);
      } catch (err) {
        console.error("Failed to fetch projects:", err);
        setError("Failed to load projects. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [userData?.token]);

  // Fetch payments from the database
  const fetchPayments = async () => {
    try {
      const config = {
        headers: { Authorization: `Bearer ${userData?.token || ""}` },
      };
      const response = await axios.get(paymentsApiBaseUrl, config);
      setPayments(response.data);
    } catch (err) {
      console.error("Failed to fetch payments:", err);
      // Fallback to mock data if API fails
      setPayments(mockPayments);
    }
  };

  // Fetch contractors from the bids array of tenders
  useEffect(() => {
    const fetchContractors = async () => {
      try {
        setContractorsLoading(true);
        setContractorsError(null);
        const config = {
          headers: { Authorization: `Bearer ${userData?.token || ""}` },
        };
        const response = await axios.get(projectsApiBaseUrl, config);
        
        console.log("🔍 Tenders API Response for Contractors:", response.data);
        
        // Handle both array and object responses
        let tenderData = response.data;
        if (response.data.tenders) {
          tenderData = response.data.tenders;
        }
        
        const contractorMap = new Map();
        tenderData.forEach((tender) => {
          const bidsArray = Array.isArray(tender.bids) ? tender.bids : [];
          bidsArray.forEach((bid) => {
            const contractorId = bid.contractorId || bid.contractor || Math.random().toString(36).substr(2, 9);
            if (!contractorMap.has(contractorId)) {
              contractorMap.set(contractorId, {
                id: contractorId,
                name: bid.contractor || "Unknown Contractor",
                rating: Number(bid.rating || 0),
                experience: bid.experience || "N/A",
                specialization: bid.specialization || ["General"],
                completedProjects: Number(bid.completedProjects || 0),
                location: bid.location || tender.location || "N/A",
                contact: bid.contact || "N/A",
                priceRange: bid.priceRange || "$$",
                bids: [{
                  tenderId: tender._id || tender.id,
                  tenderTitle: tender.title || tender.contractor || tender.originalFilename || "Untitled Tender",
                  amount: Number(bid.amount || 0),
                  timeline: bid.timeline || "N/A",
                }],
              });
            } else {
              const existing = contractorMap.get(contractorId);
              existing.bids.push({
                tenderId: tender._id || tender.id,
                tenderTitle: tender.title || tender.contractor || tender.originalFilename || "Untitled Tender",
                amount: Number(bid.amount || 0),
                timeline: bid.timeline || "N/A",
              });
              contractorMap.set(contractorId, existing);
            }
          });
        });

        const fetchedContractors = Array.from(contractorMap.values());
        console.log("🔍 Extracted Contractors:", fetchedContractors);
        setContractors(fetchedContractors);
      } catch (err) {
        console.error("Failed to fetch contractors from tenders:", err);
        setContractorsError(`Failed to load contractors: ${err.message}. Please try again later.`);
      } finally {
        setContractorsLoading(false);
      }
    };
    fetchContractors();
  }, [userData?.token]);

  const fetchContractorBids = async (tenders) => {
    setBidsLoading(true);
    try {
      let allBids = [];
      for (const tender of tenders) {
        const res = await axios.get(`http://localhost:5000/api/bids?tender=${tender.id}`);
        allBids = allBids.concat(res.data.bids);
      }
      // Group by contractor
      const contractorMap = new Map();
      allBids.forEach((bid) => {
        if (!contractorMap.has(bid.contractor)) {
          contractorMap.set(bid.contractor, {
            contractorId: bid.contractor,
            tenderBids: [bid],
          });
        } else {
          contractorMap.get(bid.contractor).tenderBids.push(bid);
        }
      });
      setContractorBids(Array.from(contractorMap.values()));
    } catch (err) {
      setContractorBids([]);
    }
    setBidsLoading(false);
  };

  useEffect(() => {
    if (projects.length > 0) {
      fetchContractorBids(projects);
    }
  }, [projects]);

  // Calculate project status counts
  const statusCounts = projects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {});

  // Filter projects based on status and time range
  const filteredProjects = projects.filter((project) => {
    if (statusFilter !== "all" && project.status !== statusFilter) return false;
    const now = new Date();
    const startDate = new Date(project.startDate);
    if (timeRangeFilter === "upcoming" && startDate < now) return false;
    if (timeRangeFilter === "active" && (startDate > now || project.status === "Completed")) return false;
    if (timeRangeFilter === "completed" && project.status !== "Completed") return false;
    if (searchQuery && !project.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleCreateProject = async (e) => {
    e.preventDefault();
    const project = {
      title: newProject.title,
      budget: parseFloat(newProject.budget),
      location: newProject.location,
      startDate: newProject.startDate,
      completionDate: newProject.completionDate,
      status: "Planning",
      contractor: null,
      bids: [],
      documents: [],
      progress: 0,
    };
    try {
      const response = await axios.post(projectsApiBaseUrl, project, {
        headers: { Authorization: `Bearer ${userData?.token || ""}` },
      });
      setProjects([...projects, { id: response.data._id, ...project }]);
      setNotifications(prev => [
        ...prev,
        {
          message: "You created a new tender!",
          tender: response.data,
          timestamp: new Date().toISOString()
        }
      ]);
      setNewProject({
        title: "",
        budget: "",
        location: "",
        startDate: "",
        completionDate: "",
        description: "",
      });
      setShowNewProjectForm(false);
      alert("Project created successfully!");
    } catch (err) {
      console.error("Failed to create project:", err);
      alert("Failed to create project. Please try again.");
    }
  };

  const acceptBid = (projectId, bidId) => {
    setProjects(
      projects.map((project) => {
        if (project.id === projectId) {
          const acceptedBid = project.bids.find((bid) => bid.id === bidId);
          return {
            ...project,
            status: "In Progress",
            contractor: acceptedBid.contractor,
            bids: [],
          };
        }
        return project;
      })
    );
    alert("Bid accepted! Project status updated.");
  };

  const updateProjectStatus = (projectId, newStatus) => {
    setProjects(
      projects.map((project) => {
        if (project.id === projectId) {
          return { ...project, status: newStatus };
        }
        return project;
      })
    );
  };

  const uploadProjectDocument = (projectId, files) => {
    const newDocs = Array.from(files).map((f) => f.name);
    setProjects(
      projects.map((project) => {
        if (project.id === projectId) {
          return {
            ...project,
            documents: [...project.documents, ...newDocs],
          };
        }
        return project;
      })
    );
  };

  const removeProjectDocument = (projectId, index) => {
    setProjects(
      projects.map((project) => {
        if (project.id === projectId) {
          const newDocs = [...project.documents];
          newDocs.splice(index, 1);
          return {
            ...project,
            documents: newDocs,
          };
        }
        return project;
      })
    );
  };

  const updateProjectProgress = (projectId, progress) => {
    setProjects(
      projects.map((project) => {
        if (project.id === projectId) {
          return { ...project, progress };
        }
        return project;
      })
    );
  };

  // Handle payment initiation
  const handlePaymentInitiation = (payment) => {
    setSelectedPayment(payment);
    setShowPaymentModal(true);
  };

  // Handle payment success
  const handlePaymentSuccess = async (paymentIntent) => {
    try {
      // Update payment status in backend
      await axios.post(`${paymentsApiBaseUrl}/confirm`, {
        paymentId: selectedPayment.id,
        stripePaymentId: paymentIntent.id,
        status: 'completed'
      }, {
        headers: { Authorization: `Bearer ${userData?.token || ""}` }
      });
      
      alert('Payment succeeded!');
      fetchPayments(); // Refresh payments list
      setShowPaymentModal(false);
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('Payment confirmation failed. Please check your payments.');
    }
  };

  // Create sample tenders for testing
  const createSampleTenders = async () => {
    try {
      console.log('🔍 Creating sample tenders...');
      
      const sampleTenders = [
        {
          contractor: "ABC Construction Co.",
          licenseCategory: "Class A",
          specialization: "Residential Construction",
          bidAmount: 250000,
          projectDuration: 120,
          warranty: 24,
          experience: 15,
          successRate: 92,
          clientRating: 4.8,
          rejectionHistory: 1,
          safetyCertification: "OSHA Certified",
          materialSourceCertainty: 95,
          status: "open"
        },
        {
          contractor: "XYZ Builders Ltd.",
          licenseCategory: "Class B",
          specialization: "Commercial Construction",
          bidAmount: 450000,
          projectDuration: 180,
          warranty: 36,
          experience: 12,
          successRate: 88,
          clientRating: 4.6,
          rejectionHistory: 2,
          safetyCertification: "ISO Certified",
          materialSourceCertainty: 90,
          status: "open"
        },
        {
          contractor: "Modern Homes Inc.",
          licenseCategory: "Class A",
          specialization: "Luxury Residential",
          bidAmount: 750000,
          projectDuration: 240,
          warranty: 48,
          experience: 20,
          successRate: 95,
          clientRating: 4.9,
          rejectionHistory: 0,
          safetyCertification: "Premium Certified",
          materialSourceCertainty: 98,
          status: "open"
        }
      ];
      
      for (const tenderData of sampleTenders) {
        const response = await axios.post(projectsApiBaseUrl, tenderData, {
          headers: { Authorization: `Bearer ${userData?.token || ""}` },
        });
        
        if (response.ok) {
          console.log('✅ Sample tender created:', response.data);
        } else {
          console.error('❌ Failed to create sample tender:', response.data);
        }
      }
      
      alert('Sample tenders created successfully! Check the Recent Projects section.');
      
      // Refresh the projects list
      const config = {
        headers: { Authorization: `Bearer ${userData?.token || ""}` },
      };
      const response = await axios.get(projectsApiBaseUrl, config);
      
      console.log('🔍 Raw API response after creating samples:', response.data);
      
      // Handle both array and object responses
      let tenderData = response.data;
      if (response.data.tenders) {
        tenderData = response.data.tenders;
      }
      
      const fetchedProjects = tenderData.map((project) => ({
        id: project._id || project.id || Math.random().toString(36).substr(2, 9),
        title: project.title || project.contractor || project.originalFilename || "Untitled Project",
        budget: Number(project.budget || project.bidAmount || 0),
        location: project.location || "N/A",
        startDate: project.startDate || project.lastUpdated ? new Date(project.lastUpdated).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
        completionDate: project.completionDate || new Date().toISOString().split("T")[0],
        status: project.status || "Planning",
        contractor: project.contractor || null,
        bids: project.bids || [],
        documents: project.documents || [],
        progress: Number(project.progress || 0),
      }));
      
      setProjects(fetchedProjects);
      
    } catch (err) {
      console.error('❌ Error creating sample tenders:', err);
      alert('Error creating sample tenders: ' + err.message);
    }
  };

  const userInitial = userData?.name?.charAt(0) || "H";

  return (
    <div className="homeowner-dashboard">
      <div className="dashboard-container">
        <aside className="sidebar blue-theme">
          <div className="brand">
            <div className="logo-white">
              <HomeIcon />
            </div>
            <h1>Ghar Nirman</h1>
            <h4>Homeowner Portal</h4>
          </div>
          <div className="user-profile">
            <div className="avatar">
              <div className="avatar-initial">{userInitial}</div>
            </div>
            <div className="user-info">
              <h4>{userData?.name || "Homeowner"}</h4>
              <p>Property Owner</p>
              <span className="status online">Online</span>
            </div>
          </div>
          <ul className="nav-links">
            <li onClick={() => setActiveTab("dashboard")} className={activeTab === "dashboard" ? "active" : ""}>
              <DashboardIcon />
              Dashboard
            </li>
            <li onClick={() => setActiveTab("tenders")} className={activeTab === "tenders" ? "active" : ""}>
              <TenderIcon />
              Tenders
            </li>
            <li onClick={() => setActiveTab("contractors")} className={activeTab === "contractors" ? "active" : ""}>
              <ContractorsIcon />
              Contractors
            </li>
            <li onClick={() => setActiveTab("payments")} className={activeTab === "payments" ? "active" : ""}>
              <PaymentsIcon />
              Payments
            </li>
            <li onClick={() => setActiveTab("documents")} className={activeTab === "documents" ? "active" : ""}>
              <DocumentsIcon />
              Documents
            </li>
            <li onClick={() => setActiveTab("settings")} className={activeTab === "settings" ? "active" : ""}>
              <SettingsIcon />
              Settings
            </li>
            <li onClick={logout}>
              <LogoutIcon />
              Logout
            </li>
          </ul>
        </aside>

        <main className="main-content">
          <div style={{ position: 'fixed', top: 20, right: 30, zIndex: 1000 }}>
            <div style={{ position: 'relative', display: 'inline-block' }}>
              <FaBell
                size={28}
                style={{ cursor: 'pointer', color: notifications.length > 0 ? '#4caf50' : '#888' }}
                onClick={() => setShowNotifications(v => !v)}
                title="Notifications"
              />
              {notifications.length > 0 && (
                <span style={{
                  position: 'absolute',
                  top: -6,
                  right: -6,
                  background: '#f44336',
                  color: 'white',
                  borderRadius: '50%',
                  padding: '2px 7px',
                  fontSize: 12,
                  fontWeight: 'bold',
                }}>{notifications.length}</span>
              )}
              {showNotifications && (
                <div style={{
                  position: 'absolute',
                  top: 36,
                  right: 0,
                  background: 'white',
                  border: '1px solid #ddd',
                  borderRadius: 8,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                  minWidth: 260,
                  maxWidth: 320,
                  maxHeight: 300,
                  overflowY: 'auto',
                  zIndex: 1001,
                }}>
                  <div style={{ padding: '10px 16px', borderBottom: '1px solid #eee', fontWeight: 'bold' }}>
                    Notifications
                    <button style={{ float: 'right', border: 'none', background: 'none', cursor: 'pointer', color: '#888' }} onClick={() => setNotifications([])} title="Clear all">×</button>
                  </div>
                  {notifications.length === 0 ? (
                    <div style={{ padding: 16, color: '#888' }}>No notifications</div>
                  ) : (
                    notifications.slice().reverse().map((n, idx) => (
                      <div key={idx} style={{ padding: '10px 16px', borderBottom: '1px solid #f5f5f5', fontSize: 15 }}>
                        {n.message}
                        {n.tender && (
                          <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>
                            Tender: {n.tender.title || n.tender.contractor || n.tender.originalFilename || 'Untitled'}
                          </div>
                        )}
                        {n.timestamp && (
                          <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>
                            {new Date(n.timestamp).toLocaleString()}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
          {activeTab === "dashboard" && (
            <>
              <header className="dashboard-header">
                <h1>Welcome back, {userData?.name?.split(" ")[0] || "Homeowner"}!</h1>
                <p>Here's what's happening with your projects</p>
                <div className="stats-container">
                  <div className="stat-card">
                    <h3>Active Projects</h3>
                    <p>{statusCounts["In Progress"] || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Pending Approvals</h3>
                    <p>{statusCounts["Pending Approval"] || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Completed Projects</h3>
                    <p>{statusCounts["Completed"] || 0}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Total Budget</h3>
                    <p>${projects.reduce((sum, p) => sum + p.budget, 0).toLocaleString()}</p>
                  </div>
                </div>
              </header>

              <div className="dashboard-insights">
                <div className="ai-panel glass-card">
                  <h3>Project Insights</h3>
                  <div className="ai-metrics">
                    <div className="metric-card">
                      <h4>Current Project Status</h4>
                      <div className="status-bars">
                        {Object.entries(statusCounts).map(([status, count]) => (
                          <div key={status} className="status-bar">
                            <span className="status-label">{status}</span>
                            <div className="bar-container">
                              <div className="bar-fill" style={{ width: `${(count / projects.length) * 100}%` }}></div>
                            </div>
                            <span className="status-count">{count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="metric-card">
                      <h4>Budget Utilization</h4>
                      <div className="budget-gauge">
                        <div className="gauge-fill" style={{ width: "65%" }}>
                          <span>65%</span>
                        </div>
                      </div>
                      <p>Average spending across all projects</p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="recent-projects">
                <div className="section-header">
                  <h2>Recent Projects</h2>
                  <button className="btn-text" onClick={() => setActiveTab("tenders")}>
                    View All
                  </button>
                </div>
                {loading ? (
                  <div className="loading-state glass-card">
                    <p>Loading projects...</p>
                  </div>
                ) : error ? (
                  <div className="error-state glass-card">
                    <p>{error}</p>
                    <button
                      className="btn-primary"
                      onClick={() => {
                        setLoading(true);
                        setError(null);
                        const fetchProjects = async () => {
                          try {
                            const config = {
                              headers: { Authorization: `Bearer ${userData?.token || ""}` },
                            };
                            const response = await axios.get(projectsApiBaseUrl, config);
                            
                            console.log('🔍 Raw API response (retry):', response.data);
                            
                            // Handle both array and object responses
                            let tenderData = response.data;
                            if (response.data.tenders) {
                              tenderData = response.data.tenders;
                            }
                            
                            const fetchedProjects = tenderData.map((project) => ({
                              id: project._id || project.id || Math.random().toString(36).substr(2, 9),
                              title: project.title || project.contractor || project.originalFilename || "Untitled Project",
                              budget: Number(project.budget || project.bidAmount || 0),
                              location: project.location || "N/A",
                              startDate: project.startDate || project.lastUpdated ? new Date(project.lastUpdated).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
                              completionDate: project.completionDate || new Date().toISOString().split("T")[0],
                              status: project.status || "Planning",
                              contractor: project.contractor || null,
                              bids: project.bids || [],
                              documents: project.documents || [],
                              progress: Number(project.progress || 0),
                            }));
                            
                            console.log('🔍 Processed projects (retry):', fetchedProjects);
                            setProjects(fetchedProjects);
                          } catch (err) {
                            console.error("Failed to fetch projects:", err);
                            setError("Failed to load projects. Please try again later.");
                          } finally {
                            setLoading(false);
                          }
                        };
                        fetchProjects();
                      }}
                    >
                      Retry
                    </button>
                  </div>
                ) : projects.length === 0 ? (
                  <div className="empty-state glass-card">
                    <p>No projects found</p>
                    <button className="btn-primary" onClick={() => setActiveTab("tenders")}>
                      Create a New Tender
                    </button>
                  </div>
                ) : (
                  <div className="projects-grid">
                    {projects.slice(0, 3).map((project) => (
                      <div
                        className="project-card glass-card"
                        key={project.id}
                        onClick={() => {
                          setSelectedProject(project);
                          setActiveTab("projects");
                        }}
                      >
                        <div className="project-header">
                          <h3>{project.title}</h3>
                          <span className={`status-badge ${project.status.toLowerCase().replace(" ", "-")}`}>
                            {project.status}
                          </span>
                        </div>
                        <p className="project-budget">Budget: ${project.budget.toLocaleString()}</p>
                        <p className="project-location">
                          <LocationIcon />
                          {project.location}
                        </p>
                        <p className="project-dates">
                          <CalendarIcon />
                          {project.startDate} - {project.completionDate}
                        </p>
                        {project.status === "In Progress" && (
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${project.progress}%` }}>
                              <span>{project.progress}%</span>
                            </div>
                          </div>
                        )}
                        <div className="project-actions">
                          <button className="btn-view">View Details</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="quick-actions">
                <h2>Quick Actions</h2>
                <div className="action-buttons">
                  <button className="action-btn glass-card" onClick={() => setActiveTab("tenders")}>
                    <div className="action-icon">
                      <TenderIcon />
                    </div>
                    <span>Create Tender</span>
                  </button>
                  <button className="action-btn glass-card" onClick={() => setActiveTab("contractors")}>
                    <div className="action-icon">
                      <ContractorsIcon />
                    </div>
                    <span>Find Contractors</span>
                  </button>
                  <button className="action-btn glass-card" onClick={createSampleTenders} style={{ backgroundColor: '#9c27b0' }}>
                    <div className="action-icon">
                      <TenderIcon />
                    </div>
                    <span>Create Sample Tenders</span>
                  </button>
                </div>
              </section>
            </>
          )}

          {activeTab === "tenders" && (
            <div className="tender-management">
              <TenderForm />
            </div>
          )}

          {activeTab === "contractors" && (
            <div className="contractors-management">
              <div className="contractors-header">
                <div>
                  <h1>Find Contractors</h1>
                  <p>Browse contractors who have bid on your tenders</p>
                </div>
                <div className="search-box glass-card">
                  <input
                    type="text"
                    placeholder="Search by name, specialty..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button>
                    <i className="fas fa-search"></i>
                  </button>
                </div>
              </div>

              <div className="contractors-filters glass-card">
                <div className="filter-group">
                  <label>Specialization:</label>
                  <select>
                    <option>All</option>
                    <option>Residential</option>
                    <option>Commercial</option>
                    <option>Renovation</option>
                    <option>Luxury</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Price Range:</label>
                  <select>
                    <option>Any</option>
                    <option>$ (Budget)</option>
                    <option>$$ (Standard)</option>
                    <option>$$$ (Premium)</option>
                    <option>$$$$ (Luxury)</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Location:</label>
                  <input type="text" placeholder="City or region" />
                </div>
              </div>

              {bidsLoading ? (
                <div className="loading-state glass-card">
                  <p>Loading contractors...</p>
                </div>
              ) : contractorBids.length === 0 ? (
                <div className="empty-state glass-card">
                  <p>No contractors have bid on your tenders yet</p>
                  <button className="btn-primary" onClick={() => setActiveTab("tenders")}>
                    Create a New Tender
                  </button>
                </div>
              ) : (
                <div className="contractors-grid">
                  {contractorBids.map((contractor) => (
                    <div key={contractor.contractorId} className="contractor-card glass-card">
                      <div className="contractor-header">
                        <div className="avatar-initial">{contractor.contractorId.slice(-4)}</div>
                        <div className="contractor-info">
                          <h3>Contractor {contractor.contractorId.slice(-4)}</h3>
                          <span className="price-range">Bids: {contractor.tenderBids.length}</span>
                        </div>
                      </div>
                      <div className="contractor-bids">
                        <h4>Bidded Tenders:</h4>
                        <ul>
                          {contractor.tenderBids.map((bid) => (
                            <li key={bid._id}>
                              {bid.tenderTitle} - ${bid.bidAmount}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedContractor && (
                <div className="contractor-detail glass-card">
                  <div className="detail-header">
                    <h2>{selectedContractor.name}</h2>
                    <button className="btn-close" onClick={() => setSelectedContractor(null)}>
                      ×
                    </button>
                  </div>
                  <div className="detail-content">
                    <div className="detail-section">
                      <h3>Company Information</h3>
                      <div className="info-grid">
                        <div className="info-item">
                          <span>Rating</span>
                          <span>
                            {"★".repeat(Math.floor(selectedContractor.rating))}
                            {"☆".repeat(5 - Math.floor(selectedContractor.rating))}
                            ({selectedContractor.rating})
                          </span>
                        </div>
                        <div className="info-item">
                          <span>Experience</span>
                          <span>{selectedContractor.experience}</span>
                        </div>
                        <div className="info-item">
                          <span>Projects Completed</span>
                          <span>{selectedContractor.completedProjects}</span>
                        </div>
                        <div className="info-item">
                          <span>Specialization</span>
                          <span>{selectedContractor.specialization.join(", ")}</span>
                        </div>
                        <div className="info-item">
                          <span>Location</span>
                          <span>{selectedContractor.location}</span>
                        </div>
                        <div className="info-item">
                          <span>Price Range</span>
                          <span>{selectedContractor.priceRange}</span>
                        </div>
                        <div className="info-item">
                          <span>Contact</span>
                          <span>{selectedContractor.contact}</span>
                        </div>
                      </div>
                    </div>
                    <div className="detail-section">
                      <h3>Submitted Bids</h3>
                      <div className="bids-list">
                        {selectedContractor.bids.length > 0 ? (
                          selectedContractor.bids.map((bid) => (
                            <div key={bid.tenderId} className="bid-item glass-card">
                              <div className="bid-info">
                                <h4>{bid.tenderTitle}</h4>
                                <p>${bid.amount.toLocaleString()} • {bid.timeline}</p>
                              </div>
                              <div className="bid-actions">
                                <button
                                  className="btn-accept"
                                  onClick={() => acceptBid(bid.tenderId, bid.tenderId)}
                                >
                                  Accept Bid
                                </button>
                                <button
                                  className="btn-view"
                                  onClick={() => {
                                    const project = projects.find((p) => p.id === bid.tenderId);
                                    if (project) {
                                      setSelectedProject(project);
                                      setActiveTab("projects");
                                    }
                                  }}
                                >
                                  View Tender
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p>No bids submitted by this contractor</p>
                        )}
                      </div>
                    </div>
                    <div className="detail-section">
                      <h3>Portfolio Projects</h3>
                      <div className="portfolio-grid">
                        <div className="portfolio-item">
                          <div className="portfolio-image"></div>
                          <h4>Modern Residence</h4>
                          <p>Completed 2024</p>
                        </div>
                        <div className="portfolio-item">
                          <div className="portfolio-image"></div>
                          <h4>Office Complex</h4>
                          <p>Completed 2023</p>
                        </div>
                        <div className="portfolio-item">
                          <div className="portfolio-image"></div>
                          <h4>Kitchen Renovation</h4>
                          <p>Completed 2023</p>
                        </div>
                      </div>
                    </div>
                    <div className="detail-section">
                      <h3>Client Reviews</h3>
                      <div className="reviews-list">
                        <div className="review-item">
                          <div className="review-header">
                            <span className="reviewer">John D.</span>
                            <span className="review-rating">★★★★★</span>
                          </div>
                          <p className="review-text">
                            "Excellent work and attention to detail. Completed our house construction on time and within budget."
                          </p>
                          <p className="review-date">March 2024</p>
                        </div>
                        <div className="review-item">
                          <div className="review-header">
                            <span className="reviewer">Sarah M.</span>
                            <span className="review-rating">★★★★☆</span>
                          </div>
                          <p className="review-text">
                            "Great communication throughout the project. Would hire again for future work."
                          </p>
                          <p className="review-date">January 2024</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="detail-actions">
                    <button className="btn-primary">Request Quote</button>
                    <button className="btn-secondary">Send Message</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "projects" && (
            <div className="projects-management">
              <div className="projects-header">
                <div>
                  <h1>My Projects</h1>
                  <p>Manage all your construction projects in one place</p>
                </div>
                <div className="projects-actions">
                  <button className="btn-primary" onClick={() => setShowNewProjectForm(true)}>
                    + New Project
                  </button>
                  <div className="search-box glass-card">
                    <input
                      type="text"
                      placeholder="Search projects..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button>
                      <i className="fas fa-search"></i>
                    </button>
                  </div>
                </div>
              </div>
              <div className="projects-filters glass-card">
                <div className="filter-group">
                  <label>Status:</label>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="Planning">Planning</option>
                    <option value="Pending Approval">Pending Approval</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Time Range:</label>
                  <select value={timeRangeFilter} onChange={(e) => setTimeRangeFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
              {loading ? (
                <div className="loading-state glass-card">
                  <p>Loading projects...</p>
                </div>
              ) : error ? (
                <div className="error-state glass-card">
                  <p>{error}</p>
                  <button
                    className="btn-primary"
                    onClick={() => {
                      setLoading(true);
                      setError(null);
                      const fetchProjects = async () => {
                        try {
                          const config = {
                            headers: { Authorization: `Bearer ${userData?.token || ""}` },
                          };
                          const response = await axios.get(projectsApiBaseUrl, config);
                          
                          console.log('🔍 Raw API response (projects retry):', response.data);
                          
                          // Handle both array and object responses
                          let tenderData = response.data;
                          if (response.data.tenders) {
                            tenderData = response.data.tenders;
                          }
                          
                          const fetchedProjects = tenderData.map((project) => ({
                            id: project._id || project.id || Math.random().toString(36).substr(2, 9),
                            title: project.title || project.contractor || project.originalFilename || "Untitled Project",
                            budget: Number(project.budget || project.bidAmount || 0),
                            location: project.location || "N/A",
                            startDate: project.startDate || project.lastUpdated ? new Date(project.lastUpdated).toISOString().split("T")[0] : new Date().toISOString().split("T")[0],
                            completionDate: project.completionDate || new Date().toISOString().split("T")[0],
                            status: project.status || "Planning",
                            contractor: project.contractor || null,
                            bids: project.bids || [],
                            documents: project.documents || [],
                            progress: Number(project.progress || 0),
                          }));
                          
                          console.log('🔍 Processed projects (projects retry):', fetchedProjects);
                          setProjects(fetchedProjects);
                        } catch (err) {
                          console.error("Failed to fetch projects:", err);
                          setError("Failed to load projects. Please try again later.");
                        } finally {
                          setLoading(false);
                        }
                      };
                      fetchProjects();
                    }}
                  >
                    Retry
                  </button>
                </div>
              ) : filteredProjects.length === 0 ? (
                <div className="empty-state glass-card">
                  <p>No projects match your filters</p>
                  <button className="btn-primary" onClick={() => setShowNewProjectForm(true)}>
                    Create a New Project
                  </button>
                </div>
              ) : (
                <div className="projects-grid">
                  {filteredProjects.map((project) => (
                    <div
                      className="project-card glass-card"
                      key={project.id}
                      onClick={() => {
                        setSelectedProject(project);
                      }}
                    >
                      <div className="project-header">
                        <h3>{project.title}</h3>
                        <span className={`status-badge ${project.status.toLowerCase().replace(" ", "-")}`}>
                          {project.status}
                        </span>
                      </div>
                      <p className="project-budget">Budget: ${project.budget.toLocaleString()}</p>
                      <p className="project-location">
                        <LocationIcon />
                        {project.location}
                      </p>
                      <p className="project-dates">
                        <CalendarIcon />
                        {project.startDate} - {project.completionDate}
                      </p>
                      {project.status === "In Progress" && (
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${project.progress}%` }}>
                            <span>{project.progress}%</span>
                          </div>
                        </div>
                      )}
                      <div className="project-actions">
                        <button className="btn-view">View Details</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {selectedProject && (
                <div className="project-detail glass-card">
                  <div className="detail-header">
                    <h2>{selectedProject.title}</h2>
                    <button className="btn-close" onClick={() => setSelectedProject(null)}>
                      ×
                    </button>
                  </div>
                  <div className="detail-content">
                    <div className="detail-section">
                      <h3>Project Information</h3>
                      <div className="info-grid">
                        <div className="info-item">
                          <span>Status</span>
                          <span>{selectedProject.status}</span>
                        </div>
                        <div className="info-item">
                          <span>Budget</span>
                          <span>${selectedProject.budget.toLocaleString()}</span>
                        </div>
                        <div className="info-item">
                          <span>Location</span>
                          <span>{selectedProject.location}</span>
                        </div>
                        <div className="info-item">
                          <span>Start Date</span>
                          <span>{selectedProject.startDate}</span>
                        </div>
                        <div className="info-item">
                          <span>Completion Date</span>
                          <span>{selectedProject.completionDate}</span>
                        </div>
                        <div className="info-item">
                          <span>Contractor</span>
                          <span>{selectedProject.contractor || "Not assigned"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="detail-section">
                      <h3>Bids</h3>
                      <div className="bids-list">
                        {selectedProject.bids.length > 0 ? (
                          selectedProject.bids.map((bid) => (
                            <div key={bid.id} className="bid-item glass-card">
                              <div className="bid-info">
                                <h4>{bid.contractor}</h4>
                                <p>${bid.amount.toLocaleString()} • {bid.timeline}</p>
                              </div>
                              <div className="bid-actions">
                                <button
                                  className="btn-accept"
                                  onClick={() => acceptBid(selectedProject.id, bid.id)}
                                >
                                  Accept Bid
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p>No bids received yet</p>
                        )}
                      </div>
                    </div>
                    <div className="detail-section">
                      <h3>Documents</h3>
                      <div className="documents-list">
                        {selectedProject.documents.length > 0 ? (
                          selectedProject.documents.map((doc, index) => (
                            <div key={index} className="document-item">
                              <span>{doc}</span>
                              <button
                                className="btn-remove"
                                onClick={() => removeProjectDocument(selectedProject.id, index)}
                              >
                                Remove
                              </button>
                            </div>
                          ))
                        ) : (
                          <p>No documents uploaded</p>
                        )}
                        <div className="document-upload">
                          <input
                            type="file"
                            multiple
                            onChange={(e) => uploadProjectDocument(selectedProject.id, e.target.files)}
                          />
                        </div>
                      </div>
                    </div>
                    <div className="detail-section">
                      <h3>Progress Updates</h3>
                      <div className="progress-update">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={selectedProject.progress}
                          onChange={(e) => updateProjectProgress(selectedProject.id, Number(e.target.value))}
                        />
                        <span>{selectedProject.progress}% Complete</span>
                      </div>
                    </div>
                  </div>
                  <div className="detail-actions">
                    <button
                      className="btn-primary"
                      onClick={() => updateProjectStatus(selectedProject.id, "In Progress")}
                    >
                      Mark as In Progress
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => updateProjectStatus(selectedProject.id, "Completed")}
                    >
                      Mark as Completed
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "payments" && (
            <div className="payments-management">
              <div className="payments-header">
                <h1>Payments</h1>
                <p>Manage all your project payments</p>
                <button 
                  className="btn-primary" 
                  onClick={() => {
                    setSelectedPayment({
                      id: Math.random().toString(36).substr(2, 9),
                      projectId: selectedProject?.id || null,
                      amount: selectedProject?.budget || 0,
                      date: new Date().toISOString().split('T')[0],
                      status: "Pending",
                      method: "Card",
                      invoice: `INV-${new Date().getFullYear()}${(new Date().getMonth() + 1).toString().padStart(2, '0')}${new Date().getDate().toString().padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`
                    });
                    setShowPaymentModal(true);
                  }}
                >
                  + New Payment
                </button>
              </div>
              
              <div className="payments-list">
                {payments.map((payment) => (
                  <div key={payment.id} className="payment-card glass-card">
                    <div className="payment-info">
                      <h3>Invoice #{payment.invoice}</h3>
                      <p>Project ID: {payment.projectId}</p>
                      <p>Amount: ${payment.amount.toLocaleString()}</p>
                      <p>Date: {payment.date}</p>
                      <p>Status: 
                        <span className={`status-badge ${payment.status.toLowerCase()}`}>
                          {payment.status}
                        </span>
                      </p>
                      <p>Method: {payment.method}</p>
                    </div>
                    <div className="payment-actions">
                      <button className="btn-view">View Invoice</button>
                      {payment.status === "Pending" && (
                        <button 
                          className="btn-primary" 
                          onClick={() => handlePaymentInitiation(payment)}
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "documents" && (
            <div className="documents-management">
              <h1>Documents</h1>
              <div className="documents-list">
                {projects
                  .filter((project) => project.documents.length > 0)
                  .map((project) => (
                    <div key={project.id} className="project-documents glass-card">
                      <h3>{project.title}</h3>
                      {project.documents.map((doc, index) => (
                        <div key={index} className="document-item">
                          <span>{doc}</span>
                          <button
                            className="btn-remove"
                            onClick={() => removeProjectDocument(project.id, index)}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}
                {projects.every((project) => project.documents.length === 0) && (
                  <div className="empty-state glass-card">
                    <p>No documents found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="settings-management">
              <h1>Settings</h1>
              <div className="settings-form glass-card">
                <h3>Account Settings</h3>
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" value={userData?.name || ""} disabled />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={userData?.email || ""} disabled />
                </div>
                <div className="form-group">
                  <label>Password</label>
                  <input type="password" placeholder="••••••••" disabled />
                  <button className="btn-primary">Change Password</button>
                </div>
                <div className="form-group">
                  <label>Notifications</label>
                  <div className="checkbox-group">
                    <label>
                      <input type="checkbox" defaultChecked />
                      Email Notifications
                    </label>
                    <label>
                      <input type="checkbox" defaultChecked />
                      SMS Notifications
                    </label>
                  </div>
                </div>
                <div className="form-actions">
                  <button className="btn-primary">Save Changes</button>
                </div>
              </div>
            </div>
          )}

          {showNewProjectForm && (
            <div className="modal-overlay">
              <div className="modal-content glass-card">
                <div className="modal-header">
                  <h2>Create New Project</h2>
                  <button className="btn-close" onClick={() => setShowNewProjectForm(false)}>
                    ×
                  </button>
                </div>
                <div className="modal-body">
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      value={newProject.title}
                      onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Budget ($)</label>
                    <input
                      type="number"
                      value={newProject.budget}
                      onChange={(e) => setNewProject({ ...newProject, budget: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <input
                      type="text"
                      value={newProject.location}
                      onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={newProject.startDate}
                      onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Completion Date</label>
                    <input
                      type="date"
                      value={newProject.completionDate}
                      onChange={(e) => setNewProject({ ...newProject, completionDate: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      value={newProject.description}
                      onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    ></textarea>
                  </div>
                </div>
                <div className="modal-actions">
                  <button className="btn-primary" onClick={handleCreateProject}>
                    Create Project
                  </button>
                  <button className="btn-secondary" onClick={() => setShowNewProjectForm(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          )}

          {showPaymentModal && stripePromise && (
            <div className="modal-overlay">
              <div className="modal-content glass-card">
                <Elements stripe={stripePromise}>
                  <StripePaymentForm
                    amount={selectedPayment?.amount || 0}
                    projectId={selectedPayment?.projectId || null}
                    onSuccess={handlePaymentSuccess}
                    onClose={() => setShowPaymentModal(false)}
                  />
                </Elements>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default HomeownerDashboard;