// Get the current host and determine the API URL
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_URL) {
    const base = import.meta.env.VITE_API_URL.trim();
    const isLocalEnvBase = /localhost|127\.0\.0\.1/.test(base);
    const currentHost = window.location.hostname;
    if (isLocalEnvBase && currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
      return `http://${currentHost}:7100/api`;
    }
    return base.endsWith('/api') ? base : `${base.replace(/\/+$/, '')}/api`;
  }
  
  // If we're accessing via network IP, use the same IP for API calls
  const currentHost = window.location.hostname;
  if (currentHost !== 'localhost' && currentHost !== '127.0.0.1') {
    return `http://${currentHost}:7100/api`;
  }
  
  // Default to localhost for local development
  return 'http://localhost:7100/api';
};

class CaseService {
  async getCases(params = {}) {
    const queryParams = new URLSearchParams(params);
    const apiUrl = getApiBaseUrl();
    
    const response = await fetch(`${apiUrl}/cases?${queryParams}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('CaseService: Error response:', errorText);
      throw new Error('Failed to fetch cases');
    }

    return response.json();
  }

  async getCaseByNumber(caseNumber) {
    const apiUrl = getApiBaseUrl();
    const response = await fetch(`${apiUrl}/cases/${caseNumber}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch case details');
    }

    return response.json();
  }

  async getReviewQueue(caseType = 'all') {
    const apiUrl = getApiBaseUrl();
    const response = await fetch(`${apiUrl}/cases/review/queue?case_type=${caseType}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch review queue');
    }

    return response.json();
  }

  async assignCase(caseNumber, assignmentData) {
    const apiUrl = getApiBaseUrl();
    const response = await fetch(`${apiUrl}/cases/${caseNumber}/assign`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(assignmentData),
    });

    if (!response.ok) {
      throw new Error('Failed to assign case');
    }

    return response.json();
  }

  async revertCase(caseNumber, revertData) {
    const apiUrl = getApiBaseUrl();
    console.log('Reverting case:', caseNumber, 'with data:', revertData);
    console.log('API URL:', apiUrl);
    
    const response = await fetch(`${apiUrl}/cases/${caseNumber}/revert`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(revertData),
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', response.headers);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }));
      console.error('Error response:', errorData);
      throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
    }

    return response.json();
  }

  async getCaseStats() {
    const apiUrl = getApiBaseUrl();
    const response = await fetch(`${apiUrl}/cases/stats/summary`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch case statistics');
    }

    return response.json();
  }
}

export default new CaseService();