import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext()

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

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

// Default users for testing
const defaultUsers = [
  // Admin
  {
    id: 'admin_001',
    serviceNumber: 'ADM001',
    email: 'admin@judiciary.go.ke',
    phone: '+254700000001',
    password: 'Admin@123',
    role: 'admin',
    userType: 'judiciary',
    firstName: 'System',
    lastName: 'Administrator',
    profileCompleted: true
  },
  // Chief Justice
  {
    id: 'cj_001',
    serviceNumber: 'CJ001',
    email: 'chief.justice@judiciary.go.ke',
    phone: '+254700000002',
    password: 'ChiefJustice@123',
    role: 'chief_justice',
    userType: 'judiciary',
    firstName: 'Martha',
    lastName: 'Koome',
    profileCompleted: true
  },
  // Judge
  {
    id: 'judge_001',
    serviceNumber: 'JUD001',
    email: 'judge.omollo@judiciary.go.ke',
    phone: '+254700000003',
    password: 'Judge@123',
    role: 'judge',
    userType: 'judiciary',
    firstName: 'Peter',
    lastName: 'Ochieng',
    profileCompleted: true
  },
  // Clerk
  {
    id: 'clerk_001',
    serviceNumber: 'CLK001',
    email: 'clerk@judiciary.go.ke',
    phone: '+254700000004',
    password: 'Clerk@123',
    role: 'clerk',
    userType: 'judiciary',
    firstName: 'Claire',
    lastName: 'Sidi',
    fullName: 'Claire Sidi',
    profileCompleted: true
  },
  // Citizen
  {
    id: 'citizen_001',
    email: 'citizen@example.com',
    phone: '+254700000005',
    password: 'Citizen@123',
    role: 'citizen',
    userType: 'citizen',
    firstName: 'John',
    lastName: 'Mwangi',
    profileCompleted: true
  },
  // Elder
  {
    id: 'elder_001',
    email: 'elder@example.com',
    phone: '+254700000006',
    password: 'Elder@123',
    role: 'elder',
    userType: 'citizen',
    firstName: 'Samuel',
    lastName: 'Chebet',
    profileCompleted: true
  }
]

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [signupData, setSignupData] = useState({})

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        // Load signup data from localStorage first
        const storedSignupData = localStorage.getItem('signupData')
        if (storedSignupData) {
          try {
            const parsedSignupData = JSON.parse(storedSignupData)
            setSignupData(parsedSignupData)
            console.log('Loaded signup data from localStorage:', parsedSignupData)
          } catch (error) {
            console.error('Error parsing stored signup data:', error)
            localStorage.removeItem('signupData')
          }
        }

        // Check for stored user session
        const storedUser = localStorage.getItem('user')
        if (storedUser) {
          // Verify the stored user with the backend
          const apiUrl = getApiBaseUrl();
          const response = await fetch(`${apiUrl}/users/me`, {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              const userData = {
                id: data.data.user_id,
                user_id: data.data.user_id,
                email: data.data.email,
                phone: data.data.phone,
                role: data.data.role,
                userType: data.data.role === 'citizen' || data.data.role === 'elder' ? 'citizen' : 'judiciary',
                firstName: data.data.first_name,
                lastName: data.data.last_name,
                first_name: data.data.first_name,
                last_name: data.data.last_name,
                profileCompleted: true,
                fullName: data.data.fullName || `${data.data.first_name} ${data.data.last_name}`,
                // Map profile data fields
                phoneNumber: data.data.phoneNumber || data.data.phone,
                emailAddress: data.data.emailAddress || data.data.email,
                idNumber: data.data.idNumber || data.data.id_number,
                gender: data.data.gender,
                dateOfBirth: data.data.dateOfBirth,
                districtOfBirth: data.data.districtOfBirth,
                locationOfBirth: data.data.locationOfBirth,
                county: data.data.county,
                subCounty: data.data.subCounty,
                location: data.data.location,
                postalAddress: data.data.postalAddress,
                documents: data.data.documents || {}
              }
              setUser(userData);
              return;
            }
          }

          // If backend verification fails, clear local storage
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('Auth check error:', error);
        // If there's an error, clear local storage
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    checkAuthStatus();
  }, [])

  const login = async (identifier, password, userType) => {
    try {
      // First try backend authentication
      const apiUrl = getApiBaseUrl();
      console.log('AuthContext: Attempting backend login with:', { identifier, userType });
      
      const response = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ identifier, password }),
      });

      const data = await response.json();
      console.log('AuthContext: Backend login response:', { status: response.status, success: data.success, message: data.message });

      if (response.ok && data.success) {
        const userData = {
          id: data.data.user.user_id,
          user_id: data.data.user.user_id,
          email: data.data.user.email,
          phone: data.data.user.phone,
          role: data.data.user.role,
          userType: data.data.user.role === 'citizen' || data.data.user.role === 'elder' ? 'citizen' : 'judiciary',
          firstName: data.data.user.first_name,
          lastName: data.data.user.last_name,
          first_name: data.data.user.first_name,
          last_name: data.data.user.last_name,
          profileCompleted: true,
          fullName: data.data.user.fullName || `${data.data.user.first_name} ${data.data.user.last_name}`,
          serviceNumber: data.data.user.service_number,
          // Map profile data fields
          phoneNumber: data.data.user.phoneNumber || data.data.user.phone,
          emailAddress: data.data.user.emailAddress || data.data.user.email,
          idNumber: data.data.user.idNumber || data.data.user.id_number,
          gender: data.data.user.gender,
          dateOfBirth: data.data.user.dateOfBirth,
          districtOfBirth: data.data.user.districtOfBirth,
          locationOfBirth: data.data.user.locationOfBirth,
          county: data.data.user.county,
          subCounty: data.data.user.subCounty,
          location: data.data.user.location,
          postalAddress: data.data.user.postalAddress,
          documents: data.data.user.documents || {}
        }

        setUser(userData)
        try {
          localStorage.setItem('user', JSON.stringify(userData))
        } catch (storageError) {
          console.error('localStorage error in login (backend):', storageError)
          // Continue without localStorage - user will be in memory for this session
          console.log('Continuing without localStorage - user will be in memory for this session only')
        }
        return userData
      } else {
        console.log('Backend authentication failed:', data.message);
        throw new Error(data.message || 'Authentication failed');
      }
    } catch (error) {
      console.log('Backend authentication error:', error);
      
      // Only use fallback for network errors, not for authentication failures
      if (error.message.includes('fetch') || error.message.includes('Failed to fetch')) {
        console.log('Network error detected, trying local fallback');
        
        // Fallback to local authentication with default users
        console.log('Attempting local authentication with identifier:', identifier);

        const user = defaultUsers.find(u => {
          // For judiciary staff, check service number
          if (userType === 'judiciary' && u.serviceNumber) {
            return u.serviceNumber.toLowerCase() === identifier.toLowerCase() && u.password === password;
          }
          // For citizens, check email
          return u.email.toLowerCase() === identifier.toLowerCase() && u.password === password;
        });

        if (!user) {
          throw new Error('Invalid credentials');
        }

        // Verify user type matches
        if (user.userType !== userType) {
          throw new Error('Invalid user type for this account');
        }

        setUser(user);
        try {
          localStorage.setItem('user', JSON.stringify(user));
        } catch (storageError) {
          console.error('localStorage error in login (local):', storageError);
          // Continue without localStorage - user will be in memory for this session
          console.log('Continuing without localStorage - user will be in memory for this session only');
        }
        return user;
      } else {
        // Re-throw authentication errors
        throw error;
      }
    }
  }

  const logout = async () => {
    try {
      // Call backend logout endpoint
      const apiUrl = getApiBaseUrl();
      await fetch(`${apiUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local state regardless of backend response
      setUser(null)
      setSignupData({})
      localStorage.removeItem('user')
      localStorage.removeItem('signupData')
    }
  }

  const refreshUser = useCallback(async () => {
    try {
      const apiUrl = getApiBaseUrl();
      const response = await fetch(`${apiUrl}/users/me`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          const userData = {
            id: data.data.user_id,
            user_id: data.data.user_id,
            email: data.data.email,
            phone: data.data.phone,
            role: data.data.role,
            userType: data.data.role === 'citizen' || data.data.role === 'elder' ? 'citizen' : 'judiciary',
            firstName: data.data.first_name,
            lastName: data.data.last_name,
            first_name: data.data.first_name,
            last_name: data.data.last_name,
            profileCompleted: true,
            fullName: data.data.fullName || `${data.data.first_name} ${data.data.last_name}`,
            // Map profile data fields
            phoneNumber: data.data.phoneNumber || data.data.phone,
            emailAddress: data.data.emailAddress || data.data.email,
            idNumber: data.data.idNumber || data.data.id_number,
            gender: data.data.gender,
            dateOfBirth: data.data.dateOfBirth,
            districtOfBirth: data.data.districtOfBirth,
            locationOfBirth: data.data.locationOfBirth,
            county: data.data.county,
            subCounty: data.data.subCounty,
            location: data.data.location,
            postalAddress: data.data.postalAddress,
            documents: data.data.documents || {}
          }
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          return userData;
        }
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  }, [])

  const updateSignupData = (data) => {
    const newSignupData = { ...signupData, ...data }
    setSignupData(newSignupData)
    try {
      localStorage.setItem('signupData', JSON.stringify(newSignupData))
    } catch (storageError) {
      console.error('localStorage error in updateSignupData:', storageError)
      // Continue without localStorage - signup data will be in memory for this session
      console.log('Continuing without localStorage - signup data will be in memory for this session only')
    }
  }

  const completeSignup = async (profileData) => {
    try {
      console.log('Completing signup with profile data:', profileData)
      console.log('Current signup data:', signupData)

      // Validate essential data
      if (!signupData.phone || !signupData.email) {
        throw new Error('Missing signup data (phone/email). Please restart the registration process.')
      }

      if (!profileData.idNumber || !profileData.fullName) {
        throw new Error('Missing required profile data (ID number/full name).')
      }

      // Create new user with profile data
      const newUser = {
        id: `user_${Date.now()}`,
        ...signupData,
        ...profileData,
        profileCompleted: true
      }

      console.log('Creating new user:', newUser)

      // Create a lightweight version of the user object for localStorage
      const storageUser = { ...newUser };

      // The documents should already be lightweight (only paths, not actual files)
      // But let's make sure we're not storing any unnecessary data
      if (storageUser.documents) {
        // Ensure we're only storing metadata and file paths
        const documentsMetadata = {};
        Object.keys(storageUser.documents).forEach(docType => {
          if (storageUser.documents[docType]) {
            documentsMetadata[docType] = {
              filePath: storageUser.documents[docType].filePath,
              fileUrl: storageUser.documents[docType].fileUrl,
              preview: storageUser.documents[docType].preview, // Preserve preview URL
              fileName: storageUser.documents[docType].fileName,
              fileType: storageUser.documents[docType].fileType,
              fileSize: storageUser.documents[docType].fileSize,
              uploaded: true
            };
          } else {
            documentsMetadata[docType] = null;
          }
        });
        storageUser.documents = documentsMetadata;
      }

      // Try to save to localStorage
      try {
        localStorage.setItem('user', JSON.stringify(storageUser))
      } catch (storageError) {
        console.error('localStorage error:', storageError)
        // Try again with even more minimal data if still failing
        try {
          const minimalUser = {
            id: storageUser.id,
            email: storageUser.email,
            phone: storageUser.phone,
            fullName: storageUser.fullName,
            idNumber: storageUser.idNumber,
            profileCompleted: true,
            documentsUploaded: !!storageUser.documents
          };
          localStorage.setItem('user', JSON.stringify(minimalUser));
          console.log('Saved minimal user data to localStorage');
        } catch (minimalStorageError) {
          console.error('Minimal localStorage error:', minimalStorageError);
          throw new Error('Failed to save user data. Please check your browser storage settings.');
        }
      }

      // Register user with backend
      let registeredUserId = null;
      try {
        const apiUrl = getApiBaseUrl();
        const response = await fetch(`${apiUrl}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: newUser.email,
            phone: newUser.phone,
            password: newUser.password || 'defaultPassword123', // Should be set during signup
            first_name: newUser.firstName || newUser.fullName.split(' ')[0],
            last_name: newUser.lastName || newUser.fullName.split(' ').slice(1).join(' '),
            id_number: newUser.idNumber,
            role: newUser.role || 'citizen',
            // Pass profile data to be saved in user_details table
            gender: profileData.gender,
            date_of_birth: profileData.dateOfBirth,
            district_of_birth: profileData.districtOfBirth,
            location_of_birth: profileData.locationOfBirth,
            county: profileData.county,
            sub_county: profileData.subCounty,
            location: profileData.location,
            postal_address: profileData.postalAddress
          })
        });

        const data = await response.json();
        if (response.ok && data.success) {
          console.log('User registered with backend:', data);
          registeredUserId = data.data.user_id;

          // Update user with backend ID
          newUser.user_id = registeredUserId;

          // No need to make separate profile update call since it's handled in registration

          // Update localStorage with backend ID
          try {
            localStorage.setItem('user', JSON.stringify({
              ...storageUser,
              user_id: registeredUserId
            }));
          } catch (error) {
            console.error('Failed to update localStorage with user_id:', error);
          }
        } else {
          console.warn('Backend registration failed, continuing with local user:', data);
        }
      } catch (error) {
        console.error('Error registering with backend:', error);
        // Continue with local user even if backend registration fails
      }

      setUser(newUser)

      // Clean up signup data
      localStorage.removeItem('signupData')
      setSignupData({})

      console.log('Signup completed successfully')
      return newUser
    } catch (error) {
      console.error('Complete signup error:', error)
      throw error
    }
  }

  const value = {
    user,
    loading,
    signupData,
    login,
    logout,
    refreshUser,
    updateSignupData,
    completeSignup
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
