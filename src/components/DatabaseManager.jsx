/**
 * Database Manager Component
 * Provides a comprehensive interface for managing all database collections
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { logger } from '../utils';
import { 
  collection, 
  getDocs, 
  doc, 
  deleteDoc, 
  addDoc, 
  updateDoc 
} from 'firebase/firestore';
import { db } from '../firebase/config';

const DatabaseManager = () => {
  const { currentUser } = useAuth();
  const [activeCollection, setActiveCollection] = useState('users');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('view'); // view, create, edit
  const [formData, setFormData] = useState({});
  const [stats, setStats] = useState({});

  const collections = Object.values(DatabaseService.COLLECTIONS);

  useEffect(() => {
    loadData();
    loadStats();
  }, [activeCollection]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await DatabaseService.getAll(activeCollection, {
        limit: 100,
        orderBy: 'createdAt',
        orderDirection: 'desc'
      });
      
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const result = await DatabaseService.getStats();
      if (result.success) {
        setStats(result.data);
      }
    } catch (err) {
      logger.error('Failed to load stats:', err);
    }
  };

  const handleCreate = () => {
    setSelectedItem(null);
    setFormData({});
    setModalMode('create');
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setFormData(item);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleView = (item) => {
    setSelectedItem(item);
    setFormData(item);
    setModalMode('view');
    setShowModal(true);
  };

  const handleDelete = async (item) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const result = await DatabaseService.delete(activeCollection, item.id);
      if (result.success) {
        await loadData();
        await loadStats();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      let result;
      if (modalMode === 'create') {
        // Add default fields for specific collections
        if (['emails', 'notifications', 'settings'].includes(activeCollection)) {
          formData.userId = currentUser?.uid;
        }
        if (['projects', 'tasks'].includes(activeCollection)) {
          formData.createdBy = currentUser?.uid;
        }
        result = await DatabaseService.create(activeCollection, formData);
      } else if (modalMode === 'edit') {
        result = await DatabaseService.update(activeCollection, selectedItem.id, formData);
      }

      if (result.success) {
        setShowModal(false);
        await loadData();
        await loadStats();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderFormField = (fieldName, fieldSchema) => {
    const value = formData[fieldName] || '';
    
    if (fieldSchema.enum) {
      return (
        <select
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          value={value}
          onChange={(e) => handleInputChange(fieldName, e.target.value)}
          disabled={modalMode === 'view'}
        >
          <option value="">Select {fieldName}</option>
          {fieldSchema.enum.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      );
    }

    if (fieldSchema.type === 'boolean') {
      return (
        <input
          type="checkbox"
          className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
          checked={value}
          onChange={(e) => handleInputChange(fieldName, e.target.checked)}
          disabled={modalMode === 'view'}
        />
      );
    }

    if (fieldSchema.type === 'number') {
      return (
        <input
          type="number"
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          value={value}
          onChange={(e) => handleInputChange(fieldName, parseFloat(e.target.value) || 0)}
          disabled={modalMode === 'view'}
        />
      );
    }

    if (fieldSchema.type === 'array') {
      return (
        <textarea
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
          rows={3}
          value={Array.isArray(value) ? value.join(', ') : value}
          onChange={(e) => handleInputChange(fieldName, e.target.value.split(', ').filter(Boolean))}
          disabled={modalMode === 'view'}
        />
      );
    }

    return (
      <input
        type="text"
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        value={value}
        onChange={(e) => handleInputChange(fieldName, e.target.value)}
        disabled={modalMode === 'view'}
      />
    );
  };

  const getModelSchema = () => {
    return DatabaseModels[activeCollection] || {};
  };

  const formatValue = (value) => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (Array.isArray(value)) return value.join(', ');
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 ring-1 ring-gray-900/5 p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl shadow-lg">
                <DatabaseIcon className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                  Database Manager
                </h1>
                <p className="text-gray-600 mt-1">Manage all database collections and records</p>
              </div>
            </div>
            <button
              onClick={handleCreate}
              className="group px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <PlusIcon className="w-5 h-5 group-hover:rotate-90 transition-transform duration-200" />
              Create New Record
            </button>
          </div>
        </div>

        {/* Enhanced Collection Tabs */}
        <div className="bg-white/60 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 ring-1 ring-gray-900/5 p-6 mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <FolderIcon className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-800">Collections</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {collections.map(collection => (
              <button
                key={collection}
                onClick={() => setActiveCollection(collection)}
                className={`group relative px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 flex items-center space-x-2 ${
                  activeCollection === collection
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg ring-2 ring-blue-500/20'
                    : 'bg-white/80 text-gray-700 hover:bg-white hover:shadow-md border border-gray-200/50 hover:border-blue-300/50'
                }`}
              >
                <span className="capitalize">{collection}</span>
                {stats[collection] && (
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                    activeCollection === collection
                      ? 'bg-white/20 text-white'
                      : 'bg-blue-100 text-blue-700 group-hover:bg-blue-200'
                  }`}>
                    {stats[collection]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Enhanced Error Display */}
        {error && (
          <div className="mb-8 p-4 bg-red-50/80 backdrop-blur-sm border border-red-200/50 rounded-xl shadow-lg">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 p-1">
                <AlertIcon className="h-5 w-5 text-red-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="flex-shrink-0 p-1 text-red-400 hover:text-red-600 transition-colors duration-200"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Enhanced Data Table */}
        <div className="bg-white/70 backdrop-blur-xl shadow-xl rounded-2xl overflow-hidden border border-white/20 ring-1 ring-gray-900/5">
          {loading ? (
            <div className="flex flex-col justify-center items-center py-16">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200"></div>
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent absolute top-0 left-0"></div>
              </div>
              <p className="text-gray-600 mt-4 font-medium">Loading {activeCollection}...</p>
            </div>
          ) : data.length === 0 ? (
            <div className="text-center py-16">
              <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <InboxIcon className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Records Found</h3>
              <p className="text-gray-500">No data found for {activeCollection} collection</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200/50">
                <thead className="bg-gradient-to-r from-gray-50 to-blue-50/50 backdrop-blur-sm">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center space-x-2">
                      <HashIcon className="w-4 h-4 text-gray-500" />
                      <span>ID</span>
                    </th>
                    {Object.keys(data[0] || {}).slice(0, 5).map(key => (
                      <th key={key} className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        <div className="flex items-center space-x-2">
                          <DocumentIcon className="w-4 h-4 text-gray-400" />
                          <span>{key}</span>
                        </div>
                      </th>
                    ))}
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      <div className="flex items-center space-x-2">
                        <DotsIcon className="w-4 h-4 text-gray-400" />
                        <span>Actions</span>
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white/50 backdrop-blur-sm divide-y divide-gray-200/30">
                  {data.map(item => (
                    <tr key={item.id} className="hover:bg-white/80 transition-all duration-200 group">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900 bg-gray-50/50 group-hover:bg-gray-100/50 transition-colors duration-200">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span>{item.id.slice(0, 8)}...</span>
                        </div>
                      </td>
                      {Object.entries(item).slice(0, 5).map(([key, value]) => (
                        <td key={key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 max-w-[150px] truncate">
                          <div className="flex items-center space-x-2">
                            <span className="text-gray-600">{formatValue(value)}</span>
                          </div>
                        </td>
                      ))}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            className="group/btn inline-flex items-center px-3 py-2 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 gap-2"
                            onClick={() => handleView(item)}
                          >
                            <EyeIcon className="w-3 h-3 group-hover/btn:scale-110 transition-transform duration-200" />
                            View
                          </button>
                          <button
                            className="group/btn inline-flex items-center px-3 py-2 text-xs font-medium text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-gray-500 focus:ring-offset-1 gap-2"
                            onClick={() => handleEdit(item)}
                          >
                            <EditIcon className="w-3 h-3 group-hover/btn:scale-110 transition-transform duration-200" />
                            Edit
                          </button>
                          <button
                            className="group/btn inline-flex items-center px-3 py-2 text-xs font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-red-500 focus:ring-offset-1 gap-2"
                            onClick={() => handleDelete(item)}
                          >
                            <TrashIcon className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto backdrop-blur-sm" tabIndex="-1">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-gradient-to-br from-gray-900/80 via-gray-800/70 to-gray-900/80 transition-opacity" onClick={() => setShowModal(false)}></div>
            
            <div className="inline-block align-bottom bg-white/90 backdrop-blur-xl rounded-2xl text-left overflow-hidden shadow-2xl border border-white/20 transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <div className="bg-gradient-to-br from-white/95 to-gray-50/95 backdrop-blur-xl px-6 pt-6 pb-4 sm:p-8 sm:pb-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                      <DatabaseIcon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                      {modalMode === 'create' ? 'Create' : modalMode === 'edit' ? 'Edit' : 'View'} {activeCollection.slice(0, -1)}
                    </h3>
                  </div>
                  <button
                    type="button"
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all duration-200 hover:scale-105"
                    onClick={() => setShowModal(false)}
                  >
                    <CloseIcon className="w-6 h-6" />
                  </button>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.entries(getModelSchema()).map(([fieldName, fieldSchema]) => {
                      if (fieldName === 'createdAt' || fieldName === 'updatedAt') return null;
                      
                      return (
                        <div key={fieldName} className="space-y-2">
                          <label className="block text-sm font-semibold text-gray-700">
                            {fieldName}
                            {fieldSchema.required && <span className="text-red-500 ml-1">*</span>}
                          </label>
                          <div className="relative">
                            {renderFormField(fieldName, fieldSchema)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="mt-8 flex justify-end space-x-4 pt-6 border-t border-gray-200/50">
                    <button
                      type="button"
                      className="group px-6 py-3 border border-gray-300/50 rounded-xl text-sm font-medium text-gray-700 bg-white/50 hover:bg-gray-50/80 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-300 transition-all duration-200 flex items-center gap-2 hover:scale-105 shadow-sm"
                      onClick={() => setShowModal(false)}
                    >
                      <CloseIcon className="w-4 h-4 transition-transform group-hover:rotate-90" />
                      Cancel
                    </button>
                    {modalMode !== 'view' && (
                      <button
                        type="submit"
                        className="group px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 hover:scale-105 shadow-lg hover:shadow-xl"
                        disabled={loading}
                      >
                        {loading ? (
                          <LoadingIcon className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckIcon className="w-4 h-4 transition-transform group-hover:scale-110" />
                        )}
                        {loading ? 'Saving...' : 'Save'}
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatabaseManager;