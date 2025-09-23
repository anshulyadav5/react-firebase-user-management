import { useState, useCallback } from 'react';
import { logger } from '../utils';

/**
 * Custom hook for form handling
 * @param {Object} initialValues - Initial form values
 * @param {Function} validationSchema - Validation function
 * @param {Function} onSubmit - Submit handler function
 * @returns {Object} - Form state and handlers
 */
export const useForm = (initialValues = {}, validationSchema = null, onSubmit = null) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle input changes
  const handleChange = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  }, [errors]);

  // Handle input blur (mark as touched)
  const handleBlur = useCallback((name) => {
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));

    // Validate field on blur if validation schema exists
    if (validationSchema && touched[name]) {
      validateField(name, values[name]);
    }
  }, [validationSchema, touched, values, validateField]);

  // Validate a single field
  const validateField = useCallback((name, value) => {
    if (!validationSchema) return true;

    try {
      const fieldSchema = validationSchema[name];
      if (fieldSchema) {
        fieldSchema(value);
        setErrors(prev => ({
          ...prev,
          [name]: ''
        }));
        return true;
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        [name]: error.message
      }));
      return false;
    }
    return true;
  }, [validationSchema]);

  // Validate all fields
  const validateForm = useCallback(() => {
    if (!validationSchema) return true;

    const newErrors = {};
    let isValid = true;

    Object.keys(values).forEach(name => {
      try {
        const fieldSchema = validationSchema[name];
        if (fieldSchema) {
          fieldSchema(values[name]);
        }
      } catch (error) {
        newErrors[name] = error.message;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [values, validationSchema]);

  // Handle form submission
  const handleSubmit = useCallback(async (e) => {
    if (e) e.preventDefault();

    setIsSubmitting(true);
    
    // Mark all fields as touched
    const allTouched = Object.keys(values).reduce((acc, key) => {
      acc[key] = true;
      return acc;
    }, {});
    setTouched(allTouched);

    // Validate form
    const isValid = validateForm();

    if (isValid && onSubmit) {
      try {
        await onSubmit(values);
      } catch (error) {
        logger.error('Form submission error:', error);
      }
    }

    setIsSubmitting(false);
  }, [values, validateForm, onSubmit]);

  // Reset form
  const reset = useCallback(() => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  // Set form values
  const setFormValues = useCallback((newValues) => {
    setValues(prev => ({
      ...prev,
      ...newValues
    }));
  }, []);

  // Get field props for easy integration with input components
  const getFieldProps = useCallback((name) => ({
    name,
    value: values[name] || '',
    onChange: (e) => {
      const value = e.target ? e.target.value : e;
      handleChange(name, value);
    },
    onBlur: () => handleBlur(name),
    error: touched[name] ? errors[name] : ''
  }), [values, errors, touched, handleChange, handleBlur]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset,
    setFormValues,
    getFieldProps,
    validateForm,
    validateField
  };
};