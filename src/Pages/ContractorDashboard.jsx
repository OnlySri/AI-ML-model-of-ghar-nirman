import React, { useState, useEffect, useRef } from "react";
import { useAuth } from "./AuthContext";
import "./ContractorDashboard.css";
import { io } from "socket.io-client";
import { FaBell } from "react-icons/fa";

// Move API URLs outside component
const apiBaseUrl = "http://localhost:5000/api";
const tendersApiUrl = `${apiBaseUrl}/tenders`;
const bidsApiUrl = `${apiBaseUrl}/bids`;
const contractorsApiUrl = `${apiBaseUrl}/contractors`;


const ContractorDashboard = () => {
  const [notification, setNotification] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const { userData, logout, setUserData } = useAuth();
  const wsRef = useRef(null);
  const socket = useRef(null);

  // Fallback data
  const fallbackUserData = {
    _id: "test-user-id",
    uid: "test-contractor-uid",
    contractor: "Test Contractor",
    email: "test@example.com"
  };

  // All useState declarations first!
  const [contractorProfile, setContractorProfile] = useState({
    contractor: "",
    licenseCategory: "",
    specialization: "",
    experience: 0,
    successRate: 0,
    clientRating: 0,
    rejectionHistory: 0,
    safetyCertification: "",
    documents: [],
  });
  const [estimatorParams, setEstimatorParams] = useState({
    area: 1500,
    type: "residential",
    quality: "standard",
    location: "urban",
  });
  const [estimatedCost, setEstimatedCost] = useState(null);
  const [bidWizardStep, setBidWizardStep] = useState(1);
  const [myBids, setMyBids] = useState([]);
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [timeRangeFilter, setTimeRangeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pagination, setPagination] = useState({ total: 0, pages: 1, currentPage: 1 });
  const [tenderFilters, setTenderFilters] = useState({
    status: "all",
    contractor: "",
  });
  const [showFullText, setShowFullText] = useState(false);

  // Now you can safely use contractorProfile
  const currentUserData = (contractorProfile && contractorProfile._id)
    ? contractorProfile
    : (userData && userData.uid ? userData : fallbackUserData);

  console.log("userData:", userData);
  console.log("contractorProfile:", contractorProfile);
  console.log("currentUserData:", currentUserData);

  // Load notifications from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('contractorNotifications');
    if (saved) {
      setNotifications(JSON.parse(saved));
    }
  }, []);

  // Save notifications to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('contractorNotifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    // Connect to your backend's Socket.IO server
    socket.current = io("http://localhost:5000");

    // Register contractor after connection
    socket.current.on("connect", () => {
      // Use the real MongoDB _id if available
      const contractorId = currentUserData?._id;
      console.log("Registering contractor for notifications:", contractorId);
      if (contractorId) {
        socket.current.emit("registerContractor", contractorId);
      }
    });

    // Listen for notifications
    socket.current.on("newTender", (data) => {
      setNotifications(prev => [
        ...prev,
        { ...data, timestamp: new Date().toISOString() }
      ]);
      setNotification({
        message: data.message,
        type: "success"
      });
      setShowNotifications(true);
    });

    socket.current.on("disconnect", () => {
      console.log("Socket.IO disconnected");
    });

    return () => {
      socket.current.disconnect();
    };
  }, [currentUserData?._id]);

  // Fetch persistent notifications from backend on load
  useEffect(() => {
    if (currentUserData._id) {
      fetch(`http://localhost:5000/api/notifications/${currentUserData._id}`)
        .then(res => res.json())
        .then(data => {
          // Merge backend notifications with any in-memory ones (avoid duplicates)
          setNotifications(prev => {
            const ids = new Set(prev.map(n => n._id));
            const merged = [...data.filter(n => !ids.has(n._id)), ...prev];
            return merged;
          });
        });
    }
  }, [currentUserData._id]);

  // ...rest of your component code...
// SVG Icons
const DashboardIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
    <polyline points="9 22 9 12 15 12 15 22"></polyline>
  </svg>
);
const EstimatorIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 20V10m0 10l-3-3m3 3l3-3M3 17l3-3m-3 3l3 3M3 7l3 3m-3-3l3-3m12 10l-3-3m3 3l3-3m0 10a9 9 0 1 1 0-18 9 9 0 0 1 0 18z"></path>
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
const ProjectsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
    <circle cx="9" cy="7" r="4"></circle>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
  </svg>
);
const MaterialsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="3" y1="9" x2="21" y2="9"></line>
    <line x1="9" y1="21" x2="9" y2="9"></line>
  </svg>
);
const DocumentsIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);
const HistoryIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"></circle>
    <polyline points="12 6 12 12 16 14"></polyline>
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
const ConstructionIcon = () => (
  <svg className="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
    <line x1="12" y1="9" x2="12" y2="13"></line>
    <line x1="12" y1="17" x2="12.01" y2="17"></line>
  </svg>
);  
  
  // Debug logging
  console.log('🔍 ContractorDashboard Debug:', {
    userData,
    currentUserData,
    hasUserData: !!userData,
    hasCurrentUserData: !!currentUserData
  });
  const [activeTab, setActiveTab] = useState("dashboard");
  const [selectedTender, setSelectedTender] = useState(null);
  const [bidForm, setBidForm] = useState({
    bidAmount: "",
    projectDuration: "",
    warranty: "1",
    notes: "",
    attachments: [],
  });
  const [materialPrices, setMaterialPrices] = useState([
    { id: 1, name: "Concrete (per m³)", currentPrice: 125, trend: "up", lastUpdated: "2025-07-18" },
    { id: 2, name: "Steel Rebar (per ton)", currentPrice: 780, trend: "stable", lastUpdated: "2025-07-18" },
    { id: 3, name: "Lumber (per board ft)", currentPrice: 3.20, trend: "down", lastUpdated: "2025-07-18" },
    { id: 4, name: "Drywall (per sheet)", currentPrice: 12.50, trend: "stable", lastUpdated: "2025-07-18" },
  ]);
  const [activeBids, setActiveBids] = useState(0);
  const [wonProjects, setWonProjects] = useState(0);
  const [pendingApprovals, setPendingApprovals] = useState(0);
  const [showBidWizard, setShowBidWizard] = useState(false);

  useEffect(() => {
    // Test API connectivity first
    const testApiConnection = async () => {
      try {
        const response = await fetch(`${apiBaseUrl.replace('/api', '')}/health`);
        if (response.ok) {
          console.log('✅ Backend API is accessible');
        } else {
          console.warn('⚠️ Backend API health check failed');
        }
      } catch (err) {
        console.error('❌ Backend API is not accessible:', err.message);
      }
    };
    
    testApiConnection();
    fetchTenders(tenderFilters, pagination.currentPage);
    fetchMyBids();
    fetchContractorProfile();
  }, [tenderFilters, pagination.currentPage]);

  useEffect(() => {
    if (activeTab === "bids") {
      fetchMyBids();
    }
  }, [activeTab]);

  // Debug function to test API endpoints
  const debugApi = async () => {
    try {
      console.log('🔍 Testing API endpoints...');
      
      // Test base API
      const baseResponse = await fetch(`${apiBaseUrl.replace('/api', '')}/health`);
      console.log('Base API:', baseResponse.ok ? '✅' : '❌', baseResponse.status);
      
      // Test tender debug endpoint
      const debugResponse = await fetch(`${tendersApiUrl}/debug`);
      console.log('Tender Debug:', debugResponse.ok ? '✅' : '❌', debugResponse.status);
      if (debugResponse.ok) {
        const debugData = await debugResponse.json();
        console.log('Debug data:', debugData);
      }
      
      // Test tender list endpoint
      const listResponse = await fetch(`${tendersApiUrl}?page=1&limit=5`);
      console.log('Tender List:', listResponse.ok ? '✅' : '❌', listResponse.status);
      if (listResponse.ok) {
        const listData = await listResponse.json();
        console.log('List data:', listData);
      }
      
      // Test contractor test endpoint
      const contractorTestResponse = await fetch(`${contractorsApiUrl}/test`);
      console.log('Contractor Test:', contractorTestResponse.ok ? '✅' : '❌', contractorTestResponse.status);
      if (contractorTestResponse.ok) {
        const contractorTestData = await contractorTestResponse.json();
        console.log('Contractor test data:', contractorTestData);
      }
      
      // Test contractor creation
      console.log('🔍 Testing contractor creation...');
      const testContractorData = {
        contractor: "Debug Test Contractor",
        email: `debug-test-contractor-${Date.now()}@example.com`, // Generate unique email
        uid: `uid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique uid
        licenseCategory: "Test Category",
        specialization: "Test Specialization",
        experience: 1,
        successRate: 50,
        clientRating: 50,
        rejectionHistory: 0,
        safetyCertification: "Test Cert",
        documents: []
      };
      
      const formData = new FormData();
      Object.entries(testContractorData).forEach(([key, value]) => {
        if (typeof value === "object" && value !== null) {
          // For nested objects like documents
          Object.entries(value).forEach(([subKey, subValue]) => {
            formData.append(`${key}[${subKey}]`, subValue);
          });
        } else {
          formData.append(key, value);
        }
      });
      
      const contractorCreateResponse = await fetch(`${contractorsApiUrl}/signup`, {
        method: "POST",
        body: formData,
      });
      
      console.log('Contractor Create:', contractorCreateResponse.ok ? '✅' : '❌', contractorCreateResponse.status);
      if (contractorCreateResponse.ok) {
        const contractorCreateData = await contractorCreateResponse.json();
        console.log('Contractor create data:', contractorCreateData);
      } else {
        const errorData = await contractorCreateResponse.json().catch(() => ({}));
        console.error('Contractor create error:', errorData);
      }
      
    } catch (err) {
      console.error('❌ API Debug Error:', err);
    }
  };

    // Create test contractor for debugging
  const createTestContractor = async () => {
    try {
              const testContractor = {
          contractor: "Test Construction Co.",
          email: `test-contractor-${Date.now()}@example.com`, // Generate unique email
          uid: `uid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique uid
          licenseCategory: "General Contractor",
          specialization: "Residential",
          experience: 10,
          successRate: 85,
          clientRating: 92,
          rejectionHistory: 2,
          safetyCertification: "OSHA Certified",
          documents: []
        };

      const response = await fetch(contractorsApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testContractor),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Test contractor created:', result);
        alert('Test contractor created successfully! ID: ' + result.contractor._id);
        // Update userData with the new contractor ID for testing
        if (result.contractor._id) {
          // This is just for testing - in real app you'd get this from auth
          console.log('Test contractor ID:', result.contractor._id);
        }
      } else {
        const error = await response.json();
        console.error('❌ Failed to create test contractor:', error);
        alert('Failed to create test contractor: ' + error.error);
      }
    } catch (err) {
      console.error('❌ Error creating test contractor:', err);
      alert('Error creating test contractor: ' + err.message);
    }
  };

  // Test bid submission without files
  const testBidSubmission = async () => {
    try {
      console.log('🧪 Testing bid submission...');
      console.log('🧪 Current user data:', currentUserData);
      
      let contractorId = currentUserData._id;
      
      // Check if we have a valid contractor ID
      if (!contractorId || contractorId === "test-user-id") {
        // Create a test contractor first
        console.log('🧪 No valid contractor ID, creating test contractor...');
        const contractorResponse = await fetch(contractorsApiUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contractor: "Test Contractor",
            email: `test-bid-contractor-${Date.now()}@example.com`, // Generate unique email
            uid: `uid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, // Generate unique uid
            licenseCategory: "General Contractor",
            specialization: "Residential",
            experience: 5,
            successRate: 80,
            clientRating: 85,
            rejectionHistory: 1,
            safetyCertification: "Test Certified",
            documents: []
          }),
        });
        
        if (!contractorResponse.ok) {
          const errorData = await contractorResponse.json().catch(() => ({}));
          throw new Error(errorData.error || 'Failed to create test contractor');
        }
        
        const contractorData = await contractorResponse.json();
        console.log('🧪 Created test contractor:', contractorData);
        
        // Use the new contractor ID
        contractorId = contractorData.contractor._id;
        console.log('🧪 Using new contractor ID:', contractorId);
      }
      
      // First, get a tender to bid on
      const tenderResponse = await fetch(`${tendersApiUrl}?page=1&limit=1`);
      if (!tenderResponse.ok) {
        throw new Error('Failed to fetch tenders for testing');
      }
      
      const tenderData = await tenderResponse.json();
      const testTender = tenderData.tenders?.[0];
      
      if (!testTender) {
        alert('No tenders available for testing. Please create a test tender first.');
        return;
      }
      
      console.log('🧪 Using tender for test bid:', testTender);
      console.log('🧪 Using contractor ID:', contractorId);
      
      // Create test bid data
      const testBidData = {
        tenderId: testTender._id,
        contractor: contractorId,
        tenderTitle: testTender.contractor || testTender.originalFilename || "Test Tender",
        bidAmount: 100000,
        projectDuration: 60,
        warranty: 2,
        notes: "This is a test bid submission",
        experience: 5,
        successRate: 80,
        clientRating: 85,
        rejectionHistory: 1,
        safetyCertification: "Test Certified",
        licenseCategory: "General",
        specialization: "Residential"
      };
      
      console.log('🧪 Test bid data:', testBidData);
      
      // Create FormData
      const formData = new FormData();
      Object.keys(testBidData).forEach(key => {
        formData.append(key, testBidData[key]);
      });
      
      console.log('🧪 Submitting test bid...');
      
      const response = await fetch(bidsApiUrl, {
        method: "POST",
        body: formData,
      });
      
      console.log('🧪 Test bid response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }
      
      const result = await response.json();
      console.log('✅ Test bid submitted successfully:', result);
      alert('Test bid submitted successfully! Check console for details.');
      
      // Refresh bids list
      fetchMyBids();
      
    } catch (err) {
      console.error('❌ Test bid submission failed:', err);
      alert('Test bid submission failed: ' + err.message);
    }
  };

  // Create test tender for debugging
  const createTestTender = async () => {
    try {
      const testTender = {
        contractor: "Test Construction Co.",
        licenseCategory: "General Contractor",
        specialization: "Residential",
        bidAmount: 150000,
        projectDuration: 90,
        warranty: 2,
        experience: 10,
        successRate: 85,
        clientRating: 92,
        rejectionHistory: 2,
        safetyCertification: "OSHA Certified",
        materialSourceCertainty: 95,
        status: "open"
      };

      const response = await fetch(tendersApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(testTender),
      });

      if (response.ok) {
        const result = await response.json();
        console.log('✅ Test tender created:', result);
        alert('Test tender created successfully!');
        fetchTenders(tenderFilters, pagination.currentPage); // Refresh the list
      } else {
        const error = await response.json();
        console.error('❌ Failed to create test tender:', error);
        alert('Failed to create test tender: ' + error.error);
      }
    } catch (err) {
      console.error('❌ Error creating test tender:', err);
      alert('Error creating test tender: ' + err.message);
    }
  };

  // Create sample bids for testing bid history
  const createSampleBids = async () => {
    try {
      console.log('🔍 Creating sample bids...');
      
      // First, get some tenders to bid on
      const tenderResponse = await fetch(`${tendersApiUrl}?page=1&limit=3`);
      if (!tenderResponse.ok) {
        throw new Error('Failed to fetch tenders for sample bids');
      }
      
      const tenderData = await tenderResponse.json();
      const tenders = tenderData.tenders || [];
      
      if (tenders.length === 0) {
        alert('No tenders available. Please create some tenders first.');
        return;
      }
      
      // Create a contractor for the sample bids
      const contractorResponse = await fetch(contractorsApiUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contractor: "Sample Bid Contractor",
          email: `sample-contractor-${Date.now()}@example.com`,
          uid: `uid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          licenseCategory: "General Contractor",
          specialization: "Residential",
          experience: 8,
          successRate: 75,
          clientRating: 82,
          rejectionHistory: 3,
          safetyCertification: "Sample Certified",
          documents: []
        }),
      });
      
      if (!contractorResponse.ok) {
        throw new Error('Failed to create contractor for sample bids');
      }
      
      const contractorData = await contractorResponse.json();
      const contractorId = contractorData.contractor._id;
      
      console.log('🔍 Created contractor for sample bids:', contractorId);
      
      // Create sample bids with different statuses
      const sampleBids = [
        {
          tenderId: tenders[0]._id,
          contractor: contractorId,
          tenderTitle: tenders[0].contractor || "Sample Tender 1",
          bidAmount: 120000,
          projectDuration: 60,
          warranty: 2,
          notes: "Sample bid under review",
          experience: 8,
          successRate: 75,
          clientRating: 82,
          rejectionHistory: 3,
          safetyCertification: "Sample Certified",
          licenseCategory: "General",
          specialization: "Residential",
          status: "Under Review",
          submissionDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days ago
        },
        {
          tenderId: tenders[1]?._id || tenders[0]._id,
          contractor: contractorId,
          tenderTitle: tenders[1]?.contractor || "Sample Tender 2",
          bidAmount: 180000,
          projectDuration: 90,
          warranty: 3,
          notes: "Sample accepted bid",
          experience: 8,
          successRate: 75,
          clientRating: 82,
          rejectionHistory: 3,
          safetyCertification: "Sample Certified",
          licenseCategory: "General",
          specialization: "Residential",
          status: "Accepted",
          submissionDate: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString() // 14 days ago
        },
        {
          tenderId: tenders[2]?._id || tenders[0]._id,
          contractor: contractorId,
          tenderTitle: tenders[2]?.contractor || "Sample Tender 3",
          bidAmount: 95000,
          projectDuration: 45,
          warranty: 1,
          notes: "Sample rejected bid",
          experience: 8,
          successRate: 75,
          clientRating: 82,
          rejectionHistory: 3,
          safetyCertification: "Sample Certified",
          licenseCategory: "General",
          specialization: "Residential",
          status: "Rejected",
          submissionDate: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString() // 21 days ago
        }
      ];
      
      // Submit each sample bid
      for (const bidData of sampleBids) {
        const formData = new FormData();
        Object.keys(bidData).forEach(key => {
          formData.append(key, bidData[key]);
        });
        
        const bidResponse = await fetch(bidsApiUrl, {
          method: "POST",
          body: formData,
        });
        
        if (bidResponse.ok) {
          const result = await bidResponse.json();
          console.log('✅ Sample bid created:', result);
        } else {
          const error = await bidResponse.json().catch(() => ({}));
          console.error('❌ Failed to create sample bid:', error);
        }
      }
      
      alert('Sample bids created successfully! Check the bid history tab.');
      
      // Refresh the bids list
      fetchMyBids();
      
    } catch (err) {
      console.error('❌ Error creating sample bids:', err);
      alert('Error creating sample bids: ' + err.message);
    }
  };

  const fetchTenders = async (filters = {}, page = 1, limit = 10) => {
    try {
      setLoading(prev => ({ ...prev, tenders: true }));
      setError(null);
      
      const queryParams = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...filters,
      });
      
      const response = await fetch(`${tendersApiUrl}?${queryParams.toString()}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch tenders: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.tenders) {
        setTenders(data.tenders);
        setPagination({
          total: data.total || 0,
          pages: data.pages || 1,
          currentPage: page
        });
      } else {
        setTenders([]);
        setPagination({
          total: 0,
          pages: 1,
          currentPage: 1
        });
      }

    } catch (err) {
      console.error('Error fetching tenders:', err);
      setError(err.message || 'Failed to load projects. Please try again.');
      setTenders([]);
    } finally {
      setLoading(prev => ({ ...prev, tenders: false }));
    }
  };

  const fetchMyBids = async () => {
    try {
      setLoading(prev => ({ ...prev, bids: true }));
      
      console.log('🔍 Fetching bids for user:', currentUserData);
      
      // If we're using test data, try to get bids for any contractor
      let contractorId = currentUserData._id;
      
      if (!contractorId || contractorId === "test-user-id") {
        console.log('🔍 Using test user, fetching all bids...');
        const response = await fetch(`${bidsApiUrl}`);
        if (!response.ok) throw new Error("Failed to fetch bids");
        const data = await response.json();
        
        // Handle both array and object responses
        const bids = Array.isArray(data) ? data : (data.bids || []);
        console.log('🔍 All bids fetched:', bids);
        setMyBids(bids);
        setActiveBids(bids.filter(b => b.status === "Under Review").length);
        setWonProjects(bids.filter(b => b.status === "Accepted").length);
        setPendingApprovals(bids.filter(b => b.status === "Under Review").length);
        return;
      }
      
      // Fetch bids for specific contractor
      const response = await fetch(`${bidsApiUrl}?contractor=${contractorId}`);
      if (!response.ok) throw new Error("Failed to fetch bids");
      const data = await response.json();
      
      // Handle both array and object responses
      const bids = Array.isArray(data) ? data : (data.bids || []);
      console.log('🔍 Bids for contractor:', bids);
      setMyBids(bids);
      setActiveBids(bids.filter(b => b.status === "Under Review").length);
      setWonProjects(bids.filter(b => b.status === "Accepted").length);
      setPendingApprovals(bids.filter(b => b.status === "Under Review").length);
    } catch (err) {
      console.error('Error fetching bids:', err);
      setError(err.message);
      setMyBids([]);
    } finally {
      setLoading(prev => ({ ...prev, bids: false }));
    }
  };

  // Add this function to safely fetch contractor profile only if UID is defined
  const fetchContractorProfile = async () => {
    try {
      setLoading(prev => ({ ...prev, profile: true }));
      if (!currentUserData.uid) {
        setError('No UID found for current user.');
        return;
      }
      const response = await fetch(`${contractorsApiUrl}/by-uid/${currentUserData.uid}`);
      if (!response.ok) throw new Error("Failed to fetch profile");
      const data = await response.json();
      // Transform document paths for easy access
      const transformedData = {
        ...data,
        documents: {
          licenseFile: data.documents?.licenseFile || null,
          businessRegistration: data.documents?.registrationCertificate || null,
          insuranceDocument: data.documents?.insuranceDocument || null
        }
      };
      setContractorProfile(transformedData);
      if (setUserData) {
        setUserData(prev => ({
          ...prev,
          _id: data._id
        }));
      }
    } catch (err) {
      console.error('Error fetching contractor profile:', err);
      setError(err.message);
    } finally {
      setLoading(prev => ({ ...prev, profile: false }));
    }
  };

  const submitBid = async (bidData) => {
    try {
      // Only check isProfileComplete, not _id or 'test-user-id'
      if (!isProfileComplete()) {
        throw new Error("Please complete all profile fields");
      }
      if (!selectedTender?._id) {
        throw new Error("No tender selected");
      }
      // Log contractor IDs before submitting
      console.log("Submitting bid with contractor ID (currentUserData._id):", currentUserData._id);
      console.log("Submitting bid with contractor ID (contractorProfile._id):", contractorProfile._id);
      // Fetch and log the backend contractor profile response
      try {
        const resp = await fetch(`${contractorsApiUrl}/by-uid/${currentUserData.uid}`);
        const json = await resp.json();
        console.log("Backend /by-uid response:", json);
      } catch (fetchErr) {
        console.error("Error fetching /by-uid/:uid for debug:", fetchErr);
      }
      const formData = new FormData();
      formData.append('tenderId', selectedTender._id);
      formData.append('contractor', currentUserData._id || contractorProfile._id);
      formData.append('tenderTitle', selectedTender.contractor || "Unnamed Tender");
      formData.append('bidAmount', bidData.bidAmount);
      formData.append('projectDuration', bidData.projectDuration);
      formData.append('warranty', bidData.warranty);
      formData.append('notes', bidData.notes || '');
      formData.append('experience', contractorProfile.experience || 0);
      formData.append('successRate', contractorProfile.successRate || 0);
      formData.append('clientRating', contractorProfile.clientRating || 0);
      formData.append('rejectionHistory', contractorProfile.rejectionHistory || 0);
      formData.append('safetyCertification', contractorProfile.safetyCertification || '');
      formData.append('licenseCategory', contractorProfile.licenseCategory || '');
      formData.append('specialization', contractorProfile.specialization || '');
      if (attachedFiles && attachedFiles.length > 0) {
        attachedFiles.forEach(file => {
          formData.append('documents', file);
        });
      }
      const response = await fetch(bidsApiUrl, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Bid submission failed');
      }
      return await response.json();
    } catch (error) {
      console.error('Error in submitBid:', error);
      throw error;
    }
  };

  const updateProfile = async () => {
    try {
      const response = await fetch(`${contractorsApiUrl}/${currentUserData._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(contractorProfile),
      });
      if (!response.ok) throw new Error("Profile update failed");
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  };

  const handleBidSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Validate form data
      if (!bidForm.bidAmount || isNaN(bidForm.bidAmount)) {
        throw new Error("Please enter a valid bid amount");
      }
      if (!bidForm.projectDuration || isNaN(bidForm.projectDuration)) {
        throw new Error("Please enter a valid project duration");
      }
      const newBid = await submitBid({
        bidAmount: bidForm.bidAmount,
        projectDuration: bidForm.projectDuration,
        warranty: bidForm.warranty,
        notes: bidForm.notes
      });
      setMyBids(prev => [...prev, newBid]);
      setShowBidWizard(false);
      setNotification({
        message: "Bid submitted successfully!",
        type: "success"
      });
    } catch (error) {
      let userMessage = error.message;
      if (error.message.includes('422')) {
        userMessage = "Invalid bid data. Please check all fields.";
      } else if (error.message.includes('contractor profile')) {
        userMessage = "Please complete your contractor profile first.";
      }
      setError(userMessage);
      setNotification({
        message: userMessage,
        type: "error"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    const success = await updateProfile();
    if (success) {
      alert("Profile updated successfully!");
    }
  };

  const openBidWizard = (tender) => {
    // Only check isProfileComplete, not _id or 'test-user-id'
    if (!isProfileComplete()) {
      setNotification({
        message: "Please complete all profile fields",
        type: "error"
      });
      setActiveTab("profile");
      return;
    }
    setSelectedTender(tender);
    setBidForm({
      bidAmount: tender.bidAmount?.toString() || "",
      projectDuration: tender.projectDuration?.toString() || "30",
      warranty: tender.warranty?.toString() || "1",
      notes: "",
    });
    setShowBidWizard(true);
  };

  const calculateRiskScore = () => {
    if (!selectedTender) return 0;
    return Math.max(10, 100 - (selectedTender.successRate || contractorProfile.successRate));
  };

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    setAttachedFiles(files);
  };

  const calculateEstimate = () => {
    const baseCost = estimatorParams.area * 150;
    let multiplier = 1.0;
    if (estimatorParams.type === "commercial") multiplier *= 1.3;
    if (estimatorParams.type === "luxury") multiplier *= 1.8;
    if (estimatorParams.quality === "premium") multiplier *= 1.5;
    if (estimatorParams.quality === "economy") multiplier *= 0.8;
    if (estimatorParams.location === "rural") multiplier *= 0.9;
    const cost = baseCost * multiplier;
    setEstimatedCost(Math.round(cost));
  };

  const handleProfileFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const newDocs = files.map(f => f.name);
    setContractorProfile({
      ...contractorProfile,
      documents: [...contractorProfile.documents, ...newDocs],
    });
  };

  const removeProfileDocument = (index) => {
    const newDocs = [...contractorProfile.documents];
    newDocs.splice(index, 1);
    setContractorProfile({
      ...contractorProfile,
      documents: newDocs,
    });
  };

  // Enhanced bid management functions
  const refreshBids = async () => {
    try {
      console.log('🔄 Refreshing bids...');
      setLoading(prev => ({ ...prev, bids: true }));
      await fetchMyBids();
      showNotification('Bids refreshed successfully!', 'success');
    } catch (error) {
      console.error('❌ Error refreshing bids:', error);
      showNotification('Failed to refresh bids', 'error');
    } finally {
      setLoading(prev => ({ ...prev, bids: false }));
    }
  };

  const viewBidDetails = (bid) => {
    console.log('🔍 Viewing bid details:', bid);
    
    const bidDetails = `
📋 Bid Details Report
====================

🏗️ Project: ${bid.tenderTitle || 'N/A'}
💰 Bid Amount: $${bid.bidAmount?.toLocaleString() || '0'}
📅 Submission Date: ${new Date(bid.submissionDate).toLocaleDateString()}
⏱️ Project Duration: ${bid.projectDuration || 'N/A'} days
🛡️ Warranty: ${bid.warranty || 'N/A'} months
📊 Status: ${bid.status || 'N/A'}

👷 Contractor Information:
• Experience: ${bid.experience || 'N/A'} years
• Success Rate: ${bid.successRate || 'N/A'}%
• Client Rating: ${bid.clientRating || 'N/A'}/100
• Rejection History: ${bid.rejectionHistory || 'N/A'}
• Safety Certification: ${bid.safetyCertification || 'N/A'}
• License Category: ${bid.licenseCategory || 'N/A'}
• Specialization: ${bid.specialization || 'N/A'}

📝 Notes: ${bid.notes || 'No additional notes'}

📎 Attached Documents: ${bid.documents?.length || 0} files
    `;
    
    // Create a modal or alert with detailed information
    alert(bidDetails);
  };

  const downloadBidReport = async (bidId) => {
    try {
      console.log('📥 Downloading bid report for:', bidId);
      
      // Find the bid data
      const bid = myBids.find(b => b._id === bidId);
      if (!bid) {
        throw new Error('Bid not found');
      }
      
      // Create report content
      const reportContent = `
BID REPORT
==========

Project: ${bid.tenderTitle || 'N/A'}
Bid Amount: $${bid.bidAmount?.toLocaleString() || '0'}
Submission Date: ${new Date(bid.submissionDate).toLocaleDateString()}
Status: ${bid.status || 'N/A'}

Contractor Details:
- Experience: ${bid.experience || 'N/A'} years
- Success Rate: ${bid.successRate || 'N/A'}%
- Client Rating: ${bid.clientRating || 'N/A'}/100
- Safety Certification: ${bid.safetyCertification || 'N/A'}

Project Specifications:
- Duration: ${bid.projectDuration || 'N/A'} days
- Warranty: ${bid.warranty || 'N/A'} months
- License Category: ${bid.licenseCategory || 'N/A'}
- Specialization: ${bid.specialization || 'N/A'}

Notes: ${bid.notes || 'No additional notes'}

Generated on: ${new Date().toLocaleString()}
      `;
      
      // Create and download file
      const blob = new Blob([reportContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bid-report-${bidId}-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      showNotification('Bid report downloaded successfully!', 'success');
    } catch (error) {
      console.error('❌ Error downloading bid report:', error);
      showNotification('Failed to download bid report', 'error');
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const generateBidAnalytics = () => {
    if (myBids.length === 0) {
      showNotification('No bids available for analytics', 'error');
      return;
    }
    
    const analytics = {
      totalBids: myBids.length,
      acceptedBids: myBids.filter(b => b.status === 'Accepted').length,
      rejectedBids: myBids.filter(b => b.status === 'Rejected').length,
      underReviewBids: myBids.filter(b => b.status === 'Under Review').length,
      totalValue: myBids.reduce((sum, b) => sum + (b.bidAmount || 0), 0),
      averageBidAmount: myBids.reduce((sum, b) => sum + (b.bidAmount || 0), 0) / myBids.length,
      successRate: (myBids.filter(b => b.status === 'Accepted').length / myBids.length) * 100,
      recentBids: myBids.filter(b => {
        const bidDate = new Date(b.submissionDate);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return bidDate >= thirtyDaysAgo;
      }).length
    };
    
    const analyticsReport = `
📊 BID ANALYTICS REPORT
======================

📈 Overall Statistics:
• Total Bids: ${analytics.totalBids}
• Accepted Bids: ${analytics.acceptedBids}
• Rejected Bids: ${analytics.rejectedBids}
• Under Review: ${analytics.underReviewBids}

💰 Financial Summary:
• Total Bid Value: $${analytics.totalValue.toLocaleString()}
• Average Bid Amount: $${analytics.averageBidAmount.toLocaleString()}

📊 Performance Metrics:
• Success Rate: ${analytics.successRate.toFixed(1)}%
• Recent Activity (30 days): ${analytics.recentBids} bids

🎯 Recommendations:
${analytics.successRate > 50 ? '✅ Excellent performance! Keep up the good work.' : '⚠️ Consider reviewing bid strategies to improve success rate.'}
${analytics.recentBids < 3 ? '📝 Consider submitting more bids to increase opportunities.' : '✅ Good bid activity level.'}

Generated on: ${new Date().toLocaleString()}
    `;
    
    alert(analyticsReport);
  };

  const statusCounts = myBids.reduce((acc, bid) => {
    acc[bid.status] = (acc[bid.status] || 0) + 1;
    return acc;
  }, {});
  const totalBids = myBids.length;
  const acceptedBids = statusCounts["Accepted"] || 0;
  const totalValue = myBids.reduce((sum, bid) => sum + bid.bidAmount, 0);

  const filteredBids = myBids.filter(bid => {
    if (statusFilter !== "all" && bid.status !== statusFilter) return false;
    const now = new Date();
    const submissionDate = new Date(bid.submissionDate);
    if (timeRangeFilter === "30days") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return submissionDate >= thirtyDaysAgo;
    }
    if (timeRangeFilter === "90days") {
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      return submissionDate >= ninetyDaysAgo;
    }
    if (searchQuery && !bid.tenderTitle.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const performanceData = {
    winRate: contractorProfile.successRate,
    avgEvaluation: contractorProfile.clientRating,
    costDeviation: 4.7,
    clusterComparison: {
      current: contractorProfile.clientRating,
      average: 75,
      top: 92,
    },
  };

  // Show loading state if AuthContext is still loading
  if (!currentUserData) {
    return (
      <div className="contractor-dashboard">
        <div className="dashboard-container">
          <div className="loading-state">
            <h2>Loading Dashboard...</h2>
            <p>Please wait while we load your contractor dashboard.</p>
            <button onClick={() => window.location.reload()}>Retry</button>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if there's a critical error
  if (error && error.includes('Failed to fetch')) {
    return (
      <div className="contractor-dashboard">
        <div className="dashboard-container">
          <div className="error-state">
            <h2>Connection Error</h2>
            <p>Unable to connect to the server. Please check if your backend is running.</p>
            <div className="error-actions">
              <button onClick={() => window.location.reload()}>Retry</button>
              <button onClick={debugApi}>Debug API</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const createContractorForBid = async () => {
    try {
      const contractorData = {
        fullName: "Auto-Generated Contractor",
        email: `auto-contractor-${Date.now()}@example.com`,
        uid: `uid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        phoneNumber: "1234567890",
        companyName: "AutoGen Construction",
        companyRegistrationNumber: "REG123456",
        businessAddress: "123 Main St, City",
        licenseNumber: "LIC987654",
        yearsOfExperience: 5,
        specialization: "Residential Construction",
        portfolioLink: "",
        references: "",
      };

      const formData = new FormData();
      Object.entries(contractorData).forEach(([key, value]) => {
        formData.append(key, value);
      });

      // Create dummy files for required documents
      const dummyFile = new File(["dummy content"], "dummy.pdf", { type: "application/pdf" });
      formData.append("contractorLicense", dummyFile);
      formData.append("businessRegistration", dummyFile);

      const response = await fetch(`${contractorsApiUrl}/signup`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create contractor');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  };

  // Add profile completion check function
  const isProfileComplete = () => {
    const requiredFields = [
      contractorProfile.fullName,
      contractorProfile.email,
      contractorProfile.licenseNumber,
    ];
    return requiredFields.every(field => {
      return field !== undefined && field !== null && field !== '';
    });
  };

  const canPlaceBids = () => {
    return isProfileComplete();
  };

  // Add useEffect to check profile status on dashboard load
  useEffect(() => {
    if (currentUserData && currentUserData.uid) {
      fetchContractorProfile();
    }
  }, [currentUserData?.uid]);

  // Add debug log before rendering recommended tenders
  console.log("Recommended Tenders - currentUserData:", currentUserData);

  return (
    <div className="contractor-dashboard">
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
                    <div>{n.message}</div>
                    {n.tenderTitle && (
                      <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>
                        Tender: {n.tenderTitle}
                      </div>
                    )}
                    {n.homeownerName && (
                      <div style={{ fontSize: 13, color: '#666', marginTop: 2 }}>
                        By: {n.homeownerName}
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
      <div className="dashboard-container">
        <aside className="sidebar green-theme">
          <div className="brand">
            <div className="logo-white">
              <ConstructionIcon />
            </div>
            <h1>Ghar Nirman</h1>
            <h4>Construction Tender Platform</h4>
          </div>
          <div className="user-profile">
            <div className="avatar">
              <div className="avatar-initial">
                {(contractorProfile.fullName && contractorProfile.fullName.charAt(0).toUpperCase()) || "?"}
              </div>
            </div>
            <div className="user-info">
              <h4>{contractorProfile.contractor}</h4>
              <p>Contractor</p>
            </div>
          </div>
          <ul className="nav-links">
            <li onClick={() => setActiveTab("dashboard")} className={activeTab === "dashboard" ? "active" : ""}>
              <DashboardIcon /> Dashboard
            </li>
            <li onClick={() => setActiveTab("estimator")} className={activeTab === "estimator" ? "active" : ""}>
              <EstimatorIcon /> Cost Estimator
            </li>
            <li onClick={() => setActiveTab("tenders")} className={activeTab === "tenders" ? "active" : ""}>
              <TenderIcon /> Tender Management
            </li>
            <li onClick={() => setActiveTab("bids")} className={activeTab === "bids" ? "active" : ""}>
              <HistoryIcon /> Bid History
            </li>
            <li onClick={() => setActiveTab("materials")} className={activeTab === "materials" ? "active" : ""}>
              <MaterialsIcon /> Material Prices
            </li>
            <li onClick={() => setActiveTab("profile")} className={activeTab === "profile" ? "active" : ""}>
              <DocumentsIcon /> Profile & Docs
            </li>
            <li onClick={logout}>
              <LogoutIcon /> Logout
            </li>
          </ul>
        </aside>

        <main className="main-content">
          {activeTab === "dashboard" && (
            <>
              <header className="dashboard-header">
                <h1>Contractor Dashboard</h1>
                <div className="dashboard-stats">
                  <div className="stats-grid">
                    <div className="stat-card">
                      <div className="stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 19v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6"></path>
                          <path d="M9 19V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14"></path>
                          <rect x="3" y="19" width="18" height="4" rx="1"></rect>
                        </svg>
                      </div>
                      <div className="stat-content">
                        <h3>Active Bids</h3>
                        <p className="stat-value">{activeBids}</p>
                        <p className="stat-trend positive">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
                            <polyline points="17 6 23 6 23 12"></polyline>
                          </svg>
                          +2 this week
                        </p>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                          <polyline points="22 4 12 14.01 9 11.01"></polyline>
                        </svg>
                      </div>
                      <div className="stat-content">
                        <h3>Successful Projects</h3>
                        <p className="stat-value">{wonProjects}</p>
                        <p className="stat-trend neutral">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="19" x2="12" y2="5"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                          </svg>
                          Steady
                        </p>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"></circle>
                          <path d="M12 8v4l3 3"></path>
                        </svg>
                      </div>
                      <div className="stat-content">
                        <h3>Pending Approvals</h3>
                        <p className="stat-value">{pendingApprovals}</p>
                        <p className="stat-trend negative">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline>
                            <polyline points="17 18 23 18 23 12"></polyline>
                          </svg>
                          -1 this week
                        </p>
                      </div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                        </svg>
                      </div>
                      <div className="stat-content">
                        <h3>Success Rate</h3>
                        <p className="stat-value">{contractorProfile.successRate}%</p>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${contractorProfile.successRate}%` }}></div>
                        </div>
                        <p className="stat-comparison">+7% vs last quarter</p>
                      </div>
                    </div>
                  </div>
                </div>
              </header>

              <div className="dashboard-insights">
                <div className="ai-panel">
                  <h3>AI Performance Insights</h3>
                  <div className="ai-metrics">
                    <div className="metric-card">
                      <h4>Bid Acceptance Probability</h4>
                      <div className="probability-gauge">
                        <div className="gauge-fill" style={{ width: `${selectedTender?.successRate || contractorProfile.successRate}%` }}>
                          <span>{selectedTender?.successRate || contractorProfile.successRate}%</span>
                        </div>
                      </div>
                      <p>Higher than {Math.round((selectedTender?.successRate || contractorProfile.successRate) * 0.72)}% of your competitors</p>
                    </div>
                    <div className="metric-card">
                      <h4>Specialization</h4>
                      <div className="cluster-badge">
                        {selectedTender?.specialization || contractorProfile.specialization || "N/A"}
                      </div>
                      <p>Similar to your most successful projects</p>
                    </div>
                  </div>
                </div>
              </div>

              <section className="performance-analytics">
                <h2>Performance Analytics</h2>
                <div className="analytics-grid">
                  <div className="chart-card">
                    <h3>Tender Winning Percentage</h3>
                    <div className="chart-container">
                      <div className="win-rate-chart">
                        <div className="win-rate-progress" style={{ height: `${performanceData.winRate}%` }}></div>
                        <span className="win-rate-value">{performanceData.winRate}%</span>
                      </div>
                      <div className="chart-labels">
                        <span>0%</span>
                        <span>50%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                  <div className="chart-card">
                    <h3>AI Evaluation Scores</h3>
                    <div className="chart-container">
                      <div className="evaluation-chart">
                        <div className="evaluation-bar" style={{ width: `${performanceData.avgEvaluation}%` }}>
                          <span>{performanceData.avgEvaluation}%</span>
                        </div>
                      </div>
                      <div className="chart-labels">
                        <span>0%</span>
                        <span>50%</span>
                        <span>100%</span>
                      </div>
                    </div>
                  </div>
                  <div className="chart-card">
                    <h3>Cost vs. Estimation Deviation</h3>
                    <div className="chart-container">
                      <div className="deviation-chart">
                        <div className="deviation-indicator" style={{ left: "50%" }}>
                          <div
                            className={`deviation-value ${performanceData.costDeviation > 0 ? "positive" : "negative"}`}
                            style={{ marginLeft: performanceData.costDeviation > 0 ? "10px" : "-50px" }}
                          >
                            {performanceData.costDeviation > 0 ? "+" : ""}{performanceData.costDeviation}%
                          </div>
                        </div>
                        <div className="zero-line"></div>
                      </div>
                      <div className="chart-labels">
                        <span>-10%</span>
                        <span>0%</span>
                        <span>+10%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="recent-tenders">
                <h2>Recommended Tenders</h2>
                {loading.tenders ? (
                  <div className="loading-state">Loading tenders...</div>
                ) : error ? (
                  <div className="error-state">Error: {error}</div>
                ) : (
                  <div className="tenders-grid">
                    {tenders
                      .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
                      .slice(0, 3)
                      .map(tender => (
                        <div className="tender-card" key={tender._id}>
                          <div className="tender-header">
                            <h3>{tender.contractor || tender.originalFilename || "Unnamed Tender"}</h3>
                            <span className="status">{tender.status}</span>
                          </div>
                          <p className="tender-specialization">
                            <strong>Specialization:</strong> {tender.specialization || "N/A"}
                          </p>
                          <p className="tender-bid-amount">
                            <strong>Bid Amount:</strong> ${tender.bidAmount?.toLocaleString() || 0}
                          </p>
                          <p className="tender-duration">
                            <CalendarIcon /> <strong>Duration:</strong> {tender.projectDuration || 0} days
                          </p>
                          <div className="tender-actions">
                            <button
                              className="btn-view"
                              onClick={() => {
                                setSelectedTender(tender);
                                setActiveTab("tenders");
                              }}
                            >
                              View Details
                            </button>
                            <button 
                              className="btn-bid"
                              onClick={() => {
                                if (!canPlaceBids()) {
                                  let message = "Please complete your profile";
                                  if (!isProfileComplete()) {
                                    message = "Please complete all profile fields";
                                  } else if (contractorProfile.status !== "verified") {
                                    message = "Your profile is pending admin verification";
                                  } else if (contractorProfile.documentStatus !== "verified") {
                                    message = "Your documents are pending verification";
                                  }
                                  setNotification({ message, type: "error" });
                                  setActiveTab("profile");
                                } else {
                                  openBidWizard(tender);
                                }
                              }}
                            >
                              Place Bid
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === "tenders" && (
            <div className="tender-marketplace">
              <div className="marketplace-header">
                <h1>Tender Marketplace</h1>
                <div className="marketplace-filters">
                  <div className="filter-group">
                    <label>Status:</label>
                    <select
                      name="status"
                      value={tenderFilters.status}
                      onChange={(e) =>
                        setTenderFilters(prev => ({
                          ...prev,
                          status: e.target.value,
                          currentPage: 1,
                        }))
                      }
                    >
                      <option value="all">All</option>
                      <option value="open">Open</option>
                      <option value="closed">Closed</option>
                      <option value="awarded">Awarded</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                  <div className="filter-group">
                    <label>Contractor:</label>
                    <input
                      type="text"
                      name="contractor"
                      placeholder="Search by contractor"
                      value={tenderFilters.contractor}
                      onChange={(e) =>
                        setTenderFilters(prev => ({
                          ...prev,
                          contractor: e.target.value,
                          currentPage: 1,
                        }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="tenders-grid expanded">
                {loading.tenders ? (
                  <div className="loading-state">Loading tenders...</div>
                ) : error ? (
                  <div className="error-state">Error: {error}</div>
                ) : (
                  tenders.map(tender => (
                    <div
                      className={`tender-card ${selectedTender?._id === tender._id ? "selected" : ""}`}
                      key={tender._id}
                      onClick={() => setSelectedTender(tender)}
                    >
                      <div className="tender-header">
                        <h3>{tender.contractor || tender.originalFilename || "Unnamed Tender"}</h3>
                        <span className="status">{tender.status}</span>
                      </div>
                      <p className="tender-specialization">
                        <strong>Specialization:</strong> {tender.specialization || "N/A"}
                      </p>
                      <p className="tender-bid-amount">
                        <strong>Bid Amount:</strong> ${tender.bidAmount?.toLocaleString() || 0}
                      </p>
                      <p className="tender-duration">
                        <CalendarIcon /> <strong>Duration:</strong> {tender.projectDuration || 0} days
                      </p>
                      <div className="tender-actions">
                        <button 
                          className="btn-bid"
                          onClick={() => {
                            if (!canPlaceBids()) {
                              let message = "Please complete your profile";
                              if (!isProfileComplete()) {
                                message = "Please complete all profile fields";
                              } else if (contractorProfile.status !== "verified") {
                                message = "Your profile is pending admin verification";
                              } else if (contractorProfile.documentStatus !== "verified") {
                                message = "Your documents are pending verification";
                              }
                              setNotification({ message, type: "error" });
                              setActiveTab("profile");
                            } else {
                              openBidWizard(tender);
                            }
                          }}
                        >
                          Place Bid
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="pagination">
                <button
                  disabled={pagination.currentPage === 1}
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage - 1 }))}
                >
                  Previous
                </button>
                <span>Page {pagination.currentPage} of {pagination.pages}</span>
                <button
                  disabled={pagination.currentPage === pagination.pages}
                  onClick={() => setPagination(prev => ({ ...prev, currentPage: prev.currentPage + 1 }))}
                >
                  Next
                </button>
              </div>

              {selectedTender && (
                <div className="tender-detail">
                  <div className="detail-header">
                    <h2>{selectedTender.contractor || selectedTender.originalFilename || "Unnamed Tender"}</h2>
                    <button className="btn-close" onClick={() => setSelectedTender(null)}>×</button>
                  </div>
                  <div className="detail-content">
                    <div className="detail-section">
                      <h3>Contractor Information</h3>
                      <p><strong>Contractor:</strong> {selectedTender.contractor || "N/A"}</p>
                      <p><strong>License Category:</strong> {selectedTender.licenseCategory || "N/A"}</p>
                      <p><strong>Specialization:</strong> {selectedTender.specialization || "N/A"}</p>
                    </div>
                    <div className="detail-section">
                      <h3>Bid Details</h3>
                      <p><strong>Bid Amount:</strong> ${selectedTender.bidAmount?.toLocaleString() || 0}</p>
                      <p><strong>Project Duration:</strong> {selectedTender.projectDuration || 0} days</p>
                      <p><strong>Warranty:</strong> {selectedTender.warranty || 0} years</p>
                    </div>
                    <div className="detail-section">
                      <h3>Performance Metrics</h3>
                      <p><strong>Experience:</strong> {selectedTender.experience || 0} years</p>
                      <p><strong>Success Rate:</strong> {selectedTender.successRate || 0}%</p>
                      <p><strong>Client Rating:</strong> {selectedTender.clientRating || 0}/100</p>
                      <p><strong>Rejection History:</strong> {selectedTender.rejectionHistory || 0}</p>
                    </div>
                    <div className="detail-section">
                      <h3>Certifications & Documents</h3>
                      <p><strong>Safety Certification:</strong> {selectedTender.safetyCertification || "N/A"}</p>
                      <p><strong>Material Source Certainty:</strong> {selectedTender.materialSourceCertainty || 0}%</p>
                      <p><strong>Document:</strong> {selectedTender.originalFilename || "No document"}</p>
                      <p><strong>Document Path:</strong> {selectedTender.documentsPath || "N/A"}</p>
                    </div>
                    <div className="detail-section">
                      <h3>Extracted Text</h3>
                      <p>
                        {showFullText
                          ? selectedTender.extractedText || "No extracted text"
                          : selectedTender.extractedText?.substring(0, 500) + "..." || "No extracted text"}
                      </p>
                      {selectedTender.extractedText?.length > 500 && (
                        <button onClick={() => setShowFullText(!showFullText)}>
                          {showFullText ? "Show Less" : "Show Full Text"}
                        </button>
                      )}
                    </div>
                    <div className="detail-section">
                      <h3>Status & Updates</h3>
                      <p><strong>Status:</strong> {selectedTender.status || "N/A"}</p>
                      <p><strong>Bids:</strong> {selectedTender.bids || 0}</p>
                      <p><strong>Last Updated:</strong> {selectedTender.lastUpdated ? new Date(selectedTender.lastUpdated).toLocaleDateString() : "N/A"}</p>
                    </div>
                  </div>
                  <div className="detail-actions">
                    <button 
                      className="btn-bid"
                      onClick={() => {
                        if (!canPlaceBids()) {
                          let message = "Please complete your profile";
                          if (!isProfileComplete()) {
                            message = "Please complete all profile fields";
                          } else if (contractorProfile.status !== "verified") {
                            message = "Your profile is pending admin verification";
                          } else if (contractorProfile.documentStatus !== "verified") {
                            message = "Your documents are pending verification";
                          }
                          setNotification({ message, type: "error" });
                          setActiveTab("profile");
                        } else {
                          openBidWizard(selectedTender);
                        }
                      }}
                    >
                      Submit Bid
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "bids" && (
            <div className="bid-history">
              <div className="history-header">
                <h1>Bid History and Status Tracking</h1>
                <div className="header-actions">
                  <div className="search-box">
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
                  <button className="refresh-btn" onClick={refreshBids}>
                    🔄 Refresh Bids
                  </button>
                  <button className="analytics-btn" onClick={generateBidAnalytics}>
                    📊 Analytics
                  </button>
                </div>
              </div>

              <div className="status-indicators">
                <div className="status-item status-review">
                  <div className="status-badge"></div>
                  <span>Under Review: {statusCounts["Under Review"] || 0}</span>
                </div>
                <div className="status-item status-accepted">
                  <div className="status-badge"></div>
                  <span>Accepted: {statusCounts["Accepted"] || 0}</span>
                </div>
                <div className="status-item status-rejected">
                  <div className="status-badge"></div>
                  <span>Rejected: {statusCounts["Rejected"] || 0}</span>
                </div>
              </div>

              <div className="bid-filters">
                <div className="filter-group">
                  <label>Status:</label>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="filter-group">
                  <label>Time Range:</label>
                  <select value={timeRangeFilter} onChange={(e) => setTimeRangeFilter(e.target.value)}>
                    <option value="all">All time</option>
                    <option value="30days">Last 30 days</option>
                    <option value="90days">Last 90 days</option>
                  </select>
                </div>
              </div>

              <div className="bids-table">
                <table>
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Bid Amount</th>
                      <th>Date Submitted</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBids.length > 0 ? (
                      filteredBids.map(bid => (
                        <tr key={bid._id}>
                          <td>{bid.tenderTitle}</td>
                          <td>${typeof bid.bidAmount === 'number' && !isNaN(bid.bidAmount) ? bid.bidAmount.toLocaleString() : '-'}</td>
                          <td>{bid.submissionDate ? new Date(bid.submissionDate).toLocaleDateString() : '-'}</td>
                          <td className={`status-cell ${typeof bid.status === 'string' ? bid.status.toLowerCase().replace(/\s+/g, '-') : ''}`}>
                            <div className="status-dot"></div>
                            {typeof bid.status === 'string' && bid.status.length > 0 ? bid.status : '-'}
                          </td>
                          <td>
                            <button
                              className="action-btn view"
                              onClick={() => viewBidDetails(bid)}
                            >
                              <i className="fas fa-eye"></i> View
                            </button>
                            <button className="action-btn download" onClick={() => downloadBidReport(bid._id)}>
                              <i className="fas fa-download"></i> Report
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="no-bids">
                          <i className="fas fa-file-alt"></i>
                          <p>No bids match your filters</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="bids-summary">
                <div className="summary-card">
                  <h3>Total Bids</h3>
                  <div className="summary-value">{totalBids}</div>
                </div>
                <div className="summary-card">
                  <h3>Accepted Bids</h3>
                  <div className="summary-value">{acceptedBids}</div>
                </div>
                <div className="summary-card">
                  <h3>Total Value</h3>
                  <div className="summary-value">${totalValue.toLocaleString()}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "materials" && (
            <div className="market-trends">
              <h1>Material Price Trends</h1>
              <div className="trends-container">
                {materialPrices.map(material => (
                  <div key={material.id} className="trend-card">
                    <div className="trend-header">
                      <h4>{material.name}</h4>
                      <span className={`price-trend ${material.trend}`}>
                        {material.trend === "up" ? "↑" : material.trend === "down" ? "↓" : "→"}
                      </span>
                    </div>
                    <div className="current-price">${material.currentPrice.toFixed(2)}</div>
                    <div className="trend-analysis">
                      {material.trend === "up" ? "Prices increasing steadily" : material.trend === "down" ? "Prices declining" : "Prices stable"}
                    </div>
                    <div className="trend-analysis">Last Updated: {material.lastUpdated}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "profile" && (
            <div className="profile-management">
              <h1>Contractor Profile</h1>
              {loading.profile ? (
                <div className="loading">Loading profile...</div>
              ) : error ? (
                <div className="error">Error: {error}</div>
              ) : (
                <div className="profile-details">
                  <div className="profile-section">
                    <h3>Personal Information</h3>
                    <div className="detail-row">
                      <span className="detail-label">Full Name:</span>
                      <span className="detail-value">{contractorProfile.fullName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{contractorProfile.email}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Phone:</span>
                      <span className="detail-value">{contractorProfile.phoneNumber}</span>
                    </div>
                  </div>

                  <div className="profile-section">
                    <h3>Company Information</h3>
                    <div className="detail-row">
                      <span className="detail-label">Company Name:</span>
                      <span className="detail-value">{contractorProfile.companyName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Registration #:</span>
                      <span className="detail-value">{contractorProfile.companyRegistrationNumber}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">License #:</span>
                      <span className="detail-value">{contractorProfile.licenseNumber}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Address:</span>
                      <span className="detail-value">{contractorProfile.businessAddress}</span>
                    </div>
                  </div>

                  <div className="profile-section">
                    <h3>Professional Information</h3>
                    <div className="detail-row">
                      <span className="detail-label">Experience:</span>
                      <span className="detail-value">{contractorProfile.yearsOfExperience} years</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Specialization:</span>
                      <span className="detail-value">{contractorProfile.specialization}</span>
                    </div>
                    {contractorProfile.portfolioLink && (
                      <div className="detail-row">
                        <span className="detail-label">Portfolio:</span>
                        <a href={contractorProfile.portfolioLink} target="_blank" rel="noopener noreferrer">
                          View Portfolio
                        </a>
                      </div>
                    )}
                  </div>

                  <div className="profile-section">
                    <h3>Documents</h3>
                    <div className="documents-grid">
                      {contractorProfile.documents?.licenseFile && (
                        <div className="document-card">
                          <h4>Contractor License</h4>
                          <p>Status: {contractorProfile.documents.licenseFile.status}</p>
                          <a 
                            href={`http://localhost:5000/${contractorProfile.documents.licenseFile.filePath}`} 
                            download
                            className="download-btn"
                          >
                            Download
                          </a>
                        </div>
                      )}

                      {contractorProfile.documents?.businessRegistration && (
                        <div className="document-card">
                          <h4>Business Registration</h4>
                          <p>Status: {contractorProfile.documents.businessRegistration.status}</p>
                          <a 
                            href={`http://localhost:5000/${contractorProfile.documents.businessRegistration.filePath}`} 
                            download
                            className="download-btn"
                          >
                            Download
                          </a>
                        </div>
                      )}

                      {contractorProfile.documents?.insuranceDocument && (
                        <div className="document-card">
                          <h4>Insurance Certificate</h4>
                          <p>Status: {contractorProfile.documents.insuranceDocument.status}</p>
                          <a 
                            href={`http://localhost:5000/${contractorProfile.documents.insuranceDocument.filePath}`} 
                            download
                            className="download-btn"
                          >
                            Download
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {contractorProfile.status === 'pending' && (
                    <div className="verification-notice">
                      <p>Your profile is under review. You'll be notified once verified.</p>
                    </div>
                  )}

                  <div className="profile-requirements">
                    <h3>Profile Completion Checklist</h3>
                    <ul>
                      <li className={contractorProfile.fullName ? "complete" : "incomplete"}>
                        Full Name: {contractorProfile.fullName || "Missing"}
                      </li>
                      <li className={contractorProfile.licenseNumber ? "complete" : "incomplete"}>
                        License Number: {contractorProfile.licenseNumber || "Missing"}
                      </li>
                      <li className={contractorProfile.companyName ? "complete" : "incomplete"}>
                        Company Name: {contractorProfile.companyName || "Missing"}
                      </li>
                      <li className={contractorProfile.documents?.licenseFile ? "complete" : "incomplete"}>
                        License File: {contractorProfile.documents?.licenseFile ? "Uploaded" : "Missing"}
                      </li>
                      <li className={contractorProfile.documents?.businessRegistration ? "complete" : "incomplete"}>
                        Business Registration: {contractorProfile.documents?.businessRegistration ? "Uploaded" : "Missing"}
                      </li>
                    </ul>
                    {!isProfileComplete() && (
                      <></>
                    )}
                  </div>
                  
                                    <section className="recent-projects">
                    <div className="section-header">
                      <h2>Recent Projects</h2>
                      <button className="btn-text" onClick={() => setActiveTab("tenders")}>
                        View All
                      </button>
                    </div>
                  
                    {loading.tenders ? (
                      <div className="loading-state">
                        <p>Loading recent projects...</p>
                      </div>
                    ) : error ? (
                      <div className="error-state">
                        <p>{error}</p>
                        <button 
                          className="btn-primary"
                          onClick={() => fetchTenders(tenderFilters, pagination.currentPage)}
                        >
                          Retry Loading Projects
                        </button>
                      </div>
                    ) : tenders.length === 0 ? (
                      <div className="empty-state">
                        <p>No recent projects found</p>
                        <button className="btn-primary" onClick={createTestTender}>
                          Create Sample Project
                        </button>
                      </div>
                    ) : (
                      <div className="projects-grid">
                        {tenders
                          .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
                          .slice(0, 3)
                          .map(tender => (
                            <div className="project-card" key={tender._id}>
                              {/* Existing card content */}
                            </div>
                          ))
                        }
                      </div>
                    )}
                  </section>

                  <div className="verification-status">
                    <h4>Verification Status</h4>
                    <p>
                      Profile: <span className={contractorProfile.status === "verified" ? "verified" : "pending"}>
                        {contractorProfile.status === "verified" ? "✓ Verified" : "⏳ Pending"}
                      </span>
                    </p>
                    <p>
                      Documents: <span className={contractorProfile.documentStatus === "verified" ? "verified" : "pending"}>
                        {contractorProfile.documentStatus === "verified" ? "✓ Verified" : "⏳ Pending"}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "estimator" && (
            <div className="cost-estimator">
              <h1>Project Cost Estimator</h1>
              <div className="estimator-container">
                <div className="estimator-form">
                  <h3>Project Parameters</h3>
                  <div className="form-group">
                    <label>Project Type</label>
                    <select
                      value={estimatorParams.type}
                      onChange={(e) => setEstimatorParams({ ...estimatorParams, type: e.target.value })}
                    >
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="industrial">Industrial</option>
                      <option value="renovation">Renovation</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Area (sq. ft.)</label>
                    <input
                      type="number"
                      value={estimatorParams.area}
                      onChange={(e) => setEstimatorParams({ ...estimatorParams, area: e.target.value })}
                      min="100"
                      step="100"
                    />
                  </div>
                  <div className="form-group">
                    <label>Quality Level</label>
                    <select
                      value={estimatorParams.quality}
                      onChange={(e) => setEstimatorParams({ ...estimatorParams, quality: e.target.value })}
                    >
                      <option value="economy">Economy</option>
                      <option value="standard">Standard</option>
                      <option value="premium">Premium</option>
                      <option value="luxury">Luxury</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <select
                      value={estimatorParams.location}
                      onChange={(e) => setEstimatorParams({ ...estimatorParams, location: e.target.value })}
                    >
                      <option value="urban">Urban</option>
                      <option value="suburban">Suburban</option>
                      <option value="rural">Rural</option>
                    </select>
                  </div>
                  <button className="btn-calculate" onClick={calculateEstimate}>
                    Calculate Estimate
                  </button>
                </div>

                <div className="estimator-results">
                  <h3>Cost Estimation</h3>
                  {estimatedCost ? (
                    <div className="results-card">
                      <div className="estimated-cost">${estimatedCost.toLocaleString()}</div>
                      <div className="cost-range">
                        Range: ${Math.round(estimatedCost * 0.9).toLocaleString()} - ${Math.round(estimatedCost * 1.1).toLocaleString()}
                      </div>
                      <div className="cost-breakdown">
                        <h4>Cost Breakdown</h4>
                        <div className="breakdown-item">
                          <span>Materials</span>
                          <span>${Math.round(estimatedCost * 0.5).toLocaleString()}</span>
                        </div>
                        <div className="breakdown-item">
                          <span>Labor</span>
                          <span>${Math.round(estimatedCost * 0.3).toLocaleString()}</span>
                        </div>
                        <div className="breakdown-item">
                          <span>Equipment</span>
                          <span>${Math.round(estimatedCost * 0.1).toLocaleString()}</span>
                        </div>
                        <div className="breakdown-item">
                          <span>Overhead & Profit</span>
                          <span>${Math.round(estimatedCost * 0.1).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="ai-recommendation">
                        <h4>AI Recommendation</h4>
                        <p>Based on similar projects, we recommend increasing your material budget by 7% due to current market trends.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="empty-state">
                      <p>Enter project parameters and click "Calculate Estimate" to see cost prediction</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="market-trends">
                <h3>Material Price Trends</h3>
                <div className="trends-container">
                  {materialPrices.map(material => (
                    <div key={material.id} className="trend-card">
                      <div className="trend-header">
                        <h4>{material.name}</h4>
                        <span className={`price-trend ${material.trend}`}>
                          {material.trend === "up" ? "↑" : material.trend === "down" ? "↓" : "→"}
                        </span>
                      </div>
                      <div className="current-price">${material.currentPrice.toFixed(2)}</div>
                      <div className="trend-analysis">
                        {material.trend === "up" ? "Prices increasing steadily" : material.trend === "down" ? "Prices declining" : "Prices stable"}
                      </div>
                      <div className="trend-analysis">Last Updated: {material.lastUpdated}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {showBidWizard && selectedTender && (
            <div className="modal-overlay">
              <div className="bid-wizard">
                <div className="wizard-header">
                  <h2>Place Bid: {selectedTender.contractor || selectedTender.originalFilename || "Unnamed Tender"}</h2>
                  <button
                    className="close-btn"
                    onClick={() => {
                      setShowBidWizard(false);
                      setBidWizardStep(1);
                      setAttachedFiles([]);
                    }}
                  >
                    ×
                  </button>
                </div>

                <div className="wizard-steps">
                  <div className={`step ${bidWizardStep === 1 ? "active" : ""}`}>1. Bid Details</div>
                  <div className={`step ${bidWizardStep === 2 ? "active" : ""}`}>2. Documents</div>
                  <div className={`step ${bidWizardStep === 3 ? "active" : ""}`}>3. Review</div>
                </div>

                {bidWizardStep === 1 && (
                  <div className="wizard-step">
                    <div className="form-group">
                      <label>Bid Amount ($)*</label>
                      <input
                        type="number"
                        value={bidForm.bidAmount}
                        onChange={(e) => setBidForm({...bidForm, bidAmount: e.target.value})}
                        required
                        min="100"
                        step="100"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Project Duration (days)*</label>
                      <input
                        type="number"
                        value={bidForm.projectDuration}
                        onChange={(e) => setBidForm({...bidForm, projectDuration: e.target.value})}
                        required
                        min="1"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Warranty Period (years)*</label>
                      <select
                        value={bidForm.warranty}
                        onChange={(e) => setBidForm({...bidForm, warranty: e.target.value})}
                        required
                      >
                        <option value="1">1 Year</option>
                        <option value="2">2 Years</option>
                        <option value="5">5 Years</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>Notes/Approach</label>
                      <textarea
                        value={bidForm.notes}
                        onChange={(e) => setBidForm({...bidForm, notes: e.target.value})}
                        placeholder="Describe your approach to this project..."
                      />
                    </div>
                  </div>
                )}
                
                {bidWizardStep === 2 && (
                  <div className="wizard-step">
                    <div className="form-group">
                      <label>Supporting Documents</label>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                      <small>Upload any supporting documents (max 10MB each)</small>
                    </div>
                    
                    <div className="attachments-preview">
                      {attachedFiles.map((file, index) => (
                        <div key={index} className="attachment-item">
                          <span>{file.name}</span>
                          <span>{(file.size / 1024).toFixed(1)} KB</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {bidWizardStep === 3 && (
                  <div className="wizard-step">
                    <h3>Review Your Bid</h3>
                    <div className="bid-summary">
                      <p><strong>Tender:</strong> {selectedTender.contractor || selectedTender.originalFilename}</p>
                      <p><strong>Bid Amount:</strong> ${parseFloat(bidForm.bidAmount).toLocaleString()}</p>
                      <p><strong>Duration:</strong> {bidForm.projectDuration} days</p>
                      <p><strong>Warranty:</strong> {bidForm.warranty} year(s)</p>
                      <p><strong>Documents:</strong> {attachedFiles.length} files</p>
                    </div>
                  </div>
                )}
                
                <div className="wizard-actions">
                  {bidWizardStep > 1 && (
                    <button type="button" onClick={() => setBidWizardStep(prev => prev - 1)}>
                      Previous
                    </button>
                  )}
                  
                  {bidWizardStep < 3 ? (
                    <button 
                      type="button" 
                      onClick={() => setBidWizardStep(prev => prev + 1)}
                      disabled={
                        (bidWizardStep === 1 && (!bidForm.bidAmount || !bidForm.projectDuration)) ||
                        (bidWizardStep === 2 && attachedFiles.length === 0)
                      }
                    >
                      Next
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleBidSubmit}
                      // disabled={loading || !selectedTender || !currentUserData._id}
                    >
                      {loading ? 'Submit' : 'Submit Bid'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default ContractorDashboard;