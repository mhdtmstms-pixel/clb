export interface CaseItem {
  id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  timestamp: string;
  callerNumber: string;
  location: string;
  status: 'Pending' | 'In Progress' | 'Resolved';
}
