/**
 * DynamicForm - Generic form renderer that handles fields from schema
 * Supports dependencies (single and multi-field)
 */
import { useState, useEffect } from 'react';
import type { Schema, Field } from '../types/node';
import { nodeApi } from '../services/api';

interface DynamicFormProps {
  schema: Schema;
  initialValues?: Record<string, any>;
  nodeType: string;
  onChange?: (values: Record<string, any>) => void;
}

export function DynamicForm({ schema, initialValues = {}, nodeType, onChange }: DynamicFormProps) {
  const [values, setValues] = useState<Record<string, any>>(initialValues);
  const [options, setOptions] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  // Update parent when values change
  useEffect(() => {
    if (onChange) {
      onChange(values);
    }
  }, [values, onChange]);

  // Handle field value changes
  const handleChange = async (fieldName: string, value: any) => {
    const newValues = { ...values, [fieldName]: value };
    setValues(newValues);

    // Find all fields that depend on this field
    for (const field of schema.fields) {
      if (!field.dependsOn || !field.dependsOn.includes(fieldName)) {
        continue;
      }

      // Check if all dependencies are filled
      const ready = field.dependsOn.every((dep) => newValues[dep] != null && newValues[dep] !== '');
      
      if (!ready) {
        // Clear dependent field if dependencies not ready
        setOptions((prev) => ({ ...prev, [field.name]: null }));
        setValues((prev) => ({ ...prev, [field.name]: null }));
        continue;
      }

      // All dependencies ready - fetch dependent options
      setLoading((prev) => ({ ...prev, [field.name]: true }));
      
      try {
        const response = await nodeApi.getDependentOptions(nodeType, {
          field: field.name,
          values: newValues,
        });
        
        setOptions((prev) => ({ ...prev, [field.name]: response.data }));
        
        // If the response is a single value (not an array), set it directly
        if (response.data && !Array.isArray(response.data)) {
          setValues((prev) => ({ ...prev, [field.name]: response.data }));
        }
      } catch (error) {
        console.error(`Error fetching dependent options for ${field.name}:`, error);
      } finally {
        setLoading((prev) => ({ ...prev, [field.name]: false }));
      }
    }
  };

  // Render a single field
  const renderField = (field: Field) => {
    const fieldValue = values[field.name] ?? '';
    const fieldOptions = options[field.name];
    const isLoading = loading[field.name];

    switch (field.type) {
      case 'text':
        return (
          <div key={field.name} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              {field.label || field.name}
              {field.required && <span style={{ color: 'red' }}> *</span>}
            </label>
            <input
              type="text"
              value={fieldValue}
              onChange={(e) => handleChange(field.name, e.target.value)}
              placeholder={field.placeholder}
              required={field.required}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            />
          </div>
        );

      case 'select':
        // Priority: 1) Static options from schema (field.options), 2) Dependent options from API (fieldOptions), 3) Empty array
        // Static options are used for fields like "country" that have predefined choices
        // Dependent options are fetched via API when dependencies are met (e.g., "state" depends on "country")
        const selectOptions = Array.isArray(field.options) 
          ? field.options 
          : (Array.isArray(fieldOptions) ? fieldOptions : []);
        
        return (
          <div key={field.name} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              {field.label || field.name}
              {field.required && <span style={{ color: 'red' }}> *</span>}
              {isLoading && <span style={{ marginLeft: '8px', color: '#666', fontSize: '12px' }}>Loading...</span>}
            </label>
            <select
              value={fieldValue}
              onChange={(e) => handleChange(field.name, e.target.value)}
              required={field.required}
              disabled={isLoading || (field.dependsOn && selectOptions.length === 0)}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
                backgroundColor: isLoading || (field.dependsOn && selectOptions.length === 0) ? '#f5f5f5' : 'white',
              }}
            >
              <option value="">Select {field.label || field.name}</option>
              {selectOptions.map((opt: any) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label || opt.value}
                </option>
              ))}
            </select>
          </div>
        );

      case 'date':
        return (
          <div key={field.name} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              {field.label || field.name}
              {field.required && <span style={{ color: 'red' }}> *</span>}
            </label>
            <input
              type="date"
              value={fieldValue}
              onChange={(e) => handleChange(field.name, e.target.value)}
              required={field.required}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                fontSize: '14px',
              }}
            />
          </div>
        );

      case 'derived':
        // Derived fields are read-only, display the computed value
        const derivedValue = values[field.name];
        
        return (
          <div key={field.name} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px', fontWeight: '500' }}>
              {field.label || field.name}
            </label>
            <div
              style={{
                padding: '12px',
                border: '1px solid #ccc',
                borderRadius: '4px',
                backgroundColor: '#f9f9f9',
                minHeight: '40px',
              }}
            >
              {isLoading ? (
                <span style={{ color: '#666' }}>Loading...</span>
              ) : derivedValue ? (
                typeof derivedValue === 'object' ? (
                  <pre style={{ margin: 0, fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                    {JSON.stringify(derivedValue, null, 2)}
                  </pre>
                ) : (
                  <span>{derivedValue}</span>
                )
              ) : (
                <span style={{ color: '#999' }}>Fill in required fields above</span>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div key={field.name} style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '4px' }}>
              {field.label || field.name}
            </label>
            <input
              type="text"
              value={fieldValue}
              onChange={(e) => handleChange(field.name, e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                border: '1px solid #ccc',
                borderRadius: '4px',
              }}
            />
          </div>
        );
    }
  };

  return (
    <div>
      {schema.fields.map((field) => renderField(field))}
    </div>
  );
}

