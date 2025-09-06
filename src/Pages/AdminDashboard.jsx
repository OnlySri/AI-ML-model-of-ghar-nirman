import React, { useState, useEffect } from 'react';
import { 
  FiHome, FiUsers, FiClipboard, FiAlertTriangle, 
  FiBarChart2, FiSettings, FiLogOut, FiChevronDown,
  FiUser, FiBriefcase, FiDollarSign, FiShield, FiTrash2,
  FiEdit, FiFlag, FiCheck, FiX, FiActivity
} from 'react-icons/fi';
import './AdminDashboard.css';
import axios from 'axios';

const AdminDashboard = () => {
  // State Management
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [expandedSection, setExpandedSection] = useState(null);
  const [users, setUsers] = useState([]);
  const [bids, setBids] = useState([]);
  const [fraudAlerts, setFraudAlerts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [contractors, setContractors] = useState([]);

  // Mock Data Initialization
  useEffect(() => {
    // Simulate API fetch
    const mockUsers = [
      { id: 1, name: 'John Contractor', email: 'john@example.com', role: 'contractor', status: 'verified', joinDate: '2023-05-15' },
      { id: 2, name: 'Jane Homeowner', email: 'jane@example.com', role: 'homeowner', status: 'pending', joinDate: '2023-06-20' },
      { id: 3, name: 'Bob Builder', email: 'bob@example.com', role: 'contractor', status: 'verified', joinDate: '2023-04-10' }
    ];

    const mockBids = [
      { id: 101, project: 'House Construction', contractor: 'John Contractor', amount: 50000, status: 'active', date: '2023-07-01' },
      { id: 102, project: 'Road Repair', contractor: 'ABC Builders', amount: 120000, status: 'flagged', date: '2023-07-05' },
      { id: 103, project: 'Office Renovation', contractor: 'Bob Builder', amount: 75000, status: 'active', date: '2023-07-03' }
    ];

    const mockAlerts = [
      { id: 201, type: 'Bid Rigging', contractor: 'XYZ Builders', severity: 'high', date: '2023-07-06' },
      { id: 202, type: 'Fake Account', user: 'fake@example.com', severity: 'medium', date: '2023-07-04' }
    ];

    setUsers(mockUsers);
    setBids(mockBids);
    setFraudAlerts(mockAlerts);
    fetchContractors();
  }, []);

  const fetchContractors = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/contractors");
      console.log("Fetched contractors:", res.data);
      setContractors(res.data.contractors || []);
      
      // Debug: Check documents for each contractor
      if (res.data.contractors) {
        res.data.contractors.forEach((contractor, index) => {
          console.log(`Contractor ${index + 1} (${contractor.fullName}) documents:`, contractor.documents);
        });
      }
    } catch (err) {
      console.error("Failed to fetch contractors:", err);
      // Fallback to mock data if API fails
      setContractors([
        {
          _id: "mock1",
          fullName: "John Contractor",
          email: "john@example.com",
          companyName: "ABC Construction",
          phoneNumber: "+1234567890",
          yearsOfExperience: 5,
          status: "pending",
          createdAt: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const verifyContractor = async (contractorId, status) => {
    try {
      const verificationNotes = status === 'verified' 
        ? 'Approved by admin after review' 
        : 'Rejected by admin - please contact support for more information';
      
      const response = await axios.put(`http://localhost:5000/api/contractors/${contractorId}/verify`, {
        status,
        verificationNotes,
        verifiedBy: 'admin'
      });
      
      if (response.data.success) {
        alert(`Contractor ${status} successfully! ${status === 'verified' ? 'They can now login to the platform.' : 'They will not be able to login.'}`);
        fetchContractors(); // Refresh the list
      } else {
        alert(`Failed to ${status} contractor: ${response.data.message}`);
      }
    } catch (err) {
      console.error("Failed to verify contractor:", err);
      alert(`Failed to ${status} contractor: ${err.response?.data?.message || err.message}`);
    }
  };

  const deleteContractor = async (contractorId) => {
    if (window.confirm("Are you sure you want to delete this contractor?")) {
      try {
        await axios.delete(`http://localhost:5000/api/contractors/${contractorId}`);
        alert("Contractor deleted successfully!");
        fetchContractors(); // Refresh the list
      } catch (err) {
        console.error("Failed to delete contractor:", err);
        alert("Failed to delete contractor");
      }
    }
  };

  const verifyDocuments = async (contractorId, documentType, status) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/contractors/${contractorId}/verify-documents`,
        { documentType, status },
        {
          headers: {
            'Content-Type': 'application/json',
            ...(localStorage.getItem('adminToken') && { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` })
          }
        }
      );

      if (response.data.success) {
        alert(`Document ${status} successfully!`);
        fetchContractors(); // Refresh list
      } else {
        alert(`Verification failed: ${response.data.error}`);
      }
    } catch (err) {
      console.error("Document verification failed:", err);
      let errorMessage = "Document verification failed";
      if (err.response) {
        errorMessage = err.response.data.error || err.response.data.message || `Server error: ${err.response.status}`;
      } else if (err.request) {
        errorMessage = "No response from server";
      }
      alert(errorMessage);
    }
  };

  // Helper Functions
  const toggleSection = (section) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
  };

  // Core Functionalities
  const deleteUser = (userId) => {
    setUsers(users.filter(user => user.id !== userId));
  };

  const toggleUserStatus = (userId) => {
    setUsers(users.map(user => 
      user.id === userId ? { 
        ...user, 
        status: user.status === 'verified' ? 'pending' : 'verified' 
      } : user
    ));
  };

  const flagBid = (bidId) => {
    setBids(bids.map(bid => 
      bid.id === bidId ? { 
        ...bid, 
        status: bid.status === 'flagged' ? 'active' : 'flagged' 
      } : bid
    ));
  };

  const resolveAlert = (alertId) => {
    setFraudAlerts(fraudAlerts.filter(alert => alert.id !== alertId));
  };

  // Filtered Data
  const filteredUsers = users.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const flaggedBids = bids.filter(bid => bid.status === 'flagged');
  const activeBids = bids.filter(bid => bid.status === 'active');

  // Components
  const DashboardOverview = () => (
    <div className="dashboard-overview">
      <div className="stats-grid">
        <StatCard 
          icon={<FiUsers />} 
          title="Total Users" 
          value={users.length} 
          change="+12%"
        />
        <StatCard 
          icon={<FiBriefcase />} 
          title="Active Bids" 
          value={activeBids.length} 
          change="+5%"
        />
        <StatCard 
          icon={<FiAlertTriangle />} 
          title="Fraud Cases" 
          value={fraudAlerts.length} 
          change="+2"
          warning
        />
        <StatCard 
          icon={<FiActivity />} 
          title="AI Accuracy" 
          value="94.7%" 
          change="+1.2%"
        />
      </div>

      <div className="recent-activity">
        <h3>Recent Flagged Bids</h3>
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>Bid ID</th>
                <th>Project</th>
                <th>Contractor</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {flaggedBids.slice(0, 5).map(bid => (
                <tr key={bid.id}>
                  <td>#{bid.id}</td>
                  <td>{bid.project}</td>
                  <td>{bid.contractor}</td>
                  <td>{formatCurrency(bid.amount)}</td>
                  <td>{bid.date}</td>
                  <td>
                    <button 
                      className={`action-btn ${bid.status === 'flagged' ? 'warning' : ''}`}
                      onClick={() => flagBid(bid.id)}
                    >
                      {bid.status === 'flagged' ? <FiX /> : <FiFlag />}
                      {bid.status === 'flagged' ? 'Unflag' : 'Flag'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const UserManagement = () => {
    const pendingCount = contractors.filter(c => c.status === 'pending').length;
    const verifiedCount = contractors.filter(c => c.status === 'verified').length;
    const rejectedCount = contractors.filter(c => c.status === 'rejected').length;
    
    return (
    <div className="user-management">
      <div className="header-actions">
        <h2>Contractor Management</h2>
        <div className="contractor-stats">
          <span className="stat-item pending">Pending: {pendingCount}</span>
          <span className="stat-item verified">Verified: {verifiedCount}</span>
          <span className="stat-item rejected">Rejected: {rejectedCount}</span>
        </div>
        <div className="search-filter">
          <input 
            type="text" 
            placeholder="Search contractors..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>
      
      {loading ? (
        <div className="loading">Loading contractors...</div>
      ) : (
        <div className="card">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Company</th>
                <th>Documents</th>
                <th>Phone</th>
                <th>Experience</th>
                <th>Status</th>
                <th>Applied Date</th>
                <th>Actions</th>
              </tr>
            </thead>
                              <tbody>
                    {contractors
                      .filter(contractor => {
                        const matchesSearch = 
                          contractor.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          contractor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          contractor.companyName?.toLowerCase().includes(searchTerm.toLowerCase());
                        
                        const matchesStatus = statusFilter === 'all' || contractor.status === statusFilter;
                        
                        return matchesSearch && matchesStatus;
                      })
                      .map(contractor => (
                      <tr key={contractor._id}>
                        <td>#{contractor._id.slice(-6)}</td>
                        <td>
                          <div className="user-info">
                            <FiUser className="user-icon" />
                            <div>
                              <div className="user-name">{contractor.fullName}</div>
                              <div className="user-email">{contractor.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{contractor.email}</td>
                        <td>
                          <div className="company-info">
                            <div className="company-name">{contractor.companyName}</div>
                            <div className="company-reg">{contractor.companyRegistrationNumber}</div>
                          </div>
                        </td>
                        <td>
                          <div className="documents-info">
                            {contractor.documents?.licenseFile && (
                              <div className="document-item">
                                <span className="document-label">License:</span>
                                <a href={`http://localhost:5000/${contractor.documents.licenseFile.filePath}`} target="_blank" rel="noopener noreferrer" className="document-link">View</a>
                                <div className="verification-buttons">
                                  <button
                                    onClick={() => verifyDocuments(contractor._id, 'licenseFile', 'verified')}
                                    disabled={contractor.documents.licenseFile.status === 'verified'}
                                  >
                                    <FiCheck /> Approve
                                  </button>
                                  <button
                                    onClick={() => verifyDocuments(contractor._id, 'licenseFile', 'rejected')}
                                    disabled={contractor.documents.licenseFile.status === 'rejected'}
                                  >
                                    <FiX /> Reject
                                  </button>
                                </div>
                                <span className={`doc-status ${contractor.documents.licenseFile.status}`}>
                                  {contractor.documents.licenseFile.status}
                                </span>
                              </div>
                            )}
                            {contractor.documents?.registrationCertificate && (
                              <div className="document-item">
                                <span className="document-label">Registration:</span>
                                <a href={`http://localhost:5000/${contractor.documents.registrationCertificate.filePath}`} target="_blank" rel="noopener noreferrer" className="document-link">View</a>
                                <div className="verification-buttons">
                                  <button
                                    onClick={() => verifyDocuments(contractor._id, 'registrationCertificate', 'verified')}
                                    disabled={contractor.documents.registrationCertificate.status === 'verified'}
                                  >
                                    <FiCheck /> Approve
                                  </button>
                                  <button
                                    onClick={() => verifyDocuments(contractor._id, 'registrationCertificate', 'rejected')}
                                    disabled={contractor.documents.registrationCertificate.status === 'rejected'}
                                  >
                                    <FiX /> Reject
                                  </button>
                                </div>
                                <span className={`doc-status ${contractor.documents.registrationCertificate.status}`}>
                                  {contractor.documents.registrationCertificate.status}
                                </span>
                              </div>
                            )}
                            {contractor.documents?.insuranceDocument && (
                              <div className="document-item">
                                <span className="document-label">Insurance:</span>
                                <a href={`http://localhost:5000/${contractor.documents.insuranceDocument.filePath}`} target="_blank" rel="noopener noreferrer" className="document-link">View</a>
                                <div className="verification-buttons">
                                  <button
                                    onClick={() => verifyDocuments(contractor._id, 'insuranceDocument', 'verified')}
                                    disabled={contractor.documents.insuranceDocument.status === 'verified'}
                                  >
                                    <FiCheck /> Approve
                                  </button>
                                  <button
                                    onClick={() => verifyDocuments(contractor._id, 'insuranceDocument', 'rejected')}
                                    disabled={contractor.documents.insuranceDocument.status === 'rejected'}
                                  >
                                    <FiX /> Reject
                                  </button>
                                </div>
                                <span className={`doc-status ${contractor.documents.insuranceDocument.status}`}>
                                  {contractor.documents.insuranceDocument.status}
                                </span>
                              </div>
                            )}
                            {(!contractor.documents?.licenseFile && !contractor.documents?.registrationCertificate && !contractor.documents?.insuranceDocument) && (
                              <div className="document-item">
                                <span className="no-documents">No documents uploaded</span>
                              </div>
                            )}
                          </div>
                        </td>
                        <td>{contractor.phoneNumber}</td>
                        <td>{contractor.yearsOfExperience} years</td>
                        <td>
                          <span className={`status-badge ${contractor.status}`}>
                            {contractor.status}
                          </span>
                          {contractor.verifiedAt && (
                            <div className="verification-date">
                              {new Date(contractor.verifiedAt).toLocaleDateString()}
                            </div>
                          )}
                        </td>
                        <td>{new Date(contractor.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="action-buttons">
                            {contractor.status === 'pending' && (
                              <>
                                <button 
                                  className="action-btn primary"
                                  onClick={() => verifyContractor(contractor._id, 'verified')}
                                >
                                  <FiCheck /> Verify
                                </button>
                                <button 
                                  className="action-btn warning"
                                  onClick={() => verifyContractor(contractor._id, 'rejected')}
                                >
                                  <FiX /> Reject
                                </button>
                              </>
                            )}
                            {contractor.status === 'verified' && (
                              <div className="verified-info">
                                <FiCheck className="verified-icon" />
                                <span>Verified</span>
                              </div>
                            )}
                            {contractor.status === 'rejected' && (
                              <div className="rejected-info">
                                <FiX className="rejected-icon" />
                                <span>Rejected</span>
                              </div>
                            )}
                            <button 
                              className="action-btn danger"
                              onClick={() => deleteContractor(contractor._id)}
                            >
                              <FiTrash2 /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
          </table>
          
          {contractors.length === 0 && (
            <div className="no-data">
              <p>No contractors found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
  };

  const BidMonitoring = () => (
    <div className="bid-monitoring">
      <div className="header-actions">
        <h2>Bid Monitoring</h2>
        <div className="view-options">
          <button className={`view-btn ${activeTab === 'bids-active' ? 'active' : ''}`}>
            Active ({activeBids.length})
          </button>
          <button className={`view-btn ${activeTab === 'bids-flagged' ? 'active' : ''}`}>
            Flagged ({flaggedBids.length})
          </button>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Bid ID</th>
              <th>Project</th>
              <th>Contractor</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bids.map(bid => (
              <tr key={bid.id}>
                <td>#{bid.id}</td>
                <td>{bid.project}</td>
                <td>{bid.contractor}</td>
                <td>{formatCurrency(bid.amount)}</td>
                <td>{bid.date}</td>
                <td>
                  <span className={`status-badge ${bid.status}`}>
                    {bid.status}
                  </span>
                </td>
                <td>
                  <button 
                    className={`action-btn ${bid.status === 'flagged' ? 'warning' : 'secondary'}`}
                    onClick={() => flagBid(bid.id)}
                  >
                    {bid.status === 'flagged' ? <FiX /> : <FiFlag />}
                    {bid.status === 'flagged' ? 'Unflag' : 'Flag'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const FraudDetection = () => (
    <div className="fraud-detection">
      <h2>Fraud Detection Alerts</h2>
      <div className="alerts-grid">
        {fraudAlerts.map(alert => (
          <div key={alert.id} className={`alert-card ${alert.severity}`}>
            <div className="alert-header">
              <FiAlertTriangle className="alert-icon" />
              <div>
                <h3>{alert.type}</h3>
                <p>{alert.contractor || alert.user}</p>
              </div>
              <span className="alert-date">{alert.date}</span>
            </div>
            <div className="alert-actions">
              <button className="action-btn danger" onClick={() => resolveAlert(alert.id)}>
                <FiX /> Dismiss
              </button>
              <button className="action-btn primary">
                <FiEdit /> Investigate
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const SystemSettings = () => (
    <div className="system-settings">
      <h2>System Configuration</h2>
      <div className="settings-cards">
        <div className="setting-card">
          <FiSettings className="setting-icon" />
          <h3>AI Model Parameters</h3>
          <p>Configure XGBoost and K-Means thresholds</p>
          <button className="action-btn primary">Edit Settings</button>
        </div>
        <div className="setting-card">
          <FiShield className="setting-icon" />
          <h3>Security Policies</h3>
          <p>Manage KYC rules and authentication</p>
          <button className="action-btn primary">Update Policies</button>
        </div>
        <div className="setting-card">
          <FiAlertTriangle className="setting-icon" />
          <h3>Fraud Detection</h3>
          <p>Set alert sensitivity levels</p>
          <button className="action-btn primary">Adjust Sensitivity</button>
        </div>
      </div>
    </div>
  );

  const StatCard = ({ icon, title, value, change, warning = false }) => (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
        <p className={`stat-change ${warning ? 'warning' : ''}`}>{change}</p>
      </div>
    </div>
  );

  return (
    <div className={`admin-container ${darkMode ? 'dark' : 'light'}`}>
      {/* Sidebar Navigation */}
      <div className="admin-sidebar">
        <div className="sidebar-header">
          <h2>Ghar Nirman</h2>
          <span>Admin Portal</span>
        </div>

        <div className="sidebar-menu">
          <div 
            className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            <FiHome /> Dashboard
          </div>

          <div 
            className={`menu-item ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <FiUsers /> Contractor Management
          </div>

          <div className="menu-section">
            <div 
              className="menu-section-header"
              onClick={() => toggleSection('bids')}
            >
              <FiBriefcase /> Bid Management <FiChevronDown className={`arrow ${expandedSection === 'bids' ? 'expanded' : ''}`} />
            </div>
            {expandedSection === 'bids' && (
              <div className="submenu">
                <div className="submenu-item">Active Bids ({activeBids.length})</div>
                <div className="submenu-item">Flagged Bids ({flaggedBids.length})</div>
                <div className="submenu-item">Bid History</div>
              </div>
            )}
          </div>

          <div 
            className={`menu-item ${activeTab === 'fraud' ? 'active' : ''}`}
            onClick={() => setActiveTab('fraud')}
          >
            <FiShield /> Fraud Detection
          </div>

          <div 
            className={`menu-item ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <FiSettings /> System Settings
          </div>
        </div>

        <div className="sidebar-footer">
          <button 
            className="theme-toggle" 
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? '☀ Light Mode' : '🌙 Dark Mode'}
          </button>
          <button className="logout-btn" onClick={() => console.log('Admin logged out')}>
            <FiLogOut /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="admin-main">
        {activeTab === 'dashboard' && <DashboardOverview />}
        {activeTab === 'users' && <UserManagement />}
        {activeTab === 'bids' && <BidMonitoring />}
        {activeTab === 'fraud' && <FraudDetection />}
        {activeTab === 'settings' && <SystemSettings />}
      </div>
    </div>
  );
};

export default AdminDashboard;