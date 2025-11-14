# Low-Code Node Engine Architecture (with Multi-Field Dependency Support)

## 1. Overview
This document explains the full system architecture for a Node-based workflow engine where each node defines its own schema, validation rules, and dependent-field logic. The system uses **generic API endpoints**, allowing the frontend to dynamically render forms and fetch dependent values without any node-specific routing.

This architecture matches modern workflow platforms like **n8n, Node-RED, Airbyte, Alteryx**, and enterprise RPA tools.

The latest enhancement includes **multi-field dependency support**, enabling advanced cases such as bank verification, KYC validation, and payment gateway forms.

---

## 2. High-Level Design Goals
- Each node fully defines its UI schema.
- No node-specific API endpoints.
- Dependent fields automatically update based on user selections.
- Support for **single** and **multiple** dependencies.
- Frontend remains fully generic.
- Backend routes are stable and minimal.
- New nodes can be added without modifying any API.

---

## 3. Core Architecture Components

### **3.1 Node Class Layer (Backend)**
Each node is a Python class that implements:

- `schema()` → defines fields + dependency metadata
- `get_dependent_options(field, values)` → computes derived values based on parent fields

Nodes register themselves in a central **Node Registry**.

### **3.2 Generic Backend APIs**
There are only two endpoints:

1. **POST /nodes/{id}/schema** → returns node schema
2. **POST /nodes/{id}/dependent** → returns dependent field values

These endpoints never change regardless of how many nodes exist.

### **3.3 Dynamic Frontend Engine (React)**
The frontend:
- Renders fields from schema
- Watches for value changes
- Detects dependencies
- Sends dependent requests only when all required parent fields have values

This enables advanced logic such as bank/KYC verification.

---

## 4. Node Schema Definition
Every node returns a JSON-based schema containing:
- field definitions
- field types
- dependency rules
- validation rules (optional)

Example with **single** dependency:
```json
{
  "name": "state",
  "type": "select",
  "dependsOn": ["country"]
}
```

Example with **multiple** dependencies:
```json
{
  "name": "bankInfo",
  "type": "derived",
  "dependsOn": ["accountNumber", "ifsc", "expiry"]
}
```

Dependencies are always expressed as an **array**.

---

## 5. Backend Node Class Example (with Multi-Field Dependency)
```python
class BankNode(BaseNode):
    type = "bankVerification"

    def schema(self):
        return {
            "fields": [
                {"name": "accountNumber", "type": "text"},
                {"name": "ifsc", "type": "text"},
                {"name": "expiry", "type": "date"},
                {
                    "name": "bankInfo",
                    "type": "derived",
                    "dependsOn": ["accountNumber", "ifsc", "expiry"]
                }
            ]
        }

    def get_dependent_options(self, field, values):
        if field != "bankInfo":
            return None

        acc = values.get("accountNumber")
        ifsc = values.get("ifsc")
        expiry = values.get("expiry")

        if not all([acc, ifsc, expiry]):
            return None

        return self.lookup_bank_info(acc, ifsc, expiry)
```

Backend logic remains **node-contained** and **generic**.

---

## 6. Backend API Layer

### **POST /nodes/{id}/schema**
Returns the full node schema.
```python
@router.post("/nodes/{node_id}/schema")
def get_schema(node_id: str):
    node = node_registry.get(node_id)
    return node.schema()
```

### **POST /nodes/{id}/dependent**
Handles single or multiple dependencies.
```python
@router.post("/nodes/{node_id}/dependent")
def dependent_fields(node_id: str, body: dict):
    field = body["field"]
    values = body["values"]

    node = node_registry.get(node_id)
    result = node.get_dependent_options(field, values)

    return {"data": result}
```

Backend never knows which node is being used — the node class handles it.

---

## 7. Frontend Dependency Algorithm (React)
The frontend renders UI based on schema and triggers dependent API calls.

### Algorithm
1. User changes field **X**.
2. Update local values.
3. Find all fields **Y** where `dependsOn` includes X.
4. Check if **all** dependencies for Y are filled.
5. When ready → call dependent API.
6. Update Y's options/data.

### Implementation
```jsx
const handleChange = async (field, value) => {
  const newValues = { ...values, [field]: value };
  setValues(newValues);

  for (const fld of schema.fields) {
    if (!fld.dependsOn) continue;
    if (!fld.dependsOn.includes(field)) continue;

    const ready = fld.dependsOn.every(dep => newValues[dep]);
    if (!ready) continue;

    const res = await axios.post(`/nodes/${nodeId}/dependent`, {
      field: fld.name,
      values: newValues
    });

    setOptions(prev => ({ ...prev, [fld.name]: res.data.data }));
  }
};
```

This works for **any node**, **any field**, **any dependency depth**.

---

## 8. System Flow Diagram
```
Frontend                Backend API             Node Class
   │                        │                       │
   │ POST /schema           │                       │
   ├───────────────────────>│                       │
   │                        ├──────────────────────>│ schema()
   │                        │                       │
   │<───────────────────────┤                       │
   │ Render UI              │                       │
   │                        │                       │
   │ User input changes     │                       │
   │                        │                       │
   │ POST /dependent        │                       │
   ├───────────────────────>│                       │
   │                        ├──────────────────────>│ get_dependent_options()
   │                        │                       │
   │<───────────────────────┤                       │
   │ Update dependent UI    │                       │
```

---

## 9. Supported Dependency Scenarios
### **Single-field dependency**
Country → State

### **Multi-field dependency**
AccountNumber + IFSC + Expiry → BankInfo

### **Chained dependencies**
Country → State → City

### **Mixed dependency types**
Pincode → Address Details (API lookup)

All are handled generically.

---

## 10. Extensibility
This architecture can be extended to include:
- validation rules
- conditional field rendering
- dynamic defaults
- expression-based dependencies
- async validation hooks
- caching for repeated dependent calls

None of these require modifying the API layer.

---

## 11. Why This Architecture Is Ideal
- No hardcoded endpoints
- Easy to add new nodes
- Each node contains its own logic
- Supports complex UI workflows
- Future-proof for advanced low-code features
- React stays fully generic
- Backend stays clean and minimal

This mirrors the architecture of modern workflow and automation platforms.

---

## 12. Conclusion
Your system is now designed with:
- complete node isolation
- perfect generic APIs
- advanced multi-field dependency engine
- scalable schema-driven UI

This architecture is suitable for enterprise-grade automation tools, form builders, low-code engines, and internal workflow systems.

If you want, we can now add:
- Class Diagram (UML)
- Sequence Diagram
- Dependency Engine Algorithm Diagram
- Example nodes for Address, Bank, Payment, KYC