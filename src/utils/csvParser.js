import CaseService from '../services/caseService'

export const parseCSV = (csvText) => {
  const lines = csvText.trim().split('\n')
  const headers = lines[0].split(',').map(header => header.trim())
  
  return lines.slice(1).map(line => {
    const values = line.split(',').map(value => value.trim())
    const obj = {}
    headers.forEach((header, index) => {
      obj[header] = values[index] || ''
    })
    return obj
  })
}

export const loadUserData = async (userRole) => {
  try {
    // Instead of loading from CSV files, fetch from the backend API
    const response = await CaseService.getCases()
    return response.data.cases
  } catch (error) {
    console.error('Error loading user data:', error)
    
    // Fallback to mock data if API fails
    return getMockDataForRole(userRole)
  }
}

const getMockDataForRole = (userRole) => {
  const baseData = {
    citizen: [
      {
        'Case Number': 'JUD-2025-0001',
        'Date Submitted': '2025-02-15',
        'Case Type': 'Land',
        'Description': 'Dispute over boundary between properties in Nairobi.',
        'Case Status': 'Submitted',
        'Mode of Hearing': 'Physical',
        'Court Station': 'Nairobi High Court',
        'County': 'Nairobi',
        'Region': 'Central Kenya',
        'Judicial Division': 'Environmental and Land Court',
        'Total Legal Fee Collected': '15000',
        'Respondent Name': 'Samuel Karanja',
        'Applicant Name': 'John Doe Mwangi'
      }
    ],
    elder: [
      {
        'Case Number': 'JUD-2025-1001',
        'Date Submitted': '2025-01-15',
        'Case Type': 'Land',
        'Description': 'Dispute over boundary fence between neighboring farms.',
        'Case Status': 'Hearing Scheduled',
        'Mode of Hearing': 'Physical',
        'Court Station': 'Nairobi Law Courts',
        'County': 'Nairobi',
        'Region': 'Nairobi Region',
        'Judicial Division': 'Environmental and Land Court',
        'Total Legal Fee Collected': '50000',
        'Respondent Name': 'John Doe',
        'Applicant Name': 'Jane Mwangi',
        'Presiding Elder': 'Samuel Chebet'
      }
    ],
    judge: [
      {
        'Case Number': 'JUD-2025-0001',
        'Date Submitted': '2025-01-15',
        'Case Type': 'Land',
        'Description': 'Dispute over property boundaries in Nakuru.',
        'Case Status': 'Hearing Scheduled',
        'Mode of Hearing': 'Physical',
        'Court Station': 'Nakuru Law Courts',
        'County': 'Nakuru',
        'Region': 'Rift Valley',
        'Judicial Division': 'Land Division',
        'Total Legal Fee Collected': '25000',
        'Respondent Name': 'James Mwangi',
        'Applicant Name': 'Samuel Kipchirchir',
        'Overseeing Judge': 'Peter Ochieng'
      }
    ],
    clerk: [
      {
        'Case Number': 'JUD-2025-0001',
        'Date Submitted': '2025-01-15',
        'Case Type': 'Land',
        'Description': 'Dispute over property boundaries in Nakuru.',
        'Case Status': 'Submitted',
        'Mode of Hearing': 'Physical',
        'Court Station': 'Nakuru Law Courts',
        'County': 'Nakuru',
        'Region': 'Rift Valley',
        'Judicial Division': 'Land Division',
        'Total Legal Fee Collected': '25000',
        'Respondent Name': 'James Mwangi',
        'Applicant Name': 'Samuel Kipchirchir',
        'Overseeing Judge': 'Peter Ochieng'
      },
      {
        'Case Number': 'JUD-2025-0002',
        'Date Submitted': '2025-02-03',
        'Case Type': 'Environmental',
        'Description': 'Illegal logging case in the Mau Forest.',
        'Case Status': 'Under Review',
        'Mode of Hearing': 'Virtual',
        'Court Station': 'Kericho Court',
        'County': 'Kericho',
        'Region': 'Rift Valley',
        'Judicial Division': 'Environmental and Land Court',
        'Total Legal Fee Collected': '30000',
        'Respondent Name': 'Paul Kibet',
        'Applicant Name': 'Kenya Forest Service',
        'Overseeing Judge': 'Peter Ochieng'
      },
      {
        'Case Number': 'JUD-2025-0003',
        'Date Submitted': '2025-02-10',
        'Case Type': 'Family',
        'Description': 'Divorce case involving child custody.',
        'Case Status': 'Hearing Scheduled',
        'Mode of Hearing': 'Hybrid',
        'Court Station': 'Kajiado Court',
        'County': 'Kajiado',
        'Region': 'Rift Valley',
        'Judicial Division': 'Family Division',
        'Total Legal Fee Collected': '15000',
        'Respondent Name': 'Mary Njuguna',
        'Applicant Name': 'Peter Kiptoo',
        'Overseeing Judge': 'Peter Ochieng'
      }
    ]
  }

  return baseData[userRole] || []
}