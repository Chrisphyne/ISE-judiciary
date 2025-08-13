import express from 'express';
import fetch from 'node-fetch';
import authMiddleware from '../middleware/auth.js';
import logger from '../utils/logger.js';

const router = express.Router();

// IPRS configuration
const IPRS_API_URL = process.env.IPRS_API_URL || 'https://internal-portal.virtualpolicestation.com/vps/api/v0/iprs-persons';
const IPRS_API_TOKEN = process.env.IPRS_API_TOKEN || 'bfe589e3b29f68e0c3dd506d3a2c6f3996813fbf';

// Search person by ID number
router.post('/search', async (req, res) => {
  try {
    const { idNumber } = req.body;

    if (!idNumber) {
      return res.status(400).json({
        success: false,
        message: 'ID number is required'
      });
    }    // Basic ID format validation
    const cleaned = String(idNumber).replace(/\D/g, '');
    if (cleaned.length < 1 || cleaned.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid ID number (1-10 digits)'
      });
    }logger.info(`IPRS search initiated for ID: ${idNumber}`, { 
      userId: req.user?.user_id || 'unauthenticated', 
      role: req.user?.role || 'guest'
    });    // First, try to use IPRS API search functionality if available
    // Check if the API supports direct ID search
    let directSearchResult = await tryDirectSearch(idNumber);
    if (directSearchResult) {
      logger.info(`IPRS record found via direct search for ID: ${idNumber}`);
      return res.json({
        success: true,
        message: 'IPRS verification successful',
        data: formatPersonData(directSearchResult)
      });
    }

    // If direct search fails, fall back to comprehensive pagination search
    let currentPage = 1;
    const maxPages = 100; // Increased search limit - search up to 100 pages (10,000 records)
    let totalSearched = 0;
    let found = false;
    let personData = null;

    logger.info(`Starting comprehensive search for ID ${idNumber} across up to ${maxPages} pages`);

    while (currentPage <= maxPages && !found) {
      try {
        const url = `${IPRS_API_URL}?page=${currentPage}`;
        logger.debug(`Searching IPRS page ${currentPage}`, { idNumber });
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${IPRS_API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          logger.error(`IPRS API error: ${response.status} ${response.statusText}`, { 
            page: currentPage, 
            idNumber 
          });
          
          if (currentPage === 1) {
            // If first page fails, return error
            return res.status(502).json({
              success: false,
              message: 'IPRS service is currently unavailable. Please try again later.'
            });
          }
          break; // Continue searching other pages
        }        const data = await response.json();
        
        // Log the full response structure for debugging
        if (currentPage === 1) {
          logger.debug('Full IPRS API response structure:', {
            totalResults: data.count || 'unknown',
            resultsLength: data.results?.length || 0,
            hasNext: !!data.next,
            sampleDataKeys: data.results?.[0] ? Object.keys(data.results[0]) : [],
            firstRecord: data.results?.[0] || null
          });
        }
        
        if (!data.results || !Array.isArray(data.results)) {
          logger.error('Invalid IPRS response format', { page: currentPage, idNumber });
          break;
        }        totalSearched += data.results.length;        // Search current page for the target ID - enhanced matching
        const searchId = String(idNumber).trim();
        const targetRecord = data.results.find(person => {
          // Try multiple ID fields and formats
          const idFields = [
            person.id_no,
            person.id,
            person.nationalId,
            person.idNumber,
            person.personalId,
            person.identification_number,
            person.identity_number
          ];
          
          for (const field of idFields) {
            if (field) {
              const fieldValue = String(field).trim();
              
              // Exact match
              if (fieldValue === searchId) {
                return true;
              }
              
              // Remove leading zeros and try again
              const normalizedField = fieldValue.replace(/^0+/, '');
              const normalizedSearch = searchId.replace(/^0+/, '');
              
              if (normalizedField === normalizedSearch) {
                return true;
              }
              
              // Padded zeros match (try padding search ID with zeros)
              if (fieldValue === searchId.padStart(8, '0')) {
                return true;
              }
              
              if (fieldValue.padStart(8, '0') === searchId.padStart(8, '0')) {
                return true;
              }
            }
          }
          
          return false;
        });

        if (targetRecord) {
          logger.info(`✅ EXACT MATCH FOUND for ID ${idNumber} on page ${currentPage}`);
          logger.info(`Record details: ${targetRecord.first_name} ${targetRecord.last_name} (ID: ${targetRecord.id_no})`);
          personData = formatPersonData(targetRecord);
          found = true;
          break;
        }

        // Log progress every 10 pages
        if (currentPage % 10 === 0) {
          logger.info(`Searched ${currentPage} pages, ${totalSearched} records so far for ID ${idNumber}`);
        }

        // Check if there's a next page
        if (!data.next) {
          break;
        }        currentPage++;
        
        // Small delay to be respectful to the API
        await new Promise(resolve => setTimeout(resolve, 50));

      } catch (error) {
        logger.error(`Error searching IPRS page ${currentPage}:`, { 
          error: error.message, 
          idNumber 
        });
        
        if (currentPage === 1) {
          return res.status(502).json({
            success: false,
            message: 'Failed to connect to IPRS service. Please check your connection and try again.'
          });
        }
        break;
      }
    }

    if (found && personData) {      logger.info(`IPRS verification successful for ID: ${idNumber}`, { 
        userId: req.user?.user_id || 'unauthenticated',
        fullName: personData.fullName 
      });

      res.json({
        success: true,
        message: 'IPRS verification successful',
        data: personData
      });
    } else {
      logger.info(`IPRS record not found for ID: ${idNumber}`, { 
        totalSearched,
        pagesSearched: currentPage - 1 
      });

      res.status(404).json({
        success: false,
        message: `ID number ${idNumber} not found in IPRS database`,
        details: {
          recordsSearched: totalSearched,
          pagesSearched: currentPage - 1
        }
      });
    }

  } catch (error) {
    logger.error('IPRS search error:', { 
      error: error.message, 
      stack: error.stack,
      userId: req.user?.user_id 
    });

    res.status(500).json({
      success: false,
      message: 'Internal server error during IPRS verification'
    });  }
});

