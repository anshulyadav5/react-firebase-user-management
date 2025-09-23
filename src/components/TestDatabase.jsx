import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { UserService } from '../services/userService';
import { User } from '../models/User';

const TestDatabase = () => {
  const { currentUser } = useAuth();
  const [testResults, setTestResults] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testUsers, setTestUsers] = useState([]);

  const addTestResult = (test, status, message, data = null) => {
    setTestResults(prev => [...prev, {
      id: Date.now(),
      test,
      status,
      message,
      data,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const clearResults = () => {
    setTestResults([]);
  };

  const runAllTests = async () => {
    setIsRunning(true);
    clearResults();
    
    try {
      // Test 1: Create a test user
      addTestResult('Create User', 'running', 'Creating test user...');
      const testUserData = {
        email: `test-${Date.now()}@example.com`,
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
        preferences: {
          theme: 'light',
          notifications: true
        }
      };
      
      const createdUser = await UserService.createUser(testUserData);
      addTestResult('Create User', 'success', 'Test user created successfully', createdUser);
      
      // Test 2: Get user by ID
      addTestResult('Get User', 'running', 'Retrieving user by ID...');
      const retrievedUser = await UserService.getUserById(createdUser.id);
      addTestResult('Get User', 'success', 'User retrieved successfully', retrievedUser);
      
      // Test 3: Update user
      addTestResult('Update User', 'running', 'Updating user data...');
      const updateData = {
        firstName: 'Updated',
        bio: 'This is a test bio'
      };
      const updatedUser = await UserService.updateUser(createdUser.id, updateData);
      addTestResult('Update User', 'success', 'User updated successfully', updatedUser);
      
      // Test 4: Get all users with pagination
      addTestResult('Get Users', 'running', 'Fetching users with pagination...');
      const usersResult = await UserService.getUsers({ limit: 5 });
      addTestResult('Get Users', 'success', `Retrieved ${usersResult.users.length} users`, usersResult);
      setTestUsers(usersResult.users);
      
      // Test 5: Search users
      addTestResult('Search Users', 'running', 'Searching users...');
      const searchResults = await UserService.searchUsers('test');
      addTestResult('Search Users', 'success', `Found ${searchResults.length} users matching "test"`, searchResults);
      
      // Test 6: Update login stats
      if (currentUser) {
        addTestResult('Update Stats', 'running', 'Updating login statistics...');
        await UserService.updateLoginStats(currentUser.uid);
        addTestResult('Update Stats', 'success', 'Login statistics updated');
      }
      
      // Test 7: Delete test user
      addTestResult('Delete User', 'running', 'Deleting test user...');
      await UserService.deleteUser(createdUser.id);
      addTestResult('Delete User', 'success', 'Test user deleted successfully');
      
      addTestResult('All Tests', 'success', 'All database tests completed successfully!');
      
    } catch (error) {
      addTestResult('Test Error', 'error', `Test failed: ${error.message}`, error);
    } finally {
      setIsRunning(false);
    }
  };

  const testUserModel = () => {
    try {
      addTestResult('User Model', 'running', 'Testing User model...');
      
      const userData = {
        id: 'test-123',
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        role: 'admin',
        createdAt: new Date(),
        lastLogin: new Date(),
        loginCount: 5,
        preferences: { theme: 'dark' }
      };
      
      const user = new User(userData);
      
      // Test methods
      const fullName = user.getFullName();
      const initials = user.getInitials();
      const isValid = user.isValid();
      const firestoreData = user.toFirestore();
      
      addTestResult('User Model', 'success', 'User model tests passed', {
        fullName,
        initials,
        isValid,
        firestoreData
      });
      
    } catch (error) {
      addTestResult('User Model', 'error', `User model test failed: ${error.message}`);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Database Testing Suite</h2>
        
        <div className="flex gap-4 mb-6">
          <button
            onClick={runAllTests}
            disabled={isRunning}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            {isRunning ? 'Running Tests...' : 'Run All Tests'}
          </button>
          
          <button
            onClick={testUserModel}
            disabled={isRunning}
            className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Test User Model
          </button>
          
          <button
            onClick={clearResults}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Clear Results
          </button>
        </div>

        {/* Test Results */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900">Test Results</h3>
          
          {testResults.length === 0 ? (
            <p className="text-gray-500 italic">No tests run yet. Click "Run All Tests" to begin.</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {testResults.map((result) => (
                <div
                  key={result.id}
                  className={`p-4 rounded-lg border-l-4 ${
                    result.status === 'success'
                      ? 'bg-green-50 border-green-400'
                      : result.status === 'error'
                      ? 'bg-red-50 border-red-400'
                      : 'bg-blue-50 border-blue-400'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">{result.test}</span>
                        <span
                          className={`px-2 py-1 text-xs rounded-full ${
                            result.status === 'success'
                              ? 'bg-green-100 text-green-800'
                              : result.status === 'error'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {result.status}
                        </span>
                      </div>
                      <p className="text-gray-700 mt-1">{result.message}</p>
                      {result.data && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-800">
                            View Data
                          </summary>
                          <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-x-auto">
                            {JSON.stringify(result.data, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">{result.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Current Users */}
        {testUsers.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Users in Database</h3>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {testUsers.map((user) => (
                <div key={user.id} className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                      {user.firstName?.[0]}{user.lastName?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-sm text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-500">Role: {user.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TestDatabase;