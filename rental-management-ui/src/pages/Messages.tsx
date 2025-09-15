import React, { useState, useEffect, useCallback } from 'react';
import {
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  UserIcon,
  BuildingOfficeIcon,
  ClockIcon,
  CheckIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  PhoneIcon,
  EnvelopeIcon,
  WrenchScrewdriverIcon,
  ArrowPathIcon,
  XMarkIcon,
  ArrowUturnLeftIcon,
  ArchiveBoxIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { messagesAPI, tenantsAPI, usersAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../contexts/PermissionContext.js';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import Pagination from '../components/Pagination';

const Messages: React.FC = () => {
  const { user: currentUser, isAuthenticated } = useAuth();
  const { canAccess } = usePermissions();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [showComposeModal, setShowComposeModal] = useState(false);
  const [showMessageDetail, setShowMessageDetail] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showConversationThread, setShowConversationThread] = useState(false);
  const [conversationThread, setConversationThread] = useState<any>(null);
  const [conversationThreadLoading, setConversationThreadLoading] = useState(false);
  const [composeData, setComposeData] = useState({
    subject: '',
    content: '',
    recipientId: '',
    tenantId: '',
    priority: 'normal',
    messageType: 'general'
  });
  const [bulkData, setBulkData] = useState({
    subject: '',
    content: '',
    recipientIds: [] as number[],
    tenantId: '',
    priority: 'normal',
    messageType: 'bulk'
  });
  const [users, setUsers] = useState<any[]>([]);
  const [tenants, setTenants] = useState<any[]>([]);
  const [showDebug, setShowDebug] = useState(false);
  
  // Pagination state
  const [conversationsPage, setConversationsPage] = useState(1);
  const [conversationsPageSize, setConversationsPageSize] = useState(20);
  const [messagesPage, setMessagesPage] = useState(1);
  const [messagesPageSize, setMessagesPageSize] = useState(20);

  // Message templates
  const messageTemplates = [
    {
      id: 'rent-reminder',
      name: 'Rent Reminder',
      description: 'Professional reminder for upcoming rent payment',
      subject: 'Rent Payment Reminder - Due Soon',
      content: `Dear {tenantName},

This is a friendly reminder that your rent payment of ${'${amount}'} is due on {dueDate}.

Payment Options:
• Online through the tenant portal
• Bank transfer to [Account Details]
• In-person at our office

If you have already made your payment, please disregard this message.

Thank you for your prompt attention to this matter.

Best regards,
Property Management Team`,
      messageType: 'payment',
      priority: 'normal'
    },
    {
      id: 'maintenance-update',
      name: 'Maintenance Update',
      description: 'Update tenants on maintenance progress',
      subject: 'Maintenance Request Update',
      content: `Dear {tenantName},

We wanted to provide you with an update regarding your maintenance request for {issue}.

Status: {status}
Scheduled Date: {scheduledDate}
Technician: {technicianName}

Additional Notes:
{notes}

If you have any questions or concerns, please don't hesitate to contact us.

Best regards,
Maintenance Team`,
      messageType: 'maintenance',
      priority: 'normal'
    },
    {
      id: 'lease-renewal',
      name: 'Lease Renewal',
      description: 'Discuss lease renewal options',
      subject: 'Lease Renewal Discussion',
      content: `Dear {tenantName},

We hope you're enjoying your tenancy at {propertyAddress}.

Your current lease is set to expire on {expiryDate}, and we would like to discuss renewal options with you.

Renewal Options:
• 12-month renewal with current terms
• 6-month extension
• Month-to-month arrangement

Please let us know your preference by {responseDate} so we can prepare the necessary documentation.

We value you as a tenant and hope to continue our relationship.

Best regards,
Property Management Team`,
      messageType: 'lease',
      priority: 'normal'
    }
  ];

  // Memoized API calls to prevent infinite loops
  const getConversations = useCallback(() => {
    const userId = currentUser?.id;
    const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 'Admin';
    console.log('Getting conversations for user ID:', userId, 'Role:', currentUser?.role, 'Is Admin:', isAdmin);
    
    // Admin users see all conversations, regular users see only their own
    if (isAdmin) {
      console.log('Admin user - getting all conversations');
      return messagesAPI.getConversations(undefined, conversationsPage, conversationsPageSize);
    } else {
      console.log('Regular user - getting user-specific conversations');
      return messagesAPI.getConversations(userId, conversationsPage, conversationsPageSize);
    }
  }, [currentUser?.id, currentUser?.role, conversationsPage, conversationsPageSize]);
  
  const getAllMessages = useCallback(() => 
    messagesAPI.getAll(undefined, undefined, messagesPage, messagesPageSize), 
    [messagesPage, messagesPageSize]
  );
  const getMessageStats = useCallback(() => messagesAPI.getStatistics(), []);

  // API calls
  const [conversationsState, refreshConversations] = useApi(getConversations);
  const [messagesState, refreshMessages] = useApi(getAllMessages);
  const [messageStatsState, refreshMessageStats] = useApi(getMessageStats);

  const { data: conversationsData, loading: conversationsLoading, error: conversationsError } = conversationsState;
  const { data: messagesData, loading: messagesLoading, error: messagesError } = messagesState;
  const { data: messageStatsData, loading: statsLoading, error: statsError } = messageStatsState;

  // Load users and tenants for message composition
  useEffect(() => {
    // Only load messages if user is authenticated
    if (!currentUser) return;
    
    // Check if user has permission to view messages
    if (!canAccess('messages')) {
      console.log('User does not have permission to view messages');
      return;
    }
    
    const loadUsersAndTenants = async () => {
      try {
        const [usersData, tenantsData] = await Promise.all([
          usersAPI.getAll(),
          tenantsAPI.getAll()
        ]);
        setUsers(usersData);
        setTenants(tenantsData);
        console.log('Users and tenants loaded:', { users: usersData.length, tenants: tenantsData.length });
      } catch (error) {
        console.error('Error loading users and tenants:', error);
      }
    };
    
    loadUsersAndTenants();
  }, [currentUser, canAccess]);

  // Refresh conversations when current user changes
  useEffect(() => {
    if (currentUser?.id) {
      console.log('Current user changed, refreshing conversations for user ID:', currentUser.id);
      refreshConversations();
    }
  }, [currentUser?.id, refreshConversations]);

  // Refresh all data
  const refreshAllData = async () => {
    await Promise.all([
      refreshConversations(),
      refreshMessages(),
      refreshMessageStats()
    ]);
  };

  // Handle message composition
  const handleComposeMessage = async () => {
    try {
      if (!isAuthenticated || !currentUser) {
        alert('You must be logged in to send messages');
        return;
      }
      
      if (!composeData.subject || !composeData.content || !composeData.recipientId) {
        alert('Please fill in all required fields');
        return;
      }

      const messageData = {
        subject: composeData.subject,
        content: composeData.content,
        senderId: currentUser.id, // Use authenticated user's ID
        recipientId: parseInt(composeData.recipientId),
        tenantId: composeData.tenantId ? parseInt(composeData.tenantId) : null,
        priority: composeData.priority,
        messageType: composeData.messageType
      };

      console.log('Sending message with data:', messageData);
      const result = await messagesAPI.create(messageData);
      console.log('Message creation result:', result);
      
      // Reset form and close modal
      setComposeData({
        subject: '',
        content: '',
        recipientId: '',
        tenantId: '',
        priority: 'normal',
        messageType: 'general'
      });
      setShowComposeModal(false);
      
      // Refresh data with delay to ensure backend has processed
      console.log('Refreshing data after message creation...');
      setTimeout(async () => {
        await refreshAllData();
        console.log('Data refresh completed');
      }, 1000);
      
      alert('Message sent successfully!');
    } catch (error: any) {
      console.error('Error sending message:', error);
      console.error('Error details:', error.response?.data || error.message);
      alert(`Failed to send message: ${error.response?.data?.message || error.message}`);
    }
  };

  // Handle message deletion
  const handleDeleteMessage = async (messageId: number) => {
    if (window.confirm('Are you sure you want to delete this message?')) {
      try {
        await messagesAPI.delete(messageId);
        await refreshAllData();
        setShowMessageDetail(false);
        setSelectedMessage(null);
        alert('Message deleted successfully!');
      } catch (error) {
        console.error('Error deleting message:', error);
        alert('Failed to delete message. Please try again.');
      }
    }
  };

  // Handle message reply
  const handleReply = (message: any) => {
    setComposeData({
      subject: `Re: ${message.subject}`,
      content: '',
      recipientId: message.sender?.id?.toString() || '',
      tenantId: message.tenant?.id?.toString() || '',
      priority: 'normal',
      messageType: message.messageType || 'general'
    });
    setShowComposeModal(true);
    setShowMessageDetail(false);
  };

  // Handle template usage
  const handleUseTemplate = (template: any) => {
    setComposeData({
      subject: template.subject,
      content: template.content,
      recipientId: '',
      tenantId: '',
      priority: template.priority,
      messageType: template.messageType
    });
    setShowComposeModal(true);
  };

  // Handle quick actions
  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'message-tenant':
        // Filter users to show only tenants
        const tenantUsers = users.filter(user => user.role?.toLowerCase() === 'tenant');
        if (tenantUsers.length === 0) {
          alert('No tenants found. Please ensure tenants are properly registered.');
          return;
        }
        setComposeData({
          subject: '',
          content: '',
          recipientId: '',
          tenantId: '',
          priority: 'normal',
          messageType: 'general'
        });
        setShowComposeModal(true);
        break;
      
      case 'contact-contractor':
        // Filter users to show only contractors
        const contractorUsers = users.filter(user => user.role?.toLowerCase() === 'contractor');
        if (contractorUsers.length === 0) {
          alert('No contractors found. Please ensure contractors are properly registered.');
          return;
        }
        setComposeData({
          subject: 'Contractor Inquiry',
          content: '',
          recipientId: '',
          tenantId: '',
          priority: 'normal',
          messageType: 'maintenance'
        });
        setShowComposeModal(true);
        break;
      
      case 'schedule-call':
        setComposeData({
          subject: 'Schedule a Call',
          content: 'I would like to schedule a call to discuss the following:\n\n[Please provide details about what you\'d like to discuss]\n\nPreferred times:\n- [Time 1]\n- [Time 2]\n- [Time 3]\n\nPlease let me know what works best for you.',
          recipientId: '',
          tenantId: '',
          priority: 'normal',
          messageType: 'general'
        });
        setShowComposeModal(true);
        break;
      
      default:
        break;
    }
  };

  // Handle mark all messages as read
  const handleMarkAllAsRead = async () => {
    if (!currentUser?.id) {
      alert('User not authenticated');
      return;
    }

    try {
      await messagesAPI.markAllRead(currentUser.id);
      await refreshAllData();
      alert('All messages marked as read successfully!');
    } catch (error) {
      console.error('Error marking all messages as read:', error);
      alert('Failed to mark all messages as read. Please try again.');
    }
  };

  // Handle bulk message sending
  const handleBulkMessage = async () => {
    try {
      if (!isAuthenticated || !currentUser) {
        alert('You must be logged in to send messages');
        return;
      }
      
      if (!bulkData.subject || !bulkData.content || bulkData.recipientIds.length === 0) {
        alert('Please fill in all required fields and select at least one recipient');
        return;
      }

      const bulkMessageData = {
        subject: bulkData.subject,
        content: bulkData.content,
        senderId: currentUser.id,
        recipientIds: bulkData.recipientIds,
        tenantId: bulkData.tenantId ? parseInt(bulkData.tenantId) : null,
        priority: bulkData.priority,
        messageType: bulkData.messageType
      };

      console.log('Sending bulk message with data:', bulkMessageData);
      const result = await messagesAPI.sendBulk(bulkMessageData);
      console.log('Bulk message result:', result);
      
      // Reset form and close modal
      setBulkData({
        subject: '',
        content: '',
        recipientIds: [],
        tenantId: '',
        priority: 'normal',
        messageType: 'bulk'
      });
      setShowBulkModal(false);
      
      // Refresh data with delay to ensure backend has processed
      console.log('Refreshing data after bulk message...');
      setTimeout(async () => {
        await refreshAllData();
        console.log('Data refresh completed');
      }, 1000);
      
      alert(`Bulk message sent successfully to ${result.sentCount} recipients!`);
    } catch (error: any) {
      console.error('Error sending bulk message:', error);
      console.error('Error details:', error.response?.data || error.message);
      alert(`Failed to send bulk message: ${error.response?.data?.message || error.message}`);
    }
  };

  // Handle view message
  const handleViewMessage = async (messageId: number) => {
    try {
      const message = await messagesAPI.getById(messageId);
      setSelectedMessage(message);
      setShowMessageDetail(true);
      await refreshAllData(); // Refresh to update read status
    } catch (error) {
      console.error('Error loading message:', error);
      alert('Failed to load message details.');
    }
  };

  // Handle view conversation thread
  const handleViewConversationThread = async (otherUserId: number) => {
    try {
      setConversationThreadLoading(true);
      const threadData = await messagesAPI.getConversationThread(otherUserId);
      setConversationThread(threadData);
      setShowConversationThread(true);
    } catch (error) {
      console.error('Error loading conversation thread:', error);
      alert('Failed to load conversation thread.');
    } finally {
      setConversationThreadLoading(false);
    }
  };

  // Handle mark message as read
  const handleMarkAsRead = async (messageId: number) => {
    try {
      await messagesAPI.markAsRead(messageId);
      await refreshAllData();
      // Update local state if viewing conversation thread
      if (conversationThread) {
        const updatedMessages = conversationThread.Messages.map((msg: any) => 
          msg.Id === messageId ? { ...msg, IsRead: true, ReadAt: new Date().toISOString() } : msg
        );
        setConversationThread({ ...conversationThread, Messages: updatedMessages });
      }
    } catch (error) {
      console.error('Error marking message as read:', error);
      alert('Failed to mark message as read.');
    }
  };

  // Handle mark message as unread
  const handleMarkAsUnread = async (messageId: number) => {
    try {
      await messagesAPI.markAsUnread(messageId);
      await refreshAllData();
      // Update local state if viewing conversation thread
      if (conversationThread) {
        const updatedMessages = conversationThread.Messages.map((msg: any) => 
          msg.Id === messageId ? { ...msg, IsRead: false, ReadAt: null } : msg
        );
        setConversationThread({ ...conversationThread, Messages: updatedMessages });
      }
    } catch (error) {
      console.error('Error marking message as unread:', error);
      alert('Failed to mark message as unread.');
    }
  };

  // Create sample messages for testing (only if no messages exist)
  const createSampleMessages = async () => {
    try {
      if (users.length === 0) {
        alert('Please wait for users to load, then try again.');
        return;
      }

      const sampleMessages = [
        {
          subject: "Welcome to RentManager Pro",
          content: "Welcome to our property management system! We're here to help you with any questions or concerns you may have.",
          senderId: users[0]?.id || 1,
          recipientId: users[1]?.id || 2,
          priority: "normal",
          messageType: "general"
        },
        {
          subject: "Maintenance Request Update",
          content: "Your maintenance request for the leaky faucet has been scheduled for next Tuesday at 2 PM. A technician will contact you 30 minutes before arrival.",
          senderId: users[0]?.id || 1,
          recipientId: users[1]?.id || 2,
          priority: "high",
          messageType: "maintenance"
        },
        {
          subject: "Rent Payment Reminder",
          content: "This is a friendly reminder that your rent payment is due in 3 days. You can pay online through the tenant portal or contact us for other payment options.",
          senderId: users[0]?.id || 1,
          recipientId: users[1]?.id || 2,
          priority: "normal",
          messageType: "payment"
        }
      ];

      for (const messageData of sampleMessages) {
        await messagesAPI.create(messageData);
      }

      await refreshAllData();
      alert('Sample messages created successfully!');
    } catch (error) {
      console.error('Error creating sample messages:', error);
      alert('Failed to create sample messages. Please try again.');
    }
  };

  // Pagination handlers
  const handleConversationsPageChange = (page: number) => {
    setConversationsPage(page);
  };

  const handleConversationsPageSizeChange = (pageSize: number) => {
    setConversationsPageSize(pageSize);
    setConversationsPage(1); // Reset to first page when changing page size
  };

  const handleMessagesPageChange = (page: number) => {
    setMessagesPage(page);
  };

  const handleMessagesPageSizeChange = (pageSize: number) => {
    setMessagesPageSize(pageSize);
    setMessagesPage(1); // Reset to first page when changing page size
  };

  // Fallback conversations data when API fails or returns empty data
  const fallbackConversations = [
    {
      id: 1,
      contact: 'John Smith',
      type: 'Tenant',
      property: '123 Main St - Unit 1A',
      lastMessage: 'Thank you for fixing the leaky faucet so quickly!',
      lastMessageTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toLocaleString(),
      unreadCount: 0,
      status: 'read',
      avatar: 'JS',
      priority: 'normal',
    },
    {
      id: 2,
      contact: 'Sarah Johnson',
      type: 'Tenant',
      property: '456 Oak Ave - Unit 2B',
      lastMessage: 'When will the maintenance team be available?',
      lastMessageTime: new Date(Date.now() - 4 * 60 * 60 * 1000).toLocaleString(),
      unreadCount: 1,
      status: 'unread',
      avatar: 'SJ',
      priority: 'high',
    },
    {
      id: 3,
      contact: 'Mike Wilson',
      type: 'Contractor',
      property: 'General',
      lastMessage: 'The electrical work is complete. Please review.',
      lastMessageTime: new Date(Date.now() - 6 * 60 * 60 * 1000).toLocaleString(),
      unreadCount: 0,
      status: 'read',
      avatar: 'MW',
      priority: 'normal',
    },
    {
      id: 4,
      contact: 'Lisa Brown',
      type: 'Tenant',
      property: '789 Pine St - Unit 3C',
      lastMessage: 'I have a question about my lease renewal.',
      lastMessageTime: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(),
      unreadCount: 2,
      status: 'unread',
      avatar: 'LB',
      priority: 'medium',
    },
    {
      id: 5,
      contact: 'David Lee',
      type: 'PropertyManager',
      property: 'General',
      lastMessage: 'Monthly property inspection scheduled for next week.',
      lastMessageTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleString(),
      unreadCount: 0,
      status: 'read',
      avatar: 'DL',
      priority: 'normal',
    }
  ];

  // Process conversations data from API or use fallback
  const hasValidConversations = (conversationsData as any)?.conversations?.length > 0;
  
  const allConversations = hasValidConversations 
    ? (conversationsData as any).conversations.map((conv: any) => ({
        id: conv.lastMessage?.id || conv.LastMessage?.Id || Math.random(),
        contact: conv.otherUser?.name || conv.OtherUser?.Name || conv.sender?.name || conv.Sender?.Name || 'Unknown',
        type: conv.otherUser?.role || conv.OtherUser?.Role || conv.sender?.role || conv.Sender?.Role || 'Tenant',
        property: conv.tenant?.name || conv.Tenant?.Name ? `${conv.tenant?.name || conv.Tenant?.Name} - Unit ${conv.tenant?.id || conv.Tenant?.Id}` : 'General',
        lastMessage: conv.lastMessage?.content || conv.LastMessage?.Content || 'No messages yet',
        lastMessageTime: conv.lastMessage?.createdAt || conv.LastMessage?.CreatedAt ? new Date(conv.lastMessage?.createdAt || conv.LastMessage?.CreatedAt).toLocaleString() : 'Unknown',
        unreadCount: conv.unreadCount || conv.UnreadCount || 0,
        status: (conv.lastMessage?.isRead || conv.LastMessage?.IsRead) ? 'read' : 'unread',
        avatar: (conv.otherUser?.name || conv.OtherUser?.Name || conv.sender?.name || conv.Sender?.Name || 'U').substring(0, 2).toUpperCase(),
        priority: conv.lastMessage?.priority || conv.LastMessage?.Priority || 'medium',
      }))
    : fallbackConversations;

  // Helper functions (moved to top to avoid hoisting issues)
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'completed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Tenant':
        return UserIcon;
      case 'Contractor':
        return BuildingOfficeIcon;
      case 'Maintenance':
        return WrenchScrewdriverIcon;
      case 'Admin':
        return BuildingOfficeIcon;
      case 'PropertyManager':
        return BuildingOfficeIcon;
      default:
        return UserIcon;
    }
  };

  const getConversationTypeColor = (type: string) => {
    switch (type) {
      case 'general':
        return 'bg-blue-100 text-blue-800';
      case 'maintenance':
        return 'bg-orange-100 text-orange-800';
      case 'payment':
        return 'bg-green-100 text-green-800';
      case 'lease':
        return 'bg-purple-100 text-purple-800';
      case 'bulk':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Debug logging to help troubleshoot
  console.log('Conversations Data:', conversationsData);
  console.log('All Conversations:', allConversations);
  console.log('Message Stats Data:', messageStatsData);

  // Don't render if user is not authenticated
  if (!isAuthenticated || !currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Authentication Required</h2>
          <p className="text-gray-600">Please log in to access the Messages module.</p>
          <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h3 className="font-semibold text-yellow-800">Debug Info:</h3>
            <p>Is Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
            <p>Current User: {currentUser ? 'Present' : 'Not Present'}</p>
            <p>User ID: {currentUser?.id || 'None'}</p>
            <p>User Role: {currentUser?.role || 'None'}</p>
          </div>
        </div>
      </div>
    );
  }

  // Filter conversations based on search and filter criteria
  const conversations = allConversations.filter((conv: any) => {
    const matchesSearch = searchTerm === '' || 
      conv.contact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.property.toLowerCase().includes(searchTerm.toLowerCase()) ||
      conv.lastMessage.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'all' || conv.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  // Fallback message statistics
  const fallbackMessageStats = [
    { 
      label: 'Total Messages', 
      value: '24', 
      color: 'text-blue-600' 
    },
    { 
      label: 'Unread Messages', 
      value: '3', 
      color: 'text-red-600' 
    },
    { 
      label: 'This Month', 
      value: '18', 
      color: 'text-green-600' 
    },
    { 
      label: 'Read Rate', 
      value: '87.5%', 
      color: 'text-purple-600' 
    },
  ];

  // Process message statistics from API or use fallback
  const hasValidStats = messageStatsData && (
    ((messageStatsData as any).TotalMessages > 0) || 
    ((messageStatsData as any).totalMessages > 0) ||
    ((messageStatsData as any).UnreadMessages > 0) ||
    ((messageStatsData as any).unreadMessages > 0)
  );

  const hasValidMessages = messagesData?.messages && messagesData.messages.length > 0;

  const messageStats = hasValidStats ? [
    { 
      label: 'Total Messages', 
      value: ((messageStatsData as any).TotalMessages || (messageStatsData as any).totalMessages || 0).toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Unread Messages', 
      value: ((messageStatsData as any).UnreadMessages || (messageStatsData as any).unreadMessages || 0).toString(), 
      color: 'text-red-600' 
    },
    { 
      label: 'This Month', 
      value: ((messageStatsData as any).MessagesThisMonth || (messageStatsData as any).messagesThisMonth || 0).toString(), 
      color: 'text-green-600' 
    },
    { 
      label: 'Read Rate', 
      value: `${((messageStatsData as any).ReadRate || (messageStatsData as any).readRate || 0).toFixed(1)}%`, 
      color: 'text-purple-600' 
    },
  ] : hasValidMessages ? [
    // Fallback: calculate from messages data
    { 
      label: 'Total Messages', 
      value: (messagesData.messages as any[]).length.toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Unread Messages', 
      value: (messagesData.messages as any[]).filter((m: any) => !m.isRead).length.toString(), 
      color: 'text-red-600' 
    },
    { 
      label: 'This Month', 
      value: (messagesData.messages as any[]).filter((m: any) => {
        const messageDate = new Date(m.createdAt);
        const now = new Date();
        return messageDate.getMonth() === now.getMonth() && messageDate.getFullYear() === now.getFullYear();
      }).length.toString(), 
      color: 'text-green-600' 
    },
    { 
      label: 'Read Rate', 
      value: `${((messagesData.messages as any[]).filter((m: any) => m.isRead).length / Math.max((messagesData.messages as any[]).length, 1) * 100).toFixed(1)}%`, 
      color: 'text-purple-600' 
    },
  ] : fallbackMessageStats;

  // Debug logging for processed statistics
  console.log('Processed Message Stats:', messageStats);

  // Fallback conversation types
  const fallbackConversationTypes = [
    { name: 'General', count: 8, color: 'bg-blue-100 text-blue-800' },
    { name: 'Maintenance', count: 6, color: 'bg-orange-100 text-orange-800' },
    { name: 'Payment', count: 4, color: 'bg-green-100 text-green-800' },
    { name: 'Lease', count: 3, color: 'bg-purple-100 text-purple-800' },
    { name: 'Bulk', count: 3, color: 'bg-gray-100 text-gray-800' }
  ];

  // Fallback recent activity
  const fallbackRecentActivity = [
    {
      id: 1,
      action: 'received',
      message: 'New message from John Smith',
      subject: 'Thank you for fixing the leaky faucet so quickly!',
      time: new Date(Date.now() - 2 * 60 * 60 * 1000).toLocaleString(),
      priority: 'normal',
      messageType: 'maintenance',
      isRead: true,
      icon: EnvelopeIcon,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      id: 2,
      action: 'sent',
      message: 'Message sent to Sarah Johnson',
      subject: 'Maintenance team will be available tomorrow',
      time: new Date(Date.now() - 4 * 60 * 60 * 1000).toLocaleString(),
      priority: 'high',
      messageType: 'maintenance',
      isRead: true,
      icon: CheckIcon,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      id: 3,
      action: 'received',
      message: 'New message from Mike Wilson',
      subject: 'The electrical work is complete. Please review.',
      time: new Date(Date.now() - 6 * 60 * 60 * 1000).toLocaleString(),
      priority: 'normal',
      messageType: 'maintenance',
      isRead: false,
      icon: EnvelopeIcon,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      id: 4,
      action: 'sent',
      message: 'Message sent to Lisa Brown',
      subject: 'Lease renewal options available',
      time: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(),
      priority: 'medium',
      messageType: 'lease',
      isRead: true,
      icon: CheckIcon,
      iconColor: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      id: 5,
      action: 'received',
      message: 'New message from David Lee',
      subject: 'Monthly property inspection scheduled for next week.',
      time: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toLocaleString(),
      priority: 'normal',
      messageType: 'general',
      isRead: true,
      icon: EnvelopeIcon,
      iconColor: 'text-blue-600',
      bgColor: 'bg-blue-100'
    }
  ];

  // Process conversation types from API data or use fallback
  const hasValidConversationTypes = ((messageStatsData as any)?.MessagesByType || (messageStatsData as any)?.messagesByType || []).length > 0;
  
  const conversationTypes = hasValidConversationTypes
    ? ((messageStatsData as any).MessagesByType || (messageStatsData as any).messagesByType || []).map((type: any) => ({
        name: type.Type || type.type,
        count: type.Count || type.count,
        color: getConversationTypeColor(type.Type || type.type),
      }))
    : fallbackConversationTypes;

  // Process recent activity from messages data or use fallback
  const hasValidRecentActivity = (messagesData as any)?.messages && messagesData.messages.length > 0;
  
  const recentActivity = hasValidRecentActivity
    ? (messagesData as any).messages.slice(0, 5).map((message: any) => {
        const isSent = message.sender?.id === currentUser?.id;
        const action = isSent ? 'sent' : 'received';
        const otherUser = isSent ? message.recipient : message.sender;
        
        return {
          id: message.id,
          action: action,
          message: isSent 
            ? `Message sent to ${otherUser?.name || 'Unknown'}`
            : `New message from ${otherUser?.name || 'Unknown'}`,
          subject: message.subject,
          time: new Date(message.createdAt).toLocaleString(),
          priority: message.priority,
          messageType: message.messageType,
          isRead: message.isRead,
          icon: isSent ? CheckIcon : EnvelopeIcon,
          iconColor: isSent ? 'text-green-600' : 'text-blue-600',
          bgColor: isSent ? 'bg-green-100' : 'bg-blue-100'
        };
      })
    : fallbackRecentActivity;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
          <p className="text-gray-600">Communicate with tenants, contractors, and stakeholders</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm text-gray-500">Last updated</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button
            onClick={() => setShowBulkModal(true)}
            className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all"
            title="Send bulk message"
          >
            <EnvelopeIcon className="w-5 h-5" />
          </button>
          <button
            onClick={handleMarkAllAsRead}
            className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all"
            title="Mark all messages as read"
          >
            <CheckIcon className="w-5 h-5" />
          </button>
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="p-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all"
            title="Toggle debug info"
          >
            <ExclamationTriangleIcon className="w-5 h-5" />
          </button>
          <button
            onClick={refreshAllData}
            disabled={conversationsLoading || messagesLoading || statsLoading}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh all data"
          >
            <ArrowPathIcon className={`w-5 h-5 ${(conversationsLoading || messagesLoading || statsLoading) ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Debug Panel */}
      {showDebug && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">Debug Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h4 className="font-medium text-yellow-700">API Data:</h4>
              <p>Conversations: {conversationsData ? 'Loaded' : 'Not loaded'}</p>
              <p>Messages: {messagesData ? 'Loaded' : 'Not loaded'}</p>
              <p>Stats: {messageStatsData ? 'Loaded' : 'Not loaded'}</p>
              <p>Users: {users.length} loaded</p>
              <p>Tenants: {tenants.length} loaded</p>
            </div>
            <div>
              <h4 className="font-medium text-yellow-700">Processed Data:</h4>
              <p>All Conversations: {allConversations.length}</p>
              <p>Filtered Conversations: {conversations.length}</p>
              <p>Current User: {currentUser ? `${currentUser.email} (ID: ${currentUser.id})` : 'Not set'}</p>
              <p>User Role: {currentUser?.role || 'None'}</p>
              <p>Is Admin: {currentUser?.role === 'admin' || currentUser?.role === 'Admin' ? 'Yes' : 'No'}</p>
              <p>Is Authenticated: {isAuthenticated ? 'Yes' : 'No'}</p>
              <p>Conversations Page: {conversationsPage} / {conversationsData?.pagination?.totalPages || 1}</p>
              <p>Page Size: {conversationsPageSize} (Change in search bar above)</p>
            </div>
          </div>
          <div className="mt-2">
            <h4 className="font-medium text-yellow-700">Raw Conversations Data:</h4>
            <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-32">
              {JSON.stringify(conversationsData, null, 2)}
            </pre>
          </div>
          <div className="mt-2">
            <h4 className="font-medium text-yellow-700">Raw Statistics Data:</h4>
            <pre className="text-xs bg-white p-2 rounded border overflow-auto max-h-32">
              {JSON.stringify(messageStatsData, null, 2)}
            </pre>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={refreshAllData}
              className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
            >
              Force Refresh All
            </button>
            <button
              onClick={refreshConversations}
              className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
            >
              Refresh Conversations Only
            </button>
            <button
              onClick={createSampleMessages}
              className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700"
            >
              Create Sample Messages
            </button>
            <button
              onClick={refreshMessageStats}
              className="px-3 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700"
            >
              Test Statistics API
            </button>
          </div>
        </div>
      )}

      {/* Message Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsLoading ? (
          // Loading skeleton for message stats
          [...Array(4)].map((_, index) => (
            <div key={index} className="card animate-pulse">
              <div className="text-center">
                <div className="h-8 bg-gray-300 rounded w-16 mx-auto mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto"></div>
              </div>
            </div>
          ))
        ) : statsError ? (
          <div className="col-span-full">
            <ErrorMessage 
              message="Failed to load message statistics" 
              onRetry={refreshMessageStats}
            />
          </div>
        ) : (
          messageStats.map((stat) => (
            <div key={stat.label} className="card">
              <div className="text-center">
                <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-sm text-gray-600">{stat.label}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          <option value="all">All Types</option>
          <option value="Tenant">Tenant</option>
          <option value="Contractor">Contractor</option>
          <option value="Admin">Admin</option>
          <option value="PropertyManager">Property Manager</option>
        </select>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
          <ClockIcon className="w-5 h-5" />
          All Time
        </button>
        
        {/* Page Size Selector */}
        <div className="flex items-center gap-2">
          <label htmlFor="page-size-selector" className="text-sm text-gray-600 whitespace-nowrap">
            Show:
          </label>
          <select
            id="page-size-selector"
            value={conversationsPageSize}
            onChange={(e) => handleConversationsPageSizeChange(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </div>
        
        <button 
          onClick={() => setShowComposeModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          New Message
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversations List */}
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Conversations</h2>
            
            {conversationsLoading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, index) => (
                  <div key={index} className="border border-gray-200 rounded-lg p-4 animate-pulse">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div className="h-4 bg-gray-300 rounded w-32"></div>
                          <div className="h-6 bg-gray-300 rounded-full w-16"></div>
                        </div>
                        <div className="h-3 bg-gray-200 rounded w-48 mb-1"></div>
                        <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-24"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : conversationsError ? (
              <ErrorMessage 
                message="Failed to load conversations" 
                onRetry={refreshConversations}
              />
            ) : conversations.length === 0 ? (
              <div className="text-center py-12">
                <ChatBubbleLeftRightIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No conversations yet</h3>
                <p className="text-gray-600 mb-6">Start a conversation by sending your first message</p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setShowComposeModal(true)}
                    className="btn-primary flex items-center gap-2"
                  >
                    <PlusIcon className="w-5 h-5" />
                    Send First Message
                  </button>
                  <button
                    onClick={createSampleMessages}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center gap-2"
                  >
                    <ChatBubbleLeftRightIcon className="w-5 h-5" />
                    Create Sample Messages
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {conversations.map((conversation: any) => {
                const TypeIcon = getTypeIcon(conversation.type);
                return (
                  <div key={conversation.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-blue-600 font-semibold text-lg">{conversation.avatar}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-gray-900">{conversation.contact}</h3>
                            <div className="flex items-center gap-1">
                              <TypeIcon className="w-4 h-4 text-gray-400" />
                              <span className="text-xs text-gray-500">{conversation.type}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(conversation.priority)}`}>
                              {conversation.priority}
                            </span>
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(conversation.status)}`}>
                              {conversation.status}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{conversation.property}</p>
                        <p className="text-sm text-gray-900 mb-2 line-clamp-2">{conversation.lastMessage}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            {conversation.lastMessageTime}
                          </span>
                          <div className="flex items-center gap-2">
                            {conversation.unreadCount > 0 && (
                              <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                                {conversation.unreadCount}
                              </span>
                            )}
                            <button 
                              onClick={() => handleViewMessage(conversation.id)}
                              className="p-1 text-gray-400 hover:text-gray-600"
                              title="View Message"
                            >
                              <EyeIcon className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleViewConversationThread(conversation.otherUserId || conversation.id)}
                              className="p-1 text-gray-400 hover:text-gray-600"
                              title="View Conversation Thread"
                            >
                              <ChatBubbleLeftRightIcon className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleReply(conversation)}
                              className="p-1 text-gray-400 hover:text-gray-600"
                              title="Reply"
                            >
                              <ArrowUturnLeftIcon className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              </div>
            )}
            
            {/* Conversations Pagination */}
            {conversations.length > 0 && conversationsData?.pagination && (
              <Pagination
                currentPage={conversationsData.pagination.currentPage}
                totalPages={conversationsData.pagination.totalPages}
                totalCount={conversationsData.pagination.totalCount}
                pageSize={conversationsData.pagination.pageSize}
                onPageChange={handleConversationsPageChange}
                onPageSizeChange={handleConversationsPageSizeChange}
                showPageSizeSelector={false}
                pageSizeOptions={[10, 20, 50]}
              />
            )}
          </div>
        </div>

        {/* Conversation Types Overview */}
        <div>
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Conversation Types</h2>
            
            {statsLoading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg animate-pulse">
                    <div className="h-4 bg-gray-300 rounded w-24"></div>
                    <div className="h-6 bg-gray-300 rounded-full w-8"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {conversationTypes.map((type: any) => (
                  <div key={type.name} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <span className="text-sm text-gray-700">{type.name}</span>
                    <span className={`px-2 py-1 text-xs rounded-full ${type.color}`}>
                      {type.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="card mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
            <div className="space-y-3">
              <button 
                onClick={() => handleQuickAction('message-tenant')}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <UserIcon className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-700">Message Tenant</span>
              </button>
              <button 
                onClick={() => handleQuickAction('contact-contractor')}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <BuildingOfficeIcon className="w-5 h-5 text-green-600" />
                <span className="text-sm text-gray-700">Contact Contractor</span>
              </button>
              <button 
                onClick={() => handleQuickAction('schedule-call')}
                className="w-full flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <PhoneIcon className="w-5 h-5 text-purple-600" />
                <span className="text-sm text-gray-700">Schedule Call</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Message Templates */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Message Templates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {messageTemplates.map((template) => (
            <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
              <h3 className="font-medium text-gray-900 mb-2">{template.name}</h3>
              <p className="text-sm text-gray-600 mb-3">{template.description}</p>
              <div className="flex items-center justify-between">
                <span className={`px-2 py-1 text-xs rounded-full ${getConversationTypeColor(template.messageType)}`}>
                  {template.messageType}
                </span>
                <button 
                  onClick={() => handleUseTemplate(template)}
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  Use Template
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {messagesLoading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg animate-pulse">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-300 rounded w-3/4 mb-1"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : recentActivity.length === 0 ? (
          <div className="text-center py-8">
            <EnvelopeIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No recent activity</p>
            <p className="text-sm text-gray-400">Send or receive messages to see activity here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivity.map((activity: any) => {
              const IconComponent = activity.icon;
              return (
                <div 
                  key={activity.id} 
                  className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => handleViewMessage(activity.id)}
                >
                  <div className={`w-8 h-8 ${activity.bgColor} rounded-full flex items-center justify-center`}>
                    <IconComponent className={`w-4 h-4 ${activity.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 truncate">{activity.message}</p>
                    <p className="text-xs text-gray-500 truncate">{activity.subject}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-xs text-gray-500">{activity.time}</p>
                      <span className={`px-1.5 py-0.5 text-xs rounded-full ${getPriorityColor(activity.priority)}`}>
                        {activity.priority}
                      </span>
                      {!activity.isRead && activity.action === 'received' && (
                        <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compose Message Modal */}
      {showComposeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Compose Message</h2>
              <button
                onClick={() => setShowComposeModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  value={composeData.subject}
                  onChange={(e) => setComposeData({...composeData, subject: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter message subject"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient *
                </label>
                <select
                  value={composeData.recipientId}
                  onChange={(e) => setComposeData({...composeData, recipientId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select recipient</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.fullName || `${user.firstName} ${user.lastName}`} ({user.role})
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Related Tenant (Optional)
                </label>
                <select
                  value={composeData.tenantId}
                  onChange={(e) => setComposeData({...composeData, tenantId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select tenant (optional)</option>
                  {tenants.map(tenant => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.fullName || `${tenant.firstName} ${tenant.lastName}`}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={composeData.priority}
                    onChange={(e) => setComposeData({...composeData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message Type
                  </label>
                  <select
                    value={composeData.messageType}
                    onChange={(e) => setComposeData({...composeData, messageType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="general">General</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="payment">Payment</option>
                    <option value="lease">Lease</option>
                    <option value="bulk">Bulk</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message Content *
                </label>
                <textarea
                  value={composeData.content}
                  onChange={(e) => setComposeData({...composeData, content: e.target.value})}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your message content"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowComposeModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleComposeMessage}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <PaperAirplaneIcon className="w-4 h-4" />
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Detail Modal */}
      {showMessageDetail && selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Message Details</h2>
              <button
                onClick={() => setShowMessageDetail(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">{selectedMessage.subject}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span><strong>From:</strong> {selectedMessage.sender?.name || 'Unknown'}</span>
                  <span><strong>To:</strong> {selectedMessage.recipient?.name || 'Unknown'}</span>
                  <span><strong>Date:</strong> {new Date(selectedMessage.createdAt).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(selectedMessage.priority)}`}>
                    {selectedMessage.priority}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${getConversationTypeColor(selectedMessage.messageType)}`}>
                    {selectedMessage.messageType}
                  </span>
                  {selectedMessage.tenant && (
                    <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                      Tenant: {selectedMessage.tenant.name}
                    </span>
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">Message Content:</h4>
                <p className="text-gray-700 whitespace-pre-wrap">{selectedMessage.content}</p>
              </div>
              
              {selectedMessage.readAt && (
                <div className="text-sm text-gray-600">
                  <strong>Read at:</strong> {new Date(selectedMessage.readAt).toLocaleString()}
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-center mt-6">
              <div className="flex gap-2">
                {selectedMessage.recipient?.id === currentUser?.id && (
                  <>
                    {!selectedMessage.isRead ? (
                      <button
                        onClick={() => handleMarkAsRead(selectedMessage.id)}
                        className="px-3 py-1 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition-colors flex items-center gap-1 text-sm"
                      >
                        <CheckIcon className="w-4 h-4" />
                        Mark as Read
                      </button>
                    ) : (
                      <button
                        onClick={() => handleMarkAsUnread(selectedMessage.id)}
                        className="px-3 py-1 text-orange-600 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors flex items-center gap-1 text-sm"
                      >
                        <EyeIcon className="w-4 h-4" />
                        Mark as Unread
                      </button>
                    )}
                  </>
                )}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => handleReply(selectedMessage)}
                  className="px-4 py-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-2"
                >
                  <ArrowUturnLeftIcon className="w-4 h-4" />
                  Reply
                </button>
                <button
                  onClick={() => handleDeleteMessage(selectedMessage.id)}
                  className="px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2"
                >
                  <TrashIcon className="w-4 h-4" />
                  Delete
                </button>
                <button
                  onClick={() => setShowMessageDetail(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Message Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Send Bulk Message</h2>
              <button
                onClick={() => setShowBulkModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject *
                </label>
                <input
                  type="text"
                  value={bulkData.subject}
                  onChange={(e) => setBulkData({...bulkData, subject: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter message subject"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipients *
                </label>
                <div className="border border-gray-300 rounded-lg p-3 max-h-40 overflow-y-auto">
                  {users.map(user => (
                    <label key={user.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded">
                      <input
                        type="checkbox"
                        checked={bulkData.recipientIds.includes(user.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setBulkData({
                              ...bulkData,
                              recipientIds: [...bulkData.recipientIds, user.id]
                            });
                          } else {
                            setBulkData({
                              ...bulkData,
                              recipientIds: bulkData.recipientIds.filter(id => id !== user.id)
                            });
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">
                        {user.fullName || `${user.firstName} ${user.lastName}`} ({user.role})
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Selected: {bulkData.recipientIds.length} recipients
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Related Tenant (Optional)
                </label>
                <select
                  value={bulkData.tenantId}
                  onChange={(e) => setBulkData({...bulkData, tenantId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select tenant (optional)</option>
                  {tenants.map(tenant => (
                    <option key={tenant.id} value={tenant.id}>
                      {tenant.fullName || `${tenant.firstName} ${tenant.lastName}`}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={bulkData.priority}
                    onChange={(e) => setBulkData({...bulkData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Message Type
                  </label>
                  <select
                    value={bulkData.messageType}
                    onChange={(e) => setBulkData({...bulkData, messageType: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="bulk">Bulk</option>
                    <option value="general">General</option>
                    <option value="maintenance">Maintenance</option>
                    <option value="payment">Payment</option>
                    <option value="lease">Lease</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message Content *
                </label>
                <textarea
                  value={bulkData.content}
                  onChange={(e) => setBulkData({...bulkData, content: e.target.value})}
                  rows={6}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your message content"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowBulkModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkMessage}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center gap-2"
              >
                <EnvelopeIcon className="w-4 h-4" />
                Send to {bulkData.recipientIds.length} Recipients
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Conversation Thread Modal */}
      {showConversationThread && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Conversation Thread</h2>
              <button
                onClick={() => setShowConversationThread(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            {conversationThreadLoading ? (
              <div className="flex items-center justify-center py-12">
                <LoadingSpinner />
              </div>
            ) : conversationThread && conversationThread.Messages ? (
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">Conversation Summary</h3>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Total Messages:</span>
                      <span className="ml-2 font-medium">{conversationThread.TotalMessages}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Unread:</span>
                      <span className="ml-2 font-medium text-red-600">{conversationThread.UnreadCount}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Other User ID:</span>
                      <span className="ml-2 font-medium">{conversationThread.OtherUserId}</span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {conversationThread.Messages.map((message: any) => (
                    <div 
                      key={message.Id} 
                      className={`border rounded-lg p-4 ${
                        message.IsFromCurrentUser 
                          ? 'bg-blue-50 border-blue-200 ml-8' 
                          : 'bg-gray-50 border-gray-200 mr-8'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">
                            {message.Sender?.Name || 'Unknown'}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({message.Sender?.Role || 'Unknown'})
                          </span>
                          {message.IsFromCurrentUser && (
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {new Date(message.CreatedAt).toLocaleString()}
                          </span>
                          {!message.IsRead && !message.IsFromCurrentUser && (
                            <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                          )}
                        </div>
                      </div>
                      
                      <div className="mb-3">
                        <h4 className="font-medium text-gray-900 mb-1">{message.Subject}</h4>
                        <p className="text-gray-700 whitespace-pre-wrap">{message.Content}</p>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(message.Priority)}`}>
                            {message.Priority}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getConversationTypeColor(message.MessageType)}`}>
                            {message.MessageType}
                          </span>
                          {message.Tenant && (
                            <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                              Tenant: {message.Tenant.Name}
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {message.Recipient?.Id === currentUser?.id && (
                            <>
                              {!message.IsRead ? (
                                <button
                                  onClick={() => handleMarkAsRead(message.Id)}
                                  className="p-1 text-green-600 hover:text-green-700"
                                  title="Mark as Read"
                                >
                                  <CheckIcon className="w-4 h-4" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleMarkAsUnread(message.Id)}
                                  className="p-1 text-orange-600 hover:text-orange-700"
                                  title="Mark as Unread"
                                >
                                  <EyeIcon className="w-4 h-4" />
                                </button>
                              )}
                            </>
                          )}
                          <button
                            onClick={() => handleReply(message)}
                            className="p-1 text-blue-600 hover:text-blue-700"
                            title="Reply"
                          >
                            <ArrowUturnLeftIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <ChatBubbleLeftRightIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No conversation found</h3>
                <p className="text-gray-600">Unable to load conversation thread.</p>
              </div>
            )}
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowConversationThread(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Messages;