// Helper function to try direct search if the API supports it
async function tryDirectSearch(idNumber) {
  try {
    logger.info(`Attempting enhanced direct search for ID: ${idNumber}`);
    
    // Try multiple direct search strategies
    const searchStrategies = [
      `${IPRS_API_URL}?id_no=${idNumber}`,
      `${IPRS_API_URL}?search=${idNumber}`,
      `${IPRS_API_URL}?q=${idNumber}`,
      `${IPRS_API_URL}?filter[id_no]=${idNumber}`,
      `${IPRS_API_URL}?id_no=${String(idNumber).padStart(8, '0')}`, // Try with leading zeros
      `${IPRS_API_URL}?identification_number=${idNumber}`
    ];

    for (let i = 0; i < searchStrategies.length; i++) {
      const searchUrl = searchStrategies[i];
      
      try {
        logger.debug(`Trying direct search strategy ${i + 1}: ${searchUrl}`);
        
        const response = await fetch(searchUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${IPRS_API_TOKEN}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        });

        if (response.ok) {
          const data = await response.json();
          logger.debug(`Direct search response for strategy ${i + 1}:`, { 
            resultCount: data.results?.length || 0,
            hasResults: !!data.results 
          });
          
          if (data.results && Array.isArray(data.results) && data.results.length > 0) {
            // Use the enhanced matching logic for direct search too
            for (const person of data.results) {
              if (isEnhancedMatch(person, idNumber)) {
                logger.info(`✅ Direct search found exact match for ID ${idNumber} using strategy ${i + 1}`);
                return person;
              }
            }
          }
        } else {
          logger.debug(`Direct search strategy ${i + 1} failed with status: ${response.status}`);
        }
      } catch (error) {
        logger.debug(`Direct search strategy ${i + 1} error:`, error.message);
      }
    }

    logger.info(`No direct search results found for ID ${idNumber} across all strategies`);
    return null;
  } catch (error) {
    logger.error('Direct search error:', error);
    return null;
  }
}

// Enhanced matching function
function isEnhancedMatch(person, searchId) {
  const normalizedSearchId = String(searchId).trim();
  
  const idFields = [
    person.id_no,
    person.id,
    person.nationalId,
    person.idNumber,
    person.personalId,
    person.identification_number,
    person.identity_number
  ];
  
  for (const field of idFields) {
    if (field) {
      const fieldValue = String(field).trim();
      
      // Exact match
      if (fieldValue === normalizedSearchId) {
        return true;
      }
      
      // Remove leading zeros and try again
      const normalizedField = fieldValue.replace(/^0+/, '');
      const normalizedSearch = normalizedSearchId.replace(/^0+/, '');
      
      if (normalizedField === normalizedSearch && normalizedField.length > 0) {
        return true;
      }
      
      // Padded zeros match
      if (fieldValue === normalizedSearchId.padStart(8, '0')) {
        return true;
      }
      
      if (fieldValue.padStart(8, '0') === normalizedSearchId.padStart(8, '0')) {
        return true;
      }
    }
  }
  
  return false;
}

