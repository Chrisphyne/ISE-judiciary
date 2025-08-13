import fetch from 'node-fetch';

const IPRS_API_URL = 'https://internal-portal.virtualpolicestation.com/vps/api/v0/iprs-persons';
const IPRS_API_TOKEN = 'bfe589e3b29f68e0c3dd506d3a2c6f3996813fbf';

/**
 * Function to verify an ID number using the IPRS API
 * @param {string} idNumber - The Kenyan national ID number to verify
 * @returns {Promise<object|null>} - Person details if found, null if not found
 */
async function verifyIDNumber(idNumber) {
    console.log(`🔍 Verifying ID Number: ${idNumber}`);
    console.log('='.repeat(50));

    try {
        let currentPage = 1;
        let totalCount = 0;
        let searchedRecords = 0;

        while (true) {
            const url = `${IPRS_API_URL}?page=${currentPage}`;
            
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${IPRS_API_TOKEN}`,
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json();
            
            if (currentPage === 1) {
                totalCount = data.count;
                console.log(`📊 Total records in database: ${totalCount}`);
            }

            if (!data.results || !Array.isArray(data.results)) {
                throw new Error('Invalid API response format');
            }

            searchedRecords += data.results.length;
            
            // Search current page for the target ID
            const targetRecord = data.results.find(person => 
                person.id_no === idNumber
            );

            if (targetRecord) {
                // Found the record - format and return the data
                const fullName = [
                    targetRecord.first_name,
                    targetRecord.middle_name,
                    targetRecord.last_name
                ].filter(Boolean).join(' ');

                const personData = {
                    idNumber: targetRecord.id_no,
                    fullName: fullName,
                    firstName: targetRecord.first_name,
                    middleName: targetRecord.middle_name,
                    lastName: targetRecord.last_name,
                    gender: targetRecord.gender?.name || null,
                    dateOfBirth: targetRecord.date_of_birth ? new Date(targetRecord.date_of_birth).toISOString().split('T')[0] : null,
                    nationality: targetRecord.nationality?.nationality || null,
                    countyOfBirth: targetRecord.county_of_birth || null,
                    districtOfBirth: targetRecord.district_of_birth || null,
                    verified: true,
                    searchedRecords: searchedRecords,
                    foundOnPage: currentPage
                };

                console.log('\n🎉 ✅ ID VERIFICATION SUCCESSFUL!');
                console.log('='.repeat(40));
                console.log(`📋 ID Number: ${personData.idNumber}`);
                console.log(`👤 Full Name: ${personData.fullName}`);
                console.log(`⚧ Gender: ${personData.gender}`);
                console.log(`🎂 Date of Birth: ${personData.dateOfBirth}`);
                console.log(`🌍 Nationality: ${personData.nationality}`);
                console.log(`📍 County of Birth: ${personData.countyOfBirth || 'Not available'}`);
                console.log(`🏢 District of Birth: ${personData.districtOfBirth || 'Not available'}`);
                console.log(`📊 Found on page ${currentPage} after searching ${searchedRecords} records`);

                return personData;
            }

            // Check if there's a next page
            if (!data.next) {
                console.log(`\n❌ ID NOT FOUND`);
                console.log(`📊 Searched all ${currentPage} pages (${searchedRecords} records)`);
                return null;
            }

            currentPage++;
            
            // Progress indicator
            if (currentPage % 10 === 0) {
                console.log(`📄 Searched ${currentPage} pages (${searchedRecords} records)...`);
            }

            // Safety check - don't search more than 100 pages without user consent
            if (currentPage > 100) {
                console.log(`\n⚠️ Stopped at page 100 for safety. Searched ${searchedRecords} records.`);
                console.log('If the ID exists, it might be in later pages.');
                return null;
            }

            // Small delay to be respectful to the API
            await new Promise(resolve => setTimeout(resolve, 50));
        }

    } catch (error) {
        console.log(`❌ Error during verification: ${error.message}`);
        return null;
    }
}

// Test the function with the target ID
async function main() {
    console.log('🏛️ IPRS ID VERIFICATION TEST');
    console.log('='.repeat(60));
    
    const testIds = ['38007291', '28033735', '35029142'];
    
    for (const idNumber of testIds) {
        const result = await verifyIDNumber(idNumber);
        
        if (result) {
            console.log('\n✅ VERIFICATION RESULT:');
            console.log(JSON.stringify(result, null, 2));
        } else {
            console.log(`\n❌ ID ${idNumber} could not be verified.`);
        }
        
        console.log('\n' + '='.repeat(60));
        
        // Wait a bit between tests
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
}

// Run the tests
main().catch(console.error);
