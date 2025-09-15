import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  UserIcon,
  BuildingOfficeIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  CheckIcon,
  ArrowPathIcon,
  CurrencyDollarIcon,
  WrenchScrewdriverIcon,
  DocumentDuplicateIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useApi } from '../hooks/useApi';
import { calendarAPI } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Calendar: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [showDateFilter, setShowDateFilter] = useState(false);
  const dateFilterRef = useRef<HTMLDivElement>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [eventsPerPage, setEventsPerPage] = useState(6);
  
  // Upcoming events pagination state
  const [upcomingCurrentPage, setUpcomingCurrentPage] = useState(1);
  const [upcomingEventsPerPage, setUpcomingEventsPerPage] = useState(3);
  
  // Local data store for when API is not available
  const [localEvents, setLocalEvents] = useState<any[]>([]);
  
  // Modal states
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  const [showViewEventModal, setShowViewEventModal] = useState(false);
  const [showEditEventModal, setShowEditEventModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  
  // Event form data
  const [eventFormData, setEventFormData] = useState({
    title: '',
    type: 'Meeting',
    date: new Date().toISOString().split('T')[0],
    time: '09:00',
    duration: '1 hour',
    location: '',
    assignedTo: '',
    priority: 'medium',
    description: ''
  });

  // Memoized API calls to prevent infinite loops with caching
  const getEvents = useCallback(() => {
    const startDate = dateRange.startDate || undefined;
    const endDate = dateRange.endDate || undefined;
    return calendarAPI.getEvents(startDate, endDate);
  }, [dateRange.startDate, dateRange.endDate]);
  
  const getUpcomingEvents = useCallback(() => calendarAPI.getUpcoming(7), []);
  const getCalendarStats = useCallback(() => calendarAPI.getStatistics(), []);

  // API calls with optimized execution
  const [eventsState, refreshEvents] = useApi(getEvents, { 
    immediate: true,
    cache: true,
    cacheTime: 30000 // 30 seconds cache
  });
  const [upcomingEventsState, refreshUpcomingEvents] = useApi(getUpcomingEvents, { 
    immediate: true,
    cache: true,
    cacheTime: 60000 // 1 minute cache
  });
  const [calendarStatsState, refreshCalendarStats] = useApi(getCalendarStats, { 
    immediate: true,
    cache: true,
    cacheTime: 120000 // 2 minutes cache
  });

  const { data: eventsData, loading: eventsLoading, error: eventsError } = eventsState;
  const { data: upcomingEventsData, loading: upcomingLoading, error: upcomingError } = upcomingEventsState;
  const { data: calendarStatsData, loading: statsLoading, error: statsError } = calendarStatsState;

  // Helper functions - defined early to avoid hoisting issues
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Lease':
        return DocumentDuplicateIcon;
      case 'Payment':
        return CurrencyDollarIcon;
      case 'Maintenance':
        return WrenchScrewdriverIcon;
      case 'Inspection':
        return BuildingOfficeIcon;
      case 'Meeting':
        return UserIcon;
      case 'Move-in':
        return UserIcon;
      case 'Administrative':
        return CalendarIcon;
      default:
        return CalendarIcon;
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'Lease':
        return 'bg-yellow-100 text-yellow-800';
      case 'Payment':
        return 'bg-green-100 text-green-800';
      case 'Maintenance':
        return 'bg-blue-100 text-blue-800';
      case 'Inspection':
        return 'bg-purple-100 text-purple-800';
      case 'Meeting':
        return 'bg-orange-100 text-orange-800';
      case 'Move-in':
        return 'bg-indigo-100 text-indigo-800';
      case 'Administrative':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-orange-100 text-orange-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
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

  // Load local events from localStorage on component mount
  useEffect(() => {
    const savedEvents = localStorage.getItem('calendarEvents');
    if (savedEvents) {
      try {
        setLocalEvents(JSON.parse(savedEvents));
      } catch (error) {
        console.error('Error loading local events:', error);
      }
    }
  }, []);

  // Handle click outside to close date filter
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dateFilterRef.current && !dateFilterRef.current.contains(event.target as Node)) {
        setShowDateFilter(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Refresh all data with retry mechanism
  const refreshAllData = async (retryCount = 0) => {
    try {
      await Promise.all([
        refreshEvents(),
        refreshUpcomingEvents(),
        refreshCalendarStats()
      ]);
    } catch (error) {
      console.error('Error refreshing data:', error);
      if (retryCount < 3) {
        // Retry after 2 seconds
        setTimeout(() => refreshAllData(retryCount + 1), 2000);
      } else {
        console.error('Failed to refresh data after 3 retries');
      }
    }
  };

  // Handle add event
  const handleAddEvent = async () => {
    try {
      const eventData = {
        Title: eventFormData.title,
        Type: eventFormData.type,
        Date: new Date(eventFormData.date + 'T' + eventFormData.time),
        Time: eventFormData.time,
        Duration: eventFormData.duration,
        Location: eventFormData.location,
        AssignedTo: eventFormData.assignedTo,
        Priority: eventFormData.priority,
        Description: eventFormData.description
      };
      
      // Try API first, fallback to local storage
      try {
        await calendarAPI.createEvent(eventData);
        await refreshAllData();
        alert('Event created successfully!');
      } catch (apiError) {
        console.error('API Error:', apiError);
        // API failed, save to local storage
        const newEvent = {
          id: `local-${Date.now()}`,
          title: eventFormData.title,
          type: eventFormData.type,
          date: eventFormData.date,
          time: eventFormData.time,
          duration: eventFormData.duration,
          location: eventFormData.location,
          assignedTo: eventFormData.assignedTo,
          status: 'scheduled',
          priority: eventFormData.priority,
          description: eventFormData.description,
          color: getEventTypeColor(eventFormData.type),
          icon: getTypeIcon(eventFormData.type)
        };
        
        const updatedLocalEvents = [...localEvents, newEvent];
        setLocalEvents(updatedLocalEvents);
        localStorage.setItem('calendarEvents', JSON.stringify(updatedLocalEvents));
        alert('Event created and saved locally!');
      }
      
      // Reset form and close modal
      setEventFormData({
        title: '',
        type: 'Meeting',
        date: new Date().toISOString().split('T')[0],
        time: '09:00',
        duration: '1 hour',
        location: '',
        assignedTo: '',
        priority: 'medium',
        description: ''
      });
      setShowAddEventModal(false);
      
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Failed to create event. Please try again.');
    }
  };

  // Handle view event
  const handleViewEvent = async (eventId: string) => {
    try {
      const event = await calendarAPI.getEvent(eventId);
      setSelectedEvent(event);
      setShowViewEventModal(true);
    } catch (error) {
      console.error('Error loading event:', error);
      alert('Failed to load event details.');
    }
  };

  // Handle edit event
  const handleEditEvent = async (eventId: string) => {
    try {
      const event = await calendarAPI.getEvent(eventId);
      setSelectedEvent(event);
      
      // Populate form with existing data
      setEventFormData({
        title: event.Title || '',
        type: event.Type || 'Meeting',
        date: new Date(event.Date).toISOString().split('T')[0],
        time: event.Time || '09:00',
        duration: event.Duration || '1 hour',
        location: event.Location || '',
        assignedTo: event.AssignedTo || '',
        priority: event.Priority || 'medium',
        description: event.Description || ''
      });
      
      setShowEditEventModal(true);
    } catch (error) {
      console.error('Error loading event for edit:', error);
      alert('Failed to load event for editing.');
    }
  };

  // Handle update event
  const handleUpdateEvent = async () => {
    try {
      const eventData = {
        Title: eventFormData.title,
        Type: eventFormData.type,
        Date: new Date(eventFormData.date + 'T' + eventFormData.time),
        Time: eventFormData.time,
        Duration: eventFormData.duration,
        Location: eventFormData.location,
        AssignedTo: eventFormData.assignedTo,
        Priority: eventFormData.priority,
        Description: eventFormData.description
      };
      
      await calendarAPI.updateEvent(selectedEvent.Id, eventData);
      await refreshAllData();
      
      setShowEditEventModal(false);
      setSelectedEvent(null);
      
      alert('Event updated successfully!');
    } catch (error) {
      console.error('Error updating event:', error);
      alert('Failed to update event. Please try again.');
    }
  };

  // Handle status update
  const handleStatusUpdate = async (eventId: string, newStatus: string) => {
    try {
      const eventData = {
        Title: selectedEvent?.Title || eventFormData.title,
        Type: selectedEvent?.Type || eventFormData.type,
        Date: selectedEvent?.Date ? new Date(selectedEvent.Date) : new Date(eventFormData.date + 'T' + eventFormData.time),
        Time: selectedEvent?.Time || eventFormData.time,
        Duration: selectedEvent?.Duration || eventFormData.duration,
        Location: selectedEvent?.Location || eventFormData.location,
        AssignedTo: selectedEvent?.AssignedTo || eventFormData.assignedTo,
        Priority: selectedEvent?.Priority || eventFormData.priority,
        Description: selectedEvent?.Description || eventFormData.description,
        Status: newStatus
      };
      
      await calendarAPI.updateEvent(eventId, eventData);
      await refreshAllData();
      
      // Update local state if viewing the event
      if (selectedEvent && selectedEvent.Id === eventId) {
        setSelectedEvent({ ...selectedEvent, Status: newStatus });
      }
      
      alert(`Event marked as ${newStatus}!`);
    } catch (error) {
      console.error('Error updating event status:', error);
      alert('Failed to update event status. Please try again.');
    }
  };

  // Handle reschedule event
  const handleRescheduleEvent = async (eventId: string, newDate: string, newTime: string) => {
    try {
      const eventData = {
        Title: selectedEvent?.Title || eventFormData.title,
        Type: selectedEvent?.Type || eventFormData.type,
        Date: new Date(newDate + 'T' + newTime),
        Time: newTime,
        Duration: selectedEvent?.Duration || eventFormData.duration,
        Location: selectedEvent?.Location || eventFormData.location,
        AssignedTo: selectedEvent?.AssignedTo || eventFormData.assignedTo,
        Priority: selectedEvent?.Priority || eventFormData.priority,
        Description: selectedEvent?.Description || eventFormData.description,
        Status: selectedEvent?.Status || 'scheduled'
      };
      
      await calendarAPI.updateEvent(eventId, eventData);
      await refreshAllData();
      
      alert('Event rescheduled successfully!');
    } catch (error) {
      console.error('Error rescheduling event:', error);
      alert('Failed to reschedule event. Please try again.');
    }
  };

  // Handle delete event
  const handleDeleteEvent = async (eventId: string) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await calendarAPI.deleteEvent(eventId);
        await refreshAllData();
        setShowViewEventModal(false);
        setSelectedEvent(null);
        alert('Event deleted successfully!');
      } catch (error) {
        console.error('Error deleting event:', error);
        alert('Failed to delete event. Please try again.');
      }
    }
  };

  // Handle date range filtering
  const handleDateRangeFilter = () => {
    if (dateRange.startDate && dateRange.endDate) {
      if (new Date(dateRange.startDate) > new Date(dateRange.endDate)) {
        alert('Start date cannot be after end date');
        return;
      }
    }
    refreshEvents();
  };

  const handleClearDateFilter = () => {
    setDateRange({ startDate: '', endDate: '' });
    setShowDateFilter(false);
    refreshEvents();
  };

  const handleQuickDateFilter = (range: string) => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    const startOfYear = new Date(today.getFullYear(), 0, 1);
    const endOfYear = new Date(today.getFullYear(), 11, 31);

    switch (range) {
      case 'today':
        setDateRange({
          startDate: today.toISOString().split('T')[0],
          endDate: today.toISOString().split('T')[0]
        });
        break;
      case 'week':
        setDateRange({
          startDate: startOfWeek.toISOString().split('T')[0],
          endDate: endOfWeek.toISOString().split('T')[0]
        });
        break;
      case 'month':
        setDateRange({
          startDate: startOfMonth.toISOString().split('T')[0],
          endDate: endOfMonth.toISOString().split('T')[0]
        });
        break;
      case 'year':
        setDateRange({
          startDate: startOfYear.toISOString().split('T')[0],
          endDate: endOfYear.toISOString().split('T')[0]
        });
        break;
      default:
        break;
    }
    setShowDateFilter(false);
    refreshEvents();
  };

  // Handle quick actions
  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'schedule-inspection':
        setEventFormData({
          title: 'Property Inspection',
          type: 'Inspection',
          date: new Date().toISOString().split('T')[0],
          time: '10:00',
          duration: '2 hours',
          location: '',
          assignedTo: 'Property Manager',
          priority: 'medium',
          description: 'Quarterly property inspection'
        });
        setShowAddEventModal(true);
        break;
      
      case 'tenant-meeting':
        setEventFormData({
          title: 'Tenant Meeting',
          type: 'Meeting',
          date: new Date().toISOString().split('T')[0],
          time: '14:00',
          duration: '1 hour',
          location: 'Office',
          assignedTo: 'Property Manager',
          priority: 'medium',
          description: 'Meeting with tenant'
        });
        setShowAddEventModal(true);
        break;
      
      case 'maintenance-call':
        setEventFormData({
          title: 'Maintenance Service',
          type: 'Maintenance',
          date: new Date().toISOString().split('T')[0],
          time: '09:00',
          duration: '2 hours',
          location: '',
          assignedTo: 'Maintenance Team',
          priority: 'medium',
          description: 'Scheduled maintenance service'
        });
        setShowAddEventModal(true);
        break;
      
      default:
        break;
    }
  };

  // Process events data from API with proper error handling
  const processEventsData = (data: any) => {
    if (!data) return [];
    
    // Handle both direct array response and wrapped response
    const eventsArray = Array.isArray(data) ? data : 
                       data?.Events || data?.events || [];
    
    return eventsArray.map((event: any) => ({
      id: event.Id || event.id,
      title: event.Title || event.title,
      type: event.Type || event.type,
      date: event.Date ? new Date(event.Date).toISOString().split('T')[0] : event.date,
      time: event.Time || event.time,
      duration: event.Duration || event.duration,
      location: event.Location || event.location,
      assignedTo: event.AssignedTo || event.assignedTo,
      status: event.Status || event.status,
      priority: event.Priority || event.priority,
      description: event.Description || event.description,
      color: event.Color || event.color,
      icon: getTypeIcon(event.Type || event.type),
    }));
  };
  
  const allEvents = processEventsData(eventsData);

  // Add fallback data when API is not available
  const fallbackEvents = [
    {
      id: 'fallback-1',
      title: 'Sample Meeting',
      type: 'Meeting',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      duration: '1 hour',
      location: 'Conference Room',
      assignedTo: 'John Doe',
      status: 'scheduled',
      priority: 'medium',
      description: 'Sample meeting for demonstration',
      color: '#3B82F6',
      icon: 'CalendarIcon'
    },
    {
      id: 'fallback-2',
      title: 'Property Inspection',
      type: 'Inspection',
      date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
      time: '14:00',
      duration: '2 hours',
      location: 'Sample Property',
      assignedTo: 'Property Manager',
      status: 'scheduled',
      priority: 'high',
      description: 'Quarterly property inspection',
      color: '#8B5CF6',
      icon: 'BuildingOfficeIcon'
    }
  ];

  // Use API events first, then local events, then fallback data
  const displayEvents = allEvents.length > 0 ? allEvents : 
                       (localEvents.length > 0 ? localEvents : 
                       (eventsError ? fallbackEvents : []));
  const isUsingFallbackData = eventsError && allEvents.length === 0 && localEvents.length === 0;
  const hasDatabaseEvents = allEvents.length > 0;



  // Memoized filtering logic to prevent unnecessary re-renders
  const filteredEvents = useMemo(() => {
    let filtered = displayEvents.filter((event: any) => {
      const matchesSearch = searchTerm === '' || 
        event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        event.assignedTo.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filterType === 'all' || event.type === filterType;
      
      return matchesSearch && matchesFilter;
    });

    // Apply view mode filtering
    if (viewMode === 'day') {
      const today = selectedDate.toISOString().split('T')[0];
      filtered = filtered.filter((event: any) => event.date === today);
    } else if (viewMode === 'week') {
      const startOfWeek = new Date(selectedDate);
      startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      
      filtered = filtered.filter((event: any) => {
        const eventDate = new Date(event.date);
        return eventDate >= startOfWeek && eventDate <= endOfWeek;
      });
    } else if (viewMode === 'month') {
      const startOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
      const endOfMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0);
      
      filtered = filtered.filter((event: any) => {
        const eventDate = new Date(event.date);
        return eventDate >= startOfMonth && eventDate <= endOfMonth;
      });
    }

    return filtered;
  }, [displayEvents, searchTerm, filterType, viewMode, selectedDate]);
  
  // Pagination logic
  const totalPages = Math.ceil(filteredEvents.length / eventsPerPage);
  const startIndex = (currentPage - 1) * eventsPerPage;
  const endIndex = startIndex + eventsPerPage;
  const events = filteredEvents.slice(startIndex, endIndex);
  
  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType, viewMode, selectedDate, dateRange]);

  // Process upcoming events data from API
  const upcomingEventsArray = (upcomingEventsData as any)?.Events || (upcomingEventsData as any)?.events || [];
  const allUpcomingEvents = upcomingEventsArray.map((event: any) => ({
    id: event.Id || event.id,
    title: event.Title || event.title,
    date: event.Date ? new Date(event.Date).toLocaleDateString() : event.date,
    time: event.Time || event.time,
    status: event.Status || event.status,
    priority: event.Priority || event.priority,
  })) || [];
  
  // Upcoming events pagination logic
  const upcomingTotalPages = Math.ceil(allUpcomingEvents.length / upcomingEventsPerPage);
  const upcomingStartIndex = (upcomingCurrentPage - 1) * upcomingEventsPerPage;
  const upcomingEndIndex = upcomingStartIndex + upcomingEventsPerPage;
  const upcomingEvents = allUpcomingEvents.slice(upcomingStartIndex, upcomingEndIndex);

  // Process calendar statistics from API or calculate from events
  const calendarStats = calendarStatsData ? [
    { 
      label: 'Total Events', 
      value: (calendarStatsData as any).CurrentMonth?.TotalEvents?.toString() || allEvents.length.toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Expiring Leases', 
      value: (calendarStatsData as any).CurrentMonth?.ExpiringLeases?.toString() || allEvents.filter((e: any) => e.type === 'Lease').length.toString(), 
      color: 'text-orange-600' 
    },
    { 
      label: 'Due Payments', 
      value: (calendarStatsData as any).CurrentMonth?.DuePayments?.toString() || allEvents.filter((e: any) => e.type === 'Payment').length.toString(), 
      color: 'text-red-600' 
    },
    { 
      label: 'Maintenance', 
      value: (calendarStatsData as any).CurrentMonth?.ScheduledMaintenance?.toString() || allEvents.filter((e: any) => e.type === 'Maintenance').length.toString(), 
      color: 'text-green-600' 
    },
  ] : [
    { 
      label: 'Total Events', 
      value: allEvents.length.toString(), 
      color: 'text-blue-600' 
    },
    { 
      label: 'Expiring Leases', 
      value: allEvents.filter((e: any) => e.type === 'Lease').length.toString(), 
      color: 'text-orange-600' 
    },
    { 
      label: 'Due Payments', 
      value: allEvents.filter((e: any) => e.type === 'Payment').length.toString(), 
      color: 'text-red-600' 
    },
    { 
      label: 'Maintenance', 
      value: allEvents.filter((e: any) => e.type === 'Maintenance').length.toString(), 
      color: 'text-green-600' 
    },
  ];

  // Process event types from API data
  const eventTypesData = (eventsData as any)?.EventsByType || (eventsData as any)?.eventsByType || [];
  const eventTypes = eventTypesData.map((type: any) => ({
    name: type.Type || type.type,
    count: type.Count || type.count,
    color: getEventTypeColor(type.Type || type.type),
  })) || [];

  // Add fallback event types when API is not available
  const fallbackEventTypes = [
    { name: 'Meeting', count: 1, color: 'text-blue-600' },
    { name: 'Inspection', count: 1, color: 'text-purple-600' }
  ];

  // Use fallback data if no event types are loaded and there's an error
  const displayEventTypes = eventTypes.length > 0 ? eventTypes : (eventsError ? fallbackEventTypes : []);



  return (
    <div className="p-6 space-y-6">
      {/* Fallback Data Notification */}
      {isUsingFallbackData && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 mr-2" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">API Connection Issue</h3>
              <p className="text-sm text-yellow-700">
                Unable to connect to the server. Showing sample data for demonstration purposes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
          <p className="text-gray-600">Schedule and manage property events and appointments</p>
        </div>
        <div className="flex items-center gap-4">

          
          {/* View Mode Selector */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'month' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'week' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'day' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Day
            </button>
          </div>
          
          <div className="text-right">
            <p className="text-sm text-gray-500">Last updated</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
          <button
            onClick={() => refreshAllData()}
            disabled={eventsLoading || upcomingLoading || statsLoading}
            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh all data"
          >
            <ArrowPathIcon className={`w-5 h-5 ${(eventsLoading || upcomingLoading || statsLoading) ? 'animate-spin' : ''}`} />
          </button>
          
          {/* Loading indicator */}
          {(eventsLoading || upcomingLoading || statsLoading) && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
              <span>Loading...</span>
            </div>
          )}
        </div>
      </div>

      {/* Calendar Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsLoading ? (
          // Loading skeleton for calendar stats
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
              message="Failed to load calendar statistics" 
              onRetry={refreshCalendarStats}
            />
          </div>
        ) : (
          calendarStats.map((stat) => (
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
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="w-full sm:w-auto">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
            aria-label="Filter events by type"
          >
            <option value="all">All Types</option>
            <option value="Lease">Lease</option>
            <option value="Payment">Payment</option>
            <option value="Maintenance">Maintenance</option>
            <option value="Inspection">Inspection</option>
            <option value="Meeting">Meeting</option>
          </select>
        </div>
        <div className="w-full sm:w-auto">
          <select
            value={eventsPerPage}
            onChange={(e) => setEventsPerPage(Number(e.target.value))}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
            aria-label="Select number of events per page"
          >
            <option value={3}>3 per page</option>
            <option value={6}>6 per page</option>
            <option value={9}>9 per page</option>
            <option value={12}>12 per page</option>
            <option value={24}>24 per page</option>
          </select>
        </div>
        <div className="relative" ref={dateFilterRef}>
          <button 
            onClick={() => setShowDateFilter(!showDateFilter)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-lg transition-colors ${
              dateRange.startDate || dateRange.endDate 
                ? 'border-blue-500 bg-blue-50 text-blue-700' 
                : 'border-gray-300 hover:bg-gray-50'
            }`}
          >
            <CalendarIcon className="w-5 h-5" />
            {dateRange.startDate && dateRange.endDate 
              ? `${new Date(dateRange.startDate).toLocaleDateString()} - ${new Date(dateRange.endDate).toLocaleDateString()}`
              : 'All Dates'
            }
          </button>
          
          {showDateFilter && (
            <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-300 rounded-lg shadow-lg z-10 p-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">Filter by Date Range</h3>
                  <button
                    onClick={() => setShowDateFilter(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) => setDateRange({...dateRange, startDate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) => setDateRange({...dateRange, endDate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-700">Quick Filters:</p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleQuickDateFilter('today')}
                      className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      Today
                    </button>
                    <button
                      onClick={() => handleQuickDateFilter('week')}
                      className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      This Week
                    </button>
                    <button
                      onClick={() => handleQuickDateFilter('month')}
                      className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      This Month
                    </button>
                    <button
                      onClick={() => handleQuickDateFilter('year')}
                      className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                    >
                      This Year
                    </button>
                  </div>
                </div>
                
                <div className="flex gap-2 pt-2 border-t">
                  <button
                    onClick={handleDateRangeFilter}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    Apply Filter
                  </button>
                  <button
                    onClick={handleClearDateFilter}
                    className="flex-1 px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        <button 
          onClick={() => setShowAddEventModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <PlusIcon className="w-5 h-5" />
          Add Event
        </button>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center justify-between bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              const newDate = new Date(selectedDate);
              if (viewMode === 'day') {
                newDate.setDate(newDate.getDate() - 1);
              } else if (viewMode === 'week') {
                newDate.setDate(newDate.getDate() - 7);
              } else {
                newDate.setMonth(newDate.getMonth() - 1);
              }
              setSelectedDate(newDate);
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowPathIcon className="w-5 h-5 rotate-90" />
          </button>
          
          <h2 className="text-lg font-semibold text-gray-900">
            {viewMode === 'day' && selectedDate.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
            {viewMode === 'week' && (() => {
              const startOfWeek = new Date(selectedDate);
              startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
              const endOfWeek = new Date(startOfWeek);
              endOfWeek.setDate(startOfWeek.getDate() + 6);
              return `${startOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endOfWeek.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            })()}
            {viewMode === 'month' && selectedDate.toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'long' 
            })}
          </h2>
          
          <button
            onClick={() => {
              const newDate = new Date(selectedDate);
              if (viewMode === 'day') {
                newDate.setDate(newDate.getDate() + 1);
              } else if (viewMode === 'week') {
                newDate.setDate(newDate.getDate() + 7);
              } else {
                newDate.setMonth(newDate.getMonth() + 1);
              }
              setSelectedDate(newDate);
            }}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowPathIcon className="w-5 h-5 -rotate-90" />
          </button>
        </div>
        
        <button
          onClick={() => setSelectedDate(new Date())}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          Today
        </button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upcoming Events */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Upcoming Events</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Show:</span>
                <select
                  value={upcomingEventsPerPage}
                  onChange={(e) => setUpcomingEventsPerPage(Number(e.target.value))}
                  className="text-sm border border-gray-300 rounded-lg px-3 py-1 focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                  aria-label="Select number of upcoming events to display"
                >
                  <option value={2}>2</option>
                  <option value={3}>3</option>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                </select>
              </div>
            </div>
            
            {upcomingLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg animate-pulse">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-300 rounded-lg"></div>
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-48 mb-2"></div>
                        <div className="flex items-center gap-4">
                          <div className="h-3 bg-gray-200 rounded w-20"></div>
                          <div className="h-3 bg-gray-200 rounded w-16"></div>
                        </div>
                      </div>
                    </div>
                    <div className="h-6 bg-gray-300 rounded-full w-20"></div>
                  </div>
                ))}
              </div>
            ) : upcomingError ? (
              <div className="text-center py-8">
                <ExclamationTriangleIcon className="w-12 h-12 text-red-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to Load Upcoming Events</h3>
                <p className="text-gray-600 mb-4">Unable to connect to the server. Please try again.</p>
                <button
                  onClick={refreshUpcomingEvents}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-4">
                  {upcomingEvents.map((event: any) => (
                    <div key={event.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <CalendarIcon className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{event.title}</h3>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <CalendarIcon className="w-4 h-4" />
                              {event.date}
                            </span>
                            <span className="flex items-center gap-1">
                              <ClockIcon className="w-4 h-4" />
                              {event.time}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(event.status)}`}>
                        {event.status}
                      </span>
                    </div>
                  ))}
                </div>
                
                {/* Upcoming Events Pagination */}
                {allUpcomingEvents.length > upcomingEventsPerPage && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600">
                        Showing {upcomingStartIndex + 1} to {Math.min(upcomingEndIndex, allUpcomingEvents.length)} of {allUpcomingEvents.length} upcoming events
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setUpcomingCurrentPage(Math.max(1, upcomingCurrentPage - 1))}
                        disabled={upcomingCurrentPage === 1}
                        className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      
                      <div className="flex items-center gap-1">
                        {Array.from({ length: Math.min(3, upcomingTotalPages) }, (_, i) => {
                          let pageNum: number;
                          if (upcomingTotalPages <= 3) {
                            pageNum = i + 1;
                          } else if (upcomingCurrentPage <= 2) {
                            pageNum = i + 1;
                          } else if (upcomingCurrentPage >= upcomingTotalPages - 1) {
                            pageNum = upcomingTotalPages - 2 + i;
                          } else {
                            pageNum = upcomingCurrentPage - 1 + i;
                          }
                          
                          return (
                            <button
                              key={pageNum}
                              onClick={() => setUpcomingCurrentPage(pageNum)}
                              className={`px-3 py-1 text-sm font-medium rounded ${
                                upcomingCurrentPage === pageNum
                                  ? 'bg-blue-600 text-white'
                                  : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                              }`}
                            >
                              {pageNum}
                            </button>
                          );
                        })}
                      </div>
                      
                      <button
                        onClick={() => setUpcomingCurrentPage(Math.min(upcomingTotalPages, upcomingCurrentPage + 1))}
                        disabled={upcomingCurrentPage === upcomingTotalPages}
                        className="px-3 py-1 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Event Types Overview */}
        <div>
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Event Types</h2>
            <div className="space-y-3">
              {displayEventTypes.map((type: any) => (
                <div key={type.name} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <span className="text-sm text-gray-700">{type.name}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${type.color}`}>
                    {type.count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* All Events Grid */}
      <div className="card">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            {viewMode === 'day' && 'Today\'s Events'}
            {viewMode === 'week' && 'This Week\'s Events'}
            {viewMode === 'month' && 'This Month\'s Events'}
          </h2>
          <p className="text-sm text-gray-600">
            {viewMode === 'day' && 'Events scheduled for today'}
            {viewMode === 'week' && 'Events scheduled for this week'}
            {viewMode === 'month' && 'Events scheduled for this month'}
          </p>
        </div>

        <div className={`grid gap-6 ${
          viewMode === 'day' ? 'grid-cols-1' : 
          viewMode === 'week' ? 'grid-cols-1 md:grid-cols-2' : 
          'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        }`}>
          {events.map((event: any) => {
            const TypeIcon = getTypeIcon(event.type);
            return (
              <div key={event.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <TypeIcon className="w-5 h-5 text-blue-600" />
                    </div>
                    <h3 className="font-medium text-gray-900">{event.title}</h3>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(event.priority)}`}>
                      {event.priority}
                    </span>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(event.status)}`}>
                      {event.status}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CalendarIcon className="w-4 h-4" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <ClockIcon className="w-4 h-4" />
                    <span>{event.time} ({event.duration})</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPinIcon className="w-4 h-4" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <UserIcon className="w-4 h-4" />
                    <span>{event.assignedTo}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Type:</span> {event.type}
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Description:</span> {event.description}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleViewEvent(event.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <EyeIcon className="w-4 h-4" />
                    View
                  </button>
                  <button 
                    onClick={() => handleEditEvent(event.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <PencilIcon className="w-4 h-4" />
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDeleteEvent(event.id)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        
        {/* Pagination Controls */}
        {filteredEvents.length > eventsPerPage && (
          <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">
                Showing {startIndex + 1} to {Math.min(endIndex, filteredEvents.length)} of {filteredEvents.length} events
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum: number;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg ${
                        currentPage === pageNum
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>











      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button 
            onClick={() => handleQuickAction('schedule-inspection')}
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <CalendarIcon className="w-8 h-8 text-blue-600" />
            <div className="text-left">
              <h3 className="font-medium text-gray-900">Schedule Inspection</h3>
              <p className="text-sm text-gray-600">Book property inspection</p>
            </div>
          </button>
          <button 
            onClick={() => handleQuickAction('tenant-meeting')}
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <UserIcon className="w-8 h-8 text-green-600" />
            <div className="text-left">
              <h3 className="font-medium text-gray-900">Tenant Meeting</h3>
              <p className="text-sm text-gray-600">Schedule tenant appointment</p>
            </div>
          </button>
          <button 
            onClick={() => handleQuickAction('maintenance-call')}
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <BuildingOfficeIcon className="w-8 h-8 text-purple-600" />
            <div className="text-left">
              <h3 className="font-medium text-gray-900">Maintenance Call</h3>
              <p className="text-sm text-gray-600">Book maintenance service</p>
            </div>
          </button>
        </div>
      </div>

      {/* Add Event Modal */}
      {showAddEventModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Add New Event</h2>
              <button
                onClick={() => setShowAddEventModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={eventFormData.title}
                  onChange={(e) => setEventFormData({...eventFormData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter event title"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Event Type *
                  </label>
                  <select
                    value={eventFormData.type}
                    onChange={(e) => setEventFormData({...eventFormData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    aria-label="Select event type"
                  >
                    <option value="Meeting">Meeting</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Lease">Lease</option>
                    <option value="Payment">Payment</option>
                    <option value="Administrative">Administrative</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={eventFormData.priority}
                    onChange={(e) => setEventFormData({...eventFormData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    aria-label="Select priority level"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={eventFormData.date}
                    onChange={(e) => setEventFormData({...eventFormData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time *
                  </label>
                  <input
                    type="time"
                    value={eventFormData.time}
                    onChange={(e) => setEventFormData({...eventFormData, time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration
                  </label>
                  <select
                    value={eventFormData.duration}
                    onChange={(e) => setEventFormData({...eventFormData, duration: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    aria-label="Select event duration"
                  >
                    <option value="30 minutes">30 minutes</option>
                    <option value="1 hour">1 hour</option>
                    <option value="2 hours">2 hours</option>
                    <option value="4 hours">4 hours</option>
                    <option value="1 day">1 day</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assigned To
                  </label>
                  <input
                    type="text"
                    value={eventFormData.assignedTo}
                    onChange={(e) => setEventFormData({...eventFormData, assignedTo: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    placeholder="Enter assignee"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={eventFormData.location}
                  onChange={(e) => setEventFormData({...eventFormData, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter location"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={eventFormData.description}
                  onChange={(e) => setEventFormData({...eventFormData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter event description"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowAddEventModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddEvent}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <PlusIcon className="w-4 h-4" />
                Create Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Event Modal */}
      {showViewEventModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Event Details</h2>
              <button
                onClick={() => setShowViewEventModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">{selectedEvent.Title}</h3>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span><strong>Type:</strong> {selectedEvent.Type}</span>
                  <span><strong>Date:</strong> {new Date(selectedEvent.Date).toLocaleDateString()}</span>
                  <span><strong>Time:</strong> {selectedEvent.Time}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(selectedEvent.Priority)}`}>
                    {selectedEvent.Priority}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(selectedEvent.Status)}`}>
                    {selectedEvent.Status}
                  </span>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <ClockIcon className="w-4 h-4" />
                  <span><strong>Duration:</strong> {selectedEvent.Duration}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPinIcon className="w-4 h-4" />
                  <span><strong>Location:</strong> {selectedEvent.Location}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <UserIcon className="w-4 h-4" />
                  <span><strong>Assigned To:</strong> {selectedEvent.AssignedTo}</span>
                </div>
                {selectedEvent.Description && (
                  <div className="text-sm text-gray-600">
                    <strong>Description:</strong>
                    <p className="mt-1">{selectedEvent.Description}</p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-4 mt-6">
              {/* Status Update Buttons */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Quick Actions</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedEvent.Status !== 'completed' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedEvent.Id, 'completed')}
                      className="px-3 py-1 text-green-600 bg-green-50 rounded-lg hover:bg-green-100 transition-colors flex items-center gap-1 text-sm"
                    >
                      <CheckCircleIcon className="w-4 h-4" />
                      Mark Complete
                    </button>
                  )}
                  {selectedEvent.Status !== 'confirmed' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedEvent.Id, 'confirmed')}
                      className="px-3 py-1 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-1 text-sm"
                    >
                      <CheckIcon className="w-4 h-4" />
                      Confirm
                    </button>
                  )}
                  {selectedEvent.Status !== 'cancelled' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedEvent.Id, 'cancelled')}
                      className="px-3 py-1 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-1 text-sm"
                    >
                      <XMarkIcon className="w-4 h-4" />
                      Cancel
                    </button>
                  )}
                  {selectedEvent.Status !== 'pending' && (
                    <button
                      onClick={() => handleStatusUpdate(selectedEvent.Id, 'pending')}
                      className="px-3 py-1 text-orange-600 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors flex items-center gap-1 text-sm"
                    >
                      <ClockIcon className="w-4 h-4" />
                      Mark Pending
                    </button>
                  )}
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => handleEditEvent(selectedEvent.Id)}
                  className="px-4 py-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-2"
                >
                  <PencilIcon className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteEvent(selectedEvent.Id)}
                  className="px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors flex items-center gap-2"
                >
                  <TrashIcon className="w-4 h-4" />
                  Delete
                </button>
                <button
                  onClick={() => setShowViewEventModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {showEditEventModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-900">Edit Event</h2>
              <button
                onClick={() => setShowEditEventModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  value={eventFormData.title}
                  onChange={(e) => setEventFormData({...eventFormData, title: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter event title"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Event Type *
                  </label>
                  <select
                    value={eventFormData.type}
                    onChange={(e) => setEventFormData({...eventFormData, type: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    aria-label="Select event type"
                  >
                    <option value="Meeting">Meeting</option>
                    <option value="Inspection">Inspection</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Lease">Lease</option>
                    <option value="Payment">Payment</option>
                    <option value="Administrative">Administrative</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Priority
                  </label>
                  <select
                    value={eventFormData.priority}
                    onChange={(e) => setEventFormData({...eventFormData, priority: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    aria-label="Select priority level"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date *
                  </label>
                  <input
                    type="date"
                    value={eventFormData.date}
                    onChange={(e) => setEventFormData({...eventFormData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Time *
                  </label>
                  <input
                    type="time"
                    value={eventFormData.time}
                    onChange={(e) => setEventFormData({...eventFormData, time: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duration
                  </label>
                  <select
                    value={eventFormData.duration}
                    onChange={(e) => setEventFormData({...eventFormData, duration: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    aria-label="Select event duration"
                  >
                    <option value="30 minutes">30 minutes</option>
                    <option value="1 hour">1 hour</option>
                    <option value="2 hours">2 hours</option>
                    <option value="4 hours">4 hours</option>
                    <option value="1 day">1 day</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Assigned To
                  </label>
                  <input
                    type="text"
                    value={eventFormData.assignedTo}
                    onChange={(e) => setEventFormData({...eventFormData, assignedTo: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:bg-gray-50 transition-colors cursor-pointer"
                    placeholder="Enter assignee"
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={eventFormData.location}
                  onChange={(e) => setEventFormData({...eventFormData, location: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter location"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  value={eventFormData.description}
                  onChange={(e) => setEventFormData({...eventFormData, description: e.target.value})}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter event description"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowEditEventModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateEvent}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <PencilIcon className="w-4 h-4" />
                Update Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;






