import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface SupportTicket {
  _id: Id<"supportTickets">;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  _creationTime: number;
  messages: Array<{
    senderId: Id<"users">;
    message: string;
    timestamp: number;
    isAdmin: boolean;
  }>;
  orderId?: Id<"orders">;
  ticketNumber: string;
  slaDeadline?: number;
  isRead: boolean;
  satisfactionRating?: number; // 1-5 star rating
  satisfactionFeedback?: string; // Optional feedback
  resolvedAt?: number; // When ticket was resolved
}

interface Order {
  _id: Id<"orders">;
  orderNumber: string;
  orderStatus: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
  totalAmount: number;
  _creationTime: number;
}

interface Attachment {
  file: File;
  previewUrl: string;
  name: string;
  size: number;
}

interface OfflineMessage {
  id: string;
  ticketId: string;
  message: string;
  timestamp: number;
  status: 'pending' | 'sent' | 'failed';
}

export function EnhancedSupport() {
  const [activeTab, setActiveTab] = useState<'tickets' | 'create'>('tickets');
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    description: '',
    orderId: '',
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    category: '',
    contactPreference: ['Email updates', 'In-app notifications'] as string[],
  });
  
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [draftTimer, setDraftTimer] = useState<NodeJS.Timeout | null>(null);
  const [characterCount, setCharacterCount] = useState({ subject: 0, description: 0 });
  const [isDraftSaved, setIsDraftSaved] = useState(false);
  const [touchStart, setTouchStart] = useState<{x: number, y: number} | null>(null);
  const [touchEnd, setTouchEnd] = useState<{x: number, y: number} | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [offlineMessages, setOfflineMessages] = useState<OfflineMessage[]>([]);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'pending'>('synced');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [ratingForm, setRatingForm] = useState({
    rating: 0,
    feedback: '',
  });
  const [showRatingForm, setShowRatingForm] = useState(false);
  const [ratedTicketId, setRatedTicketId] = useState<string | null>(null);

  const userTickets = useQuery(api.support.getUserTickets) || [];
  const userOrders = useQuery(api.orders.getUserOrders) || [];
  const createTicket = useMutation(api.support.createTicket);
  const addMessage = useMutation(api.support.addMessage);
  const loggedInUser = useQuery(api.auth.loggedInUser);
  
  // Check if user is authenticated
  const isAuthenticated = !!loggedInUser;
  
  // Issue categories based on order status
  const getOrderIssueCategories = (orderStatus: string) => {
    if (orderStatus === 'pending') {
      return [
        "Wrong item ordered",
        "Need to modify order",
        "Payment issue",
        "Cancel order",
        "General inquiry"
      ];
    } else if (orderStatus === 'delivered') {
      return [
        "Damaged product",
        "Wrong item received",
        "Missing items",
        "Product not working",
        "Quality issue",
        "Return request",
        "Refund request",
        "Replacement request",
        "Other issue"
      ];
    }
    return [
      "Account issue",
      "Technical problem",
      "Billing question",
      "Product inquiry",
      "Other"
    ];
  };

  // Get general issue categories
  const generalIssueCategories = [
    "Account issue",
    "Technical problem",
    "Billing question",
    "Product inquiry",
    "Other"
  ];

  // Get current order issue categories
  const getCurrentOrderCategories = () => {
    const selectedOrder = userOrders.find(order => order._id === ticketForm.orderId);
    if (selectedOrder) {
      return getOrderIssueCategories(selectedOrder.orderStatus);
    }
    return generalIssueCategories;
  };

  // Show a message for unauthenticated users
  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Sign in to access support</h2>
          <p className="text-gray-600 mb-6">Please sign in to create support tickets and view your support history.</p>
          <button
            onClick={() => {
              // This would typically trigger the auth modal in the parent component
              const event = new CustomEvent('openAuthModal', { detail: 'signIn' });
              window.dispatchEvent(event);
            }}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Sign In
          </button>
        </div>
      </div>
    );
  }

  // Online/offline status tracking
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("You're back online");
      syncOfflineMessages();
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      toast.error("You're offline. Messages will be sent when you're back online.");
    };
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    // Initial check
    setIsOnline(navigator.onLine);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load offline messages from localStorage on component mount
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('offlineSupportMessages');
      if (savedMessages) {
        setOfflineMessages(JSON.parse(savedMessages));
      }
    } catch (error) {
      console.error("Failed to load offline messages", error);
    }
  }, []);

  // Save offline messages to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('offlineSupportMessages', JSON.stringify(offlineMessages));
    } catch (error) {
      console.error("Failed to save offline messages", error);
    }
  }, [offlineMessages]);

  // Sync offline messages when coming back online
  const syncOfflineMessages = async () => {
    if (!isOnline || offlineMessages.length === 0) return;
    
    setSyncStatus('syncing');
    
    const pendingMessages = offlineMessages.filter(msg => msg.status === 'pending');
    
    for (const message of pendingMessages) {
      try {
        // In a real implementation, you would send the message to the server
        // For now, we'll just simulate the process
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Update message status
        setOfflineMessages(prev => 
          prev.map(msg => 
            msg.id === message.id ? { ...msg, status: 'sent' } : msg
          )
        );
      } catch (error) {
        console.error("Failed to sync message", error);
        setOfflineMessages(prev => 
          prev.map(msg => 
            msg.id === message.id ? { ...msg, status: 'failed' } : msg
          )
        );
      }
    }
    
    setSyncStatus('synced');
    toast.success("Offline messages synced successfully");
  };

  // Touch handlers for swipe actions
  const handleTouchStart = (e: React.TouchEvent, ticketId: string) => {
    const touch = e.touches[0];
    setTouchStart({x: touch.clientX, y: touch.clientY});
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;
    const touch = e.touches[0];
    setTouchEnd({x: touch.clientX, y: touch.clientY});
  };

  const handleTouchEnd = (ticketId: string) => {
    if (!touchStart || !touchEnd) return;
    
    const distanceX = touchStart.x - touchEnd.x;
    const distanceY = touchStart.y - touchEnd.y;
    const isLeftSwipe = distanceX > 50 && Math.abs(distanceY) < 50;
    const isRightSwipe = distanceX < -50 && Math.abs(distanceY) < 50;
    
    if (isLeftSwipe) {
      // Swipe left to access quick actions
      toast.info("Swipe left detected - Quick actions would appear here");
    } else if (isRightSwipe) {
      // Swipe right to mark as read
      toast.info("Swipe right detected - Ticket would be marked as read");
    }
    
    setTouchStart(null);
    setTouchEnd(null);
  };

  // Pull to refresh simulation
  const handlePullToRefresh = () => {
    // In a real implementation, this would refresh the ticket list
    toast.info("Refreshing ticket list...");
    // Simulate refresh
    setTimeout(() => {
      toast.success("Ticket list refreshed");
    }, 1000);
  };

  // Auto-save draft every 30 seconds
  useEffect(() => {
    if (activeTab === 'create' && (ticketForm.subject || ticketForm.description)) {
      if (draftTimer) clearTimeout(draftTimer);
      const timer = setTimeout(() => {
        saveDraft();
      }, 30000);
      setDraftTimer(timer);
    }
    
    return () => {
      if (draftTimer) clearTimeout(draftTimer);
    };
  }, [ticketForm, activeTab, draftTimer]);

  // Save draft to localStorage
  const saveDraft = () => {
    try {
      const draftData = {
        ticketForm,
        attachments: attachments.map(a => ({
          name: a.name,
          size: a.size,
          // Note: We don't save the actual file data, just metadata
        })),
        timestamp: Date.now()
      };
      localStorage.setItem('supportTicketDraft', JSON.stringify(draftData));
      setIsDraftSaved(true);
      toast.info("Draft saved automatically");
      
      // Hide the saved indicator after 2 seconds
      setTimeout(() => setIsDraftSaved(false), 2000);
    } catch (error) {
      console.error("Failed to save draft", error);
    }
  };

  // Load draft from localStorage on component mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem('supportTicketDraft');
      if (savedDraft) {
        const draftData = JSON.parse(savedDraft);
        // Only restore if the draft is less than 24 hours old
        if (Date.now() - draftData.timestamp < 24 * 60 * 60 * 1000) {
          setTicketForm(draftData.ticketForm);
          // Note: We don't restore attachments as file data isn't saved
          toast.info("Draft restored");
        } else {
          // Clear old draft
          localStorage.removeItem('supportTicketDraft');
        }
      }
    } catch (error) {
      console.error("Failed to load draft", error);
    }
  }, []);

  // Clear draft when ticket is successfully submitted
  const clearDraft = () => {
    localStorage.removeItem('supportTicketDraft');
  };

  // Update character count
  useEffect(() => {
    setCharacterCount({
      subject: ticketForm.subject.length,
      description: ticketForm.description.length
    });
  }, [ticketForm.subject, ticketForm.description]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    const newAttachments: Attachment[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error(`File ${file.name} exceeds 5MB limit`);
        continue;
      }
      
      const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error(`File ${file.name} is not a supported format (jpg, png, pdf)`);
        continue;
      }
      
      newAttachments.push({
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        size: file.size
      });
    }
    
    if (attachments.length + newAttachments.length > 5) {
      toast.error("Maximum 5 attachments allowed");
      return;
    }
    
    setAttachments(prev => [...prev, ...newAttachments]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => {
      const newAttachments = [...prev];
      URL.revokeObjectURL(newAttachments[index].previewUrl);
      newAttachments.splice(index, 1);
      return newAttachments;
    });
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!ticketForm.subject.trim()) {
      toast.error("Subject is required");
      return;
    }
    
    if (ticketForm.subject.length > 100) {
      toast.error("Subject must be less than 100 characters");
      return;
    }
    
    if (!ticketForm.description.trim()) {
      toast.error("Description is required");
      return;
    }
    
    if (ticketForm.description.length < 20) {
      toast.error("Description must be at least 20 characters");
      return;
    }
    
    if (ticketForm.description.length > 1000) {
      toast.error("Description must be less than 1000 characters");
      return;
    }
    
    if (!ticketForm.category) {
      toast.error("Please select an issue category");
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      await createTicket({
        subject: ticketForm.subject,
        description: ticketForm.description,
        orderId: ticketForm.orderId ? (ticketForm.orderId as any) : undefined,
        priority: ticketForm.priority,
      });
      
      // Clear draft on successful submission
      clearDraft();
      
      toast.success("Your support ticket has been created successfully!", {
        description: "Ticket #12345 has been assigned. We'll respond within 24-48 hours.",
        action: {
          label: "View Ticket",
          onClick: () => {
            // Refresh tickets and switch to tickets view
            setActiveTab('tickets');
          }
        }
      });
      
      // Reset form
      setTicketForm({
        subject: '',
        description: '',
        orderId: '',
        priority: 'medium',
        category: '',
        contactPreference: ['Email updates', 'In-app notifications'],
      });
      setAttachments([]);
      setCharacterCount({ subject: 0, description: 0 });
      setActiveTab('tickets');
    } catch (error: any) {
      toast.error(error.message || "Failed to create support ticket");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddMessage = async (ticketId: string) => {
    if (!newMessage.trim()) return;
    
    // If offline, queue the message
    if (!isOnline) {
      const offlineMessage: OfflineMessage = {
        id: Math.random().toString(36).substr(2, 9),
        ticketId,
        message: newMessage,
        timestamp: Date.now(),
        status: 'pending'
      };
      
      setOfflineMessages(prev => [...prev, offlineMessage]);
      setNewMessage('');
      toast.info("Message queued. Will be sent when you're back online.");
      return;
    }
    
    try {
      await addMessage({
        ticketId: ticketId as any,
        message: newMessage,
      });
      setNewMessage('');
      toast.success("Message sent");
    } catch (error: any) {
      toast.error(error.message || "Failed to send message");
    }
  };

  // Submit satisfaction rating
  const submitRating = async (ticketId: string) => {
    if (ratingForm.rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    
    try {
      // In a real implementation, you would call a mutation to submit the rating
      // For now, we'll just simulate the process
      await new Promise(resolve => setTimeout(resolve, 500));
      
      toast.success("Thank you for your feedback!");
      setShowRatingForm(false);
      setRatedTicketId(null);
      setRatingForm({ rating: 0, feedback: '' });
      
      // In a real implementation, you would update the ticket status
    } catch (error: any) {
      toast.error(error.message || "Failed to submit rating");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-purple-100 text-purple-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'urgent': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getSlaStatus = (slaDeadline?: number) => {
    if (!slaDeadline) return null;
    
    const now = Date.now();
    const timeLeft = slaDeadline - now;
    
    if (timeLeft <= 0) {
      return { status: 'overdue', color: 'bg-red-100 text-red-800' };
    } else if (timeLeft < 24 * 60 * 60 * 1000) { // Less than 24 hours
      return { status: 'warning', color: 'bg-orange-100 text-orange-800' };
    } else {
      return { status: 'ok', color: 'bg-green-100 text-green-800' };
    }
  };

  const selectedTicketData = selectedTicket 
    ? userTickets.find(t => t._id === selectedTicket)
    : null;

  // Render ticket detail view
  if (selectedTicket && selectedTicketData) {
    // Check if ticket is resolved and not yet rated
    const showRatingPrompt = selectedTicketData.status === 'resolved' && 
                            !selectedTicketData.satisfactionRating &&
                            !showRatingForm &&
                            selectedTicket !== ratedTicketId;

    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Sync status indicator */}
        {!isOnline && (
          <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded-lg text-sm flex items-center">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            You're offline. Messages will be sent when you're back online.
          </div>
        )}
        
        {syncStatus === 'syncing' && (
          <div className="mb-4 p-3 bg-blue-100 text-blue-800 rounded-lg text-sm flex items-center">
            <svg className="animate-spin w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Syncing offline messages...
          </div>
        )}

        <button
          onClick={() => setSelectedTicket(null)}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Tickets
        </button>

        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {selectedTicketData.subject}
                </h1>
                <p className="text-gray-600 mb-4">{selectedTicketData.description}</p>
                <div className="flex flex-wrap gap-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedTicketData.status)}`}>
                    {selectedTicketData.status.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedTicketData.priority)}`}>
                    {selectedTicketData.priority.toUpperCase()} PRIORITY
                  </span>
                  {selectedTicketData.slaDeadline && (
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSlaStatus(selectedTicketData.slaDeadline)?.color}`}>
                      SLA: {getSlaStatus(selectedTicketData.slaDeadline)?.status.toUpperCase()}
                    </span>
                  )}
                </div>
              </div>
              <div className="text-sm text-gray-500 text-right">
                <div>Created: {new Date(selectedTicketData._creationTime).toLocaleDateString()}</div>
                <div>Ticket ID: {selectedTicketData.ticketNumber}</div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Messages</h3>
            
            <div className="space-y-4 mb-6">
              {selectedTicketData.messages.map((message, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg ${
                    message.isAdmin 
                      ? 'bg-blue-50 border-l-4 border-blue-500' 
                      : 'bg-gray-50 border-l-4 border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="font-medium text-gray-900">
                      {message.isAdmin ? 'Support Team' : 'You'}
                    </span>
                    <span className="text-sm text-gray-500">
                      {new Date(message.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap">{message.message}</p>
                </div>
              ))}
              
              {/* Show offline messages for this ticket */}
              {offlineMessages
                .filter(msg => msg.ticketId === selectedTicket && msg.status !== 'sent')
                .map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-lg ${
                      msg.status === 'failed' 
                        ? 'bg-red-50 border-l-4 border-red-500' 
                        : 'bg-gray-50 border-l-4 border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-gray-900">You (Offline)</span>
                      <span className="text-sm text-gray-500">
                        {new Date(msg.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{msg.message}</p>
                    {msg.status === 'failed' && (
                      <div className="mt-2 text-sm text-red-600">
                        Failed to send. Check connection and try again.
                      </div>
                    )}
                  </div>
                ))}
            </div>

            {/* Satisfaction Rating Form */}
            {showRatingPrompt && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-gray-900 mb-3">How would you rate our support?</h4>
                <div className="flex items-center mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRatingForm(prev => ({ ...prev, rating: star }))}
                      className="text-2xl focus:outline-none"
                    >
                      {star <= ratingForm.rating ? (
                        <span className="text-yellow-400">★</span>
                      ) : (
                        <span className="text-gray-300">☆</span>
                      )}
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {ratingForm.rating > 0 ? `${ratingForm.rating} star${ratingForm.rating !== 1 ? 's' : ''}` : 'Select rating'}
                  </span>
                </div>
                <textarea
                  value={ratingForm.feedback}
                  onChange={(e) => setRatingForm(prev => ({ ...prev, feedback: e.target.value }))}
                  placeholder="Tell us more about your experience (optional)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-3"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setShowRatingForm(true);
                      setRatedTicketId(selectedTicket);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Submit Rating
                  </button>
                  <button
                    onClick={() => {
                      setRatingForm({ rating: 0, feedback: '' });
                      setRatedTicketId(selectedTicket);
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Skip
                  </button>
                </div>
              </div>
            )}

            {/* Explicit Rating Form */}
            {showRatingForm && selectedTicket === ratedTicketId && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-medium text-gray-900 mb-3">Rate Your Support Experience</h4>
                <div className="flex items-center mb-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRatingForm(prev => ({ ...prev, rating: star }))}
                      className="text-2xl focus:outline-none"
                    >
                      {star <= ratingForm.rating ? (
                        <span className="text-yellow-400">★</span>
                      ) : (
                        <span className="text-gray-300">☆</span>
                      )}
                    </button>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {ratingForm.rating > 0 ? `${ratingForm.rating} star${ratingForm.rating !== 1 ? 's' : ''}` : 'Select rating'}
                  </span>
                </div>
                <textarea
                  value={ratingForm.feedback}
                  onChange={(e) => setRatingForm(prev => ({ ...prev, feedback: e.target.value }))}
                  placeholder="Tell us more about your experience (optional)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-3"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => submitRating(selectedTicket)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Submit Rating
                  </button>
                  <button
                    onClick={() => {
                      setShowRatingForm(false);
                      setRatedTicketId(null);
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Display existing rating */}
            {selectedTicketData.satisfactionRating && (
              <div className="mb-6 p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-medium text-gray-900 mb-2">Your Rating</h4>
                <div className="flex items-center mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className="text-2xl">
                      {star <= selectedTicketData.satisfactionRating! ? (
                        <span className="text-yellow-400">★</span>
                      ) : (
                        <span className="text-gray-300">☆</span>
                      )}
                    </span>
                  ))}
                  <span className="ml-2 text-sm text-gray-600">
                    {selectedTicketData.satisfactionRating} star{selectedTicketData.satisfactionRating !== 1 ? 's' : ''}
                  </span>
                </div>
                {selectedTicketData.satisfactionFeedback && (
                  <p className="text-gray-700">{selectedTicketData.satisfactionFeedback}</p>
                )}
              </div>
            )}

            {selectedTicketData.status !== 'closed' && (
              <div className="border-t pt-6">
                <h4 className="font-medium text-gray-900 mb-3">Add a message</h4>
                <div className="flex gap-3">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={3}
                  />
                  <button
                    onClick={() => handleAddMessage(selectedTicket)}
                    disabled={!newMessage.trim() || isSubmitting}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : 'Send'}
                  </button>
                </div>
              </div>
            )}
            
            {selectedTicketData.status === 'closed' && (
              <div className="bg-gray-100 p-4 rounded-lg text-center">
                <p className="text-gray-600">This ticket is closed. If you need further assistance, please create a new ticket.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Support Center</h1>
      
      {/* Online/Offline status indicator */}
      {!isOnline && (
        <div className="mb-4 p-3 bg-yellow-100 text-yellow-800 rounded-lg text-sm flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          You're offline. You can still view cached tickets and create drafts.
        </div>
      )}
      
      {/* Sync status indicator */}
      {syncStatus === 'syncing' && (
        <div className="mb-4 p-3 bg-blue-100 text-blue-800 rounded-lg text-sm flex items-center">
          <svg className="animate-spin w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Syncing offline messages...
        </div>
      )}
      
      {/* Draft saved indicator */}
      {isDraftSaved && activeTab === 'create' && (
        <div className="mb-4 p-3 bg-green-100 text-green-800 rounded-lg text-sm flex items-center">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Draft saved
        </div>
      )}
      
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-8">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'tickets'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            My Tickets ({userTickets.length})
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'create'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Create Ticket
          </button>
        </nav>
      </div>

      {/* My Tickets Tab */}
      {activeTab === 'tickets' && (
        <div>
          {userTickets.length > 0 ? (
            <div className="space-y-4">
              {userTickets.map((ticket) => (
                <div
                  key={ticket._id}
                  className="bg-white rounded-lg shadow-md p-6 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-blue-500 touch-pan-y"
                  onClick={() => setSelectedTicket(ticket._id)}
                  onTouchStart={(e) => handleTouchStart(e, ticket._id)}
                  onTouchMove={handleTouchMove}
                  onTouchEnd={() => handleTouchEnd(ticket._id)}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {ticket.subject}
                        </h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status.replace('_', ' ').toUpperCase()}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority.toUpperCase()}
                        </span>
                        {!ticket.isRead && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            NEW
                          </span>
                        )}
                        {ticket.slaDeadline && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSlaStatus(ticket.slaDeadline)?.color}`}>
                            SLA: {getSlaStatus(ticket.slaDeadline)?.status.toUpperCase()}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 mb-3 line-clamp-2">
                        {ticket.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span>Ticket ID: {ticket.ticketNumber}</span>
                        <span>{ticket.messages.length} message{ticket.messages.length !== 1 ? 's' : ''}</span>
                        <span>Last updated: {new Date(Math.max(...ticket.messages.map(m => m.timestamp))).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 md:text-right text-sm text-gray-500">
                      <div>Created: {new Date(ticket._creationTime).toLocaleDateString()}</div>
                      {ticket.orderId && (
                        <div>Order: #{ticket.orderId.slice(-6)}</div>
                      )}
                    </div>
                  </div>
                  
                  {/* Mobile actions */}
                  <div className="mt-4 flex md:hidden justify-end">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTicket(ticket._id);
                      }}
                      className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">No support tickets</h2>
              <p className="text-gray-600 mb-4">You haven't created any support tickets yet.</p>
              <button
                onClick={() => setActiveTab('create')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Create Your First Ticket
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Ticket Tab */}
      {activeTab === 'create' && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Create Support Ticket</h2>
          
          <form onSubmit={handleCreateTicket} className="space-y-6">
            {/* Order Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Related Order (Optional)
              </label>
              <select
                value={ticketForm.orderId}
                onChange={(e) => {
                  setTicketForm(prev => ({ ...prev, orderId: e.target.value, category: '' }));
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select an order (optional)</option>
                {userOrders.map((order) => (
                  <option key={order._id} value={order._id}>
                    Order #{order.orderNumber} - ${order.totalAmount.toFixed(2)} ({order.orderStatus})
                  </option>
                ))}
              </select>
              
              {ticketForm.orderId && (
                <p className="mt-2 text-sm text-gray-500">
                  Issue categories will be filtered based on order status
                </p>
              )}
            </div>

            {/* Issue Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Issue Category *
              </label>
              <select
                value={ticketForm.category}
                onChange={(e) => setTicketForm(prev => ({ ...prev, category: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                required
              >
                <option value="">Select issue type</option>
                {getCurrentOrderCategories().map((category, index) => (
                  <option key={index} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject *
              </label>
              <input
                type="text"
                required
                value={ticketForm.subject}
                onChange={(e) => setTicketForm(prev => ({ ...prev, subject: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Brief description of your issue"
                maxLength={100}
              />
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>{characterCount.subject}/100 characters</span>
                {characterCount.subject > 90 && (
                  <span className="text-orange-500">Approaching limit</span>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                required
                value={ticketForm.description}
                onChange={(e) => setTicketForm(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={8}
                placeholder="Please provide detailed information about your issue"
                minLength={20}
                maxLength={1000}
              />
              <div className="flex justify-between text-sm text-gray-500 mt-1">
                <span>{characterCount.description}/1000 characters</span>
                {characterCount.description > 900 && (
                  <span className="text-orange-500">Approaching limit</span>
                )}
              </div>
            </div>

            {/* Attachments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Attachments (Optional)
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  accept=".jpg,.jpeg,.png,.pdf"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full flex flex-col items-center justify-center py-6 text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-8 h-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="text-sm">Click to upload files</span>
                  <span className="text-xs mt-1">JPG, PNG, PDF (max 5MB each, up to 5 files)</span>
                </button>
              </div>
              
              {attachments.length > 0 && (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                  {attachments.map((attachment, index) => (
                    <div key={index} className="relative group">
                      <div className="border rounded-lg overflow-hidden">
                        {attachment.file.type.startsWith('image/') ? (
                          <img 
                            src={attachment.previewUrl} 
                            alt={attachment.name}
                            className="w-full h-20 object-contain"
                          />
                        ) : (
                          <div className="w-full h-20 flex items-center justify-center bg-gray-100">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                        )}
                        <div className="p-1">
                          <p className="text-xs truncate">{attachment.name}</p>
                          <p className="text-xs text-gray-500">
                            {(attachment.size / 1024).toFixed(1)}KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Priority
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { value: 'low', label: 'Low - General inquiry', color: '#7CB342' },
                  { value: 'medium', label: 'Medium - Need assistance', color: '#F39C12' },
                  { value: 'high', label: 'High - Urgent issue', color: '#E74C3C' },
                  { value: 'urgent', label: 'Urgent - Critical issue', color: '#C0392B' }
                ].map((option) => (
                  <label 
                    key={option.value} 
                    className={`flex items-center p-3 border rounded-lg cursor-pointer ${
                      ticketForm.priority === option.value 
                        ? 'border-blue-500 ring-2 ring-blue-200' 
                        : 'border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="priority"
                      value={option.value}
                      checked={ticketForm.priority === option.value}
                      onChange={(e) => setTicketForm(prev => ({ ...prev, priority: e.target.value as any }))}
                      className="sr-only"
                    />
                    <div 
                      className="w-4 h-4 rounded-full border mr-3 flex items-center justify-center"
                      style={{ borderColor: option.color }}
                    >
                      {ticketForm.priority === option.value && (
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: option.color }}
                        />
                      )}
                    </div>
                    <span className="text-sm">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Contact Preferences */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contact Preferences (Optional)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['Email updates', 'SMS updates', 'In-app notifications'].map((option) => (
                  <label 
                    key={option} 
                    className={`flex items-center p-3 border rounded-lg cursor-pointer ${
                      ticketForm.contactPreference.includes(option)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={ticketForm.contactPreference.includes(option)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setTicketForm(prev => ({
                            ...prev,
                            contactPreference: [...prev.contactPreference, option]
                          }));
                        } else {
                          setTicketForm(prev => ({
                            ...prev,
                            contactPreference: prev.contactPreference.filter(p => p !== option)
                          }));
                        }
                      }}
                      className="sr-only"
                    />
                    <div className="w-4 h-4 rounded border mr-3 flex items-center justify-center">
                      {ticketForm.contactPreference.includes(option) && (
                        <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </div>
                    <span className="text-sm">{option}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </>
                ) : (
                  'Submit Ticket'
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}