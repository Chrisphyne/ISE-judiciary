// IPRS Service for ID verification and data retrieval
class IPRSService {  constructor() {
    // Use backend proxy endpoint instead of calling IPRS API directly
    this.baseURL = '/api/iprs/search';
  }

  getEnvVar(name) {
    // Try different environment variable sources
    if (typeof import.meta !== 'undefined' && import.meta.env) {
      return import.meta.env[`VITE_${name}`];
    }
    if (typeof process !== 'undefined' && process.env) {
      return process.env[name];
    }
    return null;
  }

  async searchPersonByID(idNumber) {
    try {
      // Validate ID number format
      if (!this.isValidIDFormat(idNumber)) {
        throw new Error('Invalid ID number format');
      }

      console.log(`🔍 Searching IPRS for ID: ${idNumber} via backend proxy`);

      // Call our backend proxy endpoint instead of external IPRS API
      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ idNumber }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Network error' }));
        throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      console.log(`✅ Successfully retrieved data for ID ${idNumber}`);
      
      // The backend already formats and returns the person data
      return data;

    } catch (error) {
      console.error('IPRS search error:', error);
      throw error;
    }
  }

  formatPersonData(record) {
    // Format the IPRS data to match our form structure
    const fullName = [
      record.first_name,
      record.middle_name,
      record.last_name
    ].filter(Boolean).join(' ');

    // Format date of birth to YYYY-MM-DD format
    let dateOfBirth = '';
    if (record.date_of_birth) {
      try {
        const date = new Date(record.date_of_birth);
        dateOfBirth = date.toISOString().split('T')[0];
      } catch (error) {
        console.warn('Could not parse date of birth:', record.date_of_birth);
      }
    }

    return {
      fullName: fullName.toUpperCase(),
      gender: record.gender?.name || '',
      dateOfBirth: dateOfBirth,
      districtOfBirth: record.district_of_birth || '',
      locationOfBirth: record.location_of_birth || '',
      nationality: record.nationality?.nationality || 'KENYAN',
      // Additional fields that might be useful
      firstName: record.first_name || '',
      middleName: record.middle_name || '',
      lastName: record.last_name || '',
      idNumber: record.id_no || '',
      // Raw record for debugging
      _rawRecord: record
    };
  }  // Utility method to validate ID format (basic validation)
  isValidIDFormat(idNumber) {
    // Basic validation for ID format (1-10 digits)
    const cleaned = String(idNumber).replace(/\D/g, '');
    return cleaned.length >= 1 && cleaned.length <= 10;
  }

  // Alternative method name for backward compatibility
  async searchByIdNumber(idNumber) {
    return this.searchPersonByID(idNumber);
  }
}

// Export singleton instance
const iprsService = new IPRSService();
export default iprsService;