// Diagnostic endpoint to help debug specific ID searches
router.get('/debug/:idNumber', async (req, res) => {
  try {
    const { idNumber } = req.params;
    const searchId = String(idNumber).trim();
    
    logger.info(`🔍 Debug search for ID: ${idNumber}`);
    
    let searchResults = {
      searchId: idNumber,
      searchResults: [],
      matchingRecords: [],
      pagesSearched: 0,
      totalRecords: 0,
      directSearchResults: []
    };

    // Try direct search strategies first
    const directStrategies = [
      `${IPRS_API_URL}?id_no=${idNumber}`,
      `${IPRS_API_URL}?search=${idNumber}`,
      `${IPRS_API_URL}?q=${idNumber}`,
      `${IPRS_API_URL}?id_no=${String(idNumber).padStart(8, '0')}`,
      `${IPRS_API_URL}?id_no=${String(idNumber).padStart(9, '0')}`
    ];

    for (let i = 0; i < directStrategies.length; i++) {
      try {
        const response = await fetch(directStrategies[i], {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${IPRS_API_TOKEN}`,
            'Content-Type': 'application/json'
          },
          timeout: 10000
        });

        if (response.ok) {
          const data = await response.json();
          searchResults.directSearchResults.push({
            strategy: i + 1,
            url: directStrategies[i],
            resultCount: data.results?.length || 0,
            results: data.results || []
          });
        }
      } catch (error) {
        logger.debug(`Direct search strategy ${i + 1} failed:`, error.message);
      }
    }

    // Search first 20 pages for debugging
    let currentPage = 1;
    const maxPages = 20;
    
    while (currentPage <= maxPages) {
      try {
        const url = `${IPRS_API_URL}?page=${currentPage}`;
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${IPRS_API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) break;

        const data = await response.json();
        if (!data.results || !Array.isArray(data.results)) break;

        searchResults.totalRecords += data.results.length;
        searchResults.pagesSearched = currentPage;

        // Look for potential matches
        data.results.forEach(person => {
          // Check if this could be our record
          const potentialMatch = isEnhancedMatch(person, searchId);
          
          if (potentialMatch) {
            searchResults.matchingRecords.push({
              page: currentPage,
              person: person,
              matchReason: 'Enhanced match found'
            });
          }

          // Also check for similar IDs (for debugging)
          const idFields = [person.id_no, person.id, person.nationalId, person.idNumber];
          const personIds = idFields.filter(Boolean).map(String);
          
          if (personIds.some(id => id.includes(searchId.slice(-4)) || searchId.includes(id.slice(-4)))) {
            searchResults.searchResults.push({
              page: currentPage,
              id_no: person.id_no,
              name: `${person.first_name} ${person.last_name}`,
              allIds: personIds
            });
          }
        });

        if (!data.next) break;
        currentPage++;

        // Small delay
        await new Promise(resolve => setTimeout(resolve, 50));

      } catch (error) {
        logger.error(`Error searching page ${currentPage}:`, error.message);
        break;
      }
    }

    res.json({
      success: true,
      debug: searchResults
    });

  } catch (error) {
    logger.error('Debug search error:', error);
    res.status(500).json({
      success: false,
      message: 'Debug search failed',
      error: error.message
    });
  }
});

// Test endpoint to check if an ID exists anywhere in the database
router.get('/test/:idNumber', async (req, res) => {
  try {
    const { idNumber } = req.params;
    const searchId = String(idNumber).trim();
    
    logger.info(`Testing if ID ${idNumber} exists in IPRS database`);
    
    let currentPage = 1;
    const maxPages = 50; // Search more pages for testing
    let allRecords = [];
    let found = false;
    let matchingRecord = null;

    while (currentPage <= maxPages && !found) {
      try {
        const url = `${IPRS_API_URL}?page=${currentPage}`;
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${IPRS_API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          break;
        }

        const data = await response.json();
        
        if (!data.results || !Array.isArray(data.results)) {
          break;
        }

        // Check each record
        for (const record of data.results) {
          allRecords.push({
            page: currentPage,
            id_no: record.id_no,
            name: `${record.first_name} ${record.last_name}`
          });
          
          if (String(record.id_no || '').trim() === searchId) {
            found = true;
            matchingRecord = record;
            break;
          }
        }

        if (!data.next) {
          break;
        }

        currentPage++;
      } catch (error) {
        break;
      }
    }

    res.json({
      searchedFor: idNumber,
      found: found,
      matchingRecord: matchingRecord ? {
        id_no: matchingRecord.id_no,
        name: `${matchingRecord.first_name} ${matchingRecord.last_name}`,
        foundOnPage: currentPage
      } : null,
      totalRecordsChecked: allRecords.length,
      pagesSearched: currentPage - 1,
      sampleRecords: allRecords.slice(0, 20) // First 20 records
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Format IPRS person data
function formatPersonData(record) {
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
      logger.warn('Could not parse date of birth:', { 
        dateOfBirth: record.date_of_birth,
        idNumber: record.id_no 
      });
    }
  }

  return {
    fullName: fullName.toUpperCase(),
    gender: record.gender?.name || '',
    dateOfBirth: dateOfBirth,
    districtOfBirth: record.district_of_birth || '',
    locationOfBirth: record.location_of_birth || '',
    nationality: record.nationality?.nationality || 'KENYAN',
    // Additional fields
    firstName: record.first_name || '',
    middleName: record.middle_name || '',
    lastName: record.last_name || '',
    idNumber: record.id_no || '',
    // Verification timestamp
    verifiedAt: new Date().toISOString()
  };
}

export default router;
