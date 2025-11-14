# Dynamic Node Field Architecture - POC

**Proof of Concept** exploring dynamic node systems and folder-based organization architecture. This POC is designed to understand and demonstrate:

- **Dynamic Node Architecture**: How to build a system where nodes can be dynamically discovered, registered, and used without hardcoded routes or configurations
- **Folder-Based Organization**: How to organize nodes into folders with version management, enabling scalable node management

This is a learning project to understand the architectural patterns used in modern workflow engines like n8n, Node-RED, and similar platforms.

![Demo](demo.png)

## 🎯 Core Problems Being Explored

### 1. Dynamic Node Architecture
- How to discover and register nodes automatically from the filesystem
- How to create generic API endpoints that work for any node without hardcoding
- How to enable nodes to define their own schemas and dependencies
- How to validate node uniqueness and prevent conflicts

### 2. Folder-Based Organization
- How to organize nodes into logical groups (folders)
- How to handle versioning within folders (e.g., `gmail/1.0/`, `gmail/1.1/`)
- How to automatically detect folder structure and node-to-folder mappings
- How to support both versioned and non-versioned node organization

## 🚀 Key Features Demonstrated

- **Dynamic Node Discovery**: Nodes are automatically discovered from folder structure
- **Folder-Based Organization**: Nodes organized into folders with optional versioning
- **Generic API Endpoints**: Single set of endpoints works for all nodes
- **Multi-Field Dependencies**: Support for complex field dependencies
- **Icon System**: Hierarchical icon resolution (node → group → default)
- **Display Names & Descriptions**: User-friendly metadata with tooltip support
- **Unique Identifier Validation**: Automatic validation ensures all node identifiers are unique
- **Version Management**: Track and restore node instance versions

## 🛠️ Technology Stack

### Backend
- **Django 5.2.6**: Web framework
- **Python 3.x**: Programming language
- **SQLite**: Database (development)

### Frontend
- **React 19.2**: UI library
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **Axios**: HTTP client

## 📋 Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- npm or yarn

## 🔧 Installation & Setup

### Backend Setup

1. **Navigate to project root**:
   ```bash
   cd dynamic_node_field_architecture
   ```

2. **Create a virtual environment** (recommended):
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**:
   ```bash
   pip install django
   ```

4. **Run migrations**:
   ```bash
   python manage.py migrate
   ```

5. **Create a superuser** (optional, for admin access):
   ```bash
   python manage.py createsuperuser
   ```

6. **Start the Django server**:
   ```bash
   python manage.py runserver 7878
   ```

The backend API will be available at `http://localhost:7878/api/`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

The frontend will be available at `http://localhost:5173` (or the port shown in terminal)

## 📁 Project Structure

```
dynamic_node_field_architecture/
├── nodes/                          # Django app for node management
│   ├── nodes/                      # Node implementations
│   │   ├── __init__.py            # Main nodes package (DEFAULT_ICON)
│   │   ├── location_node.py      # Example: Location node
│   │   ├── bank_node.py           # Example: Bank verification node
│   │   ├── gmail/                 # Gmail node group
│   │   │   ├── __init__.py        # Group icon configuration
│   │   │   ├── 1.0/               # Version 1.0 nodes
│   │   │   └── 1.1/               # Version 1.1 nodes
│   │   ├── google_drive/          # Google Drive node group
│   │   └── google_sheet/          # Google Sheet node group
│   ├── base.py                    # BaseNode abstract class
│   ├── registry.py                # NodeRegistry singleton
│   ├── models.py                  # NodeInstance model
│   ├── views.py                   # API endpoints
│   ├── urls.py                    # URL routing
│   └── directory_manager.py       # Folder/version management
├── frontend/                       # React frontend
│   ├── src/
│   │   ├── components/            # React components
│   │   │   ├── NodeList.tsx       # Main node list view
│   │   │   ├── NodeTypeSelector.tsx # Node type selection
│   │   │   ├── NodeFormDialog.tsx # Node creation/editing
│   │   │   └── DynamicForm.tsx    # Dynamic form renderer
│   │   ├── services/
│   │   │   └── api.ts             # API client
│   │   └── types/
│   │       └── node.ts            # TypeScript types
│   └── package.json
├── manage.py                       # Django management script
└── README.md                       # This file
```

## 🏗️ Architecture Overview

### Problem 1: Dynamic Node Architecture

**Challenge**: How to build a system where new nodes can be added without modifying API routes or frontend code?

**Solution**: 
- Each node is a Python class that inherits from `BaseNode`
- Nodes register themselves in a central `NodeRegistry`
- Generic API endpoints work for any node by identifier
- Frontend dynamically renders based on node schemas

**Key Components**:
- **BaseNode**: Abstract base class defining node interface
- **NodeRegistry**: Singleton that manages all registered nodes
- **Generic Endpoints**: Routes like `/api/nodes/{identifier}/schema/` work for any node

### Problem 2: Folder-Based Organization

**Challenge**: How to organize nodes into logical groups with version support?

**Solution**:
- Nodes are organized in folders (e.g., `gmail/`, `google_drive/`)
- Folders can contain version subfolders (e.g., `gmail/1.0/`, `gmail/1.1/`)
- `DirectoryManager` automatically scans and maps nodes to folders
- Frontend displays nodes grouped by folder with version information

**Key Components**:
- **DirectoryManager**: Scans filesystem and builds folder structure
- **Folder Structure**: Detects version folders and maps nodes to versions
- **Version Support**: Nodes can exist in multiple versions within same folder

**Folder Organization Patterns**:

1. **Simple Folder Structure** (no versioning):
   ```
   nodes/
   ├── google_drive/
   │   ├── upload_node.py
   │   ├── download_node.py
   │   └── __init__.py  # Contains GROUP_ICON
   ```

2. **Versioned Folder Structure**:
   ```
   nodes/
   ├── gmail/
   │   ├── __init__.py  # Contains GROUP_ICON
   │   ├── 1.0/
   │   │   ├── gmail_send_node.py
   │   │   └── gmail_listener_node.py
   │   └── 1.1/
   │       ├── gmail_send_node.py  # Enhanced version
   │       └── gmail_listener_node.py
   ```

The `DirectoryManager` automatically:
- Detects folder structure
- Identifies version folders (pattern: `\d+\.\d+`)
- Maps each node to its folder and version
- Provides folder-to-nodes and node-to-folder mappings

### Node Definition

Each node class defines:
- **identifier**: Unique identifier (required, validated for uniqueness)
- **display_name**: User-friendly name (optional)
- **description**: Description of node functionality (optional)
- **icon**: Icon URL/path (optional)
- **schema()**: Returns field definitions with dependencies
- **get_dependent_options()**: Computes dependent field values

### Generic API Endpoints

The system uses generic endpoints that work for all nodes:

- `GET /api/nodes/types/` - List all node types
- `GET/POST /api/nodes/{identifier}/schema/` - Get node schema
- `POST /api/nodes/{identifier}/dependent/` - Get dependent field values
- `GET /api/nodes/` - List/create node instances
- `GET/PUT/DELETE /api/nodes/{id}/` - Node instance operations

### Dynamic Frontend Rendering

The React frontend:
- Dynamically renders forms based on schema
- Handles field dependencies automatically
- Shows icons, descriptions, and metadata
- Displays nodes organized by folders and versions

## 📝 Creating a Node

### Step 1: Create Node Class

Create a new Python file in the appropriate folder (e.g., `nodes/nodes/my_group/my_node.py`):

```python
from typing import Dict, Any, Optional
from ...base import BaseNode

class MyCustomNode(BaseNode):
    """
    Description of what this node does.
    """
    identifier = "my_custom_node"  # Required: unique identifier
    display_name = "My Custom Node"  # Optional: user-friendly name
    description = "This node does something useful."  # Optional: description
    icon = "https://example.com/icon.png"  # Optional: icon URL

    def schema(self) -> Dict[str, Any]:
        return {
            "fields": [
                {
                    "name": "input_field",
                    "type": "text",
                    "label": "Input Field",
                    "required": True,
                    "placeholder": "Enter value"
                },
                {
                    "name": "dependent_field",
                    "type": "select",
                    "label": "Dependent Field",
                    "required": True,
                    "dependsOn": ["input_field"]  # Single dependency
                }
            ]
        }

    def get_dependent_options(self, field: str, values: Dict[str, Any]) -> Optional[Any]:
        if field == "dependent_field":
            input_value = values.get("input_field")
            if not input_value:
                return None
            # Return options based on input_value
            return [
                {"value": "option1", "label": "Option 1"},
                {"value": "option2", "label": "Option 2"}
            ]
        return None
```

### Step 2: Register the Node

In your group's `__init__.py` (e.g., `nodes/nodes/my_group/__init__.py`):

```python
from .my_node import MyCustomNode
from ...registry import node_registry

# Register the node
node_registry.register(MyCustomNode)
```

### Step 3: Add Group Icon (Optional)

In your group's `__init__.py`:

```python
# Group icon for My Group nodes (file path/URL)
GROUP_ICON = "/icons/my-group.svg"
```

### Node Attributes

#### Required Attributes
- **identifier**: Unique string identifier (validated for uniqueness)

#### Optional Attributes
- **display_name**: User-friendly name (defaults to class name if not set)
- **description**: Description shown in tooltips
- **icon**: Icon URL/path (resolved via hierarchy: node → group → default)

### Field Types

Supported field types:
- `text`: Text input
- `select`: Dropdown selection
- `date`: Date picker
- `derived`: Computed/read-only field

### Dependencies

Fields can depend on one or multiple parent fields:

```python
# Single dependency
{"name": "state", "dependsOn": ["country"]}

# Multiple dependencies
{"name": "bankInfo", "dependsOn": ["accountNumber", "ifsc", "expiry"]}
```

## 🔌 API Documentation

### Base URL
```
http://localhost:7878/api/nodes/
```

### Endpoints

#### List Node Types
```http
GET /api/nodes/types/
```

**Response:**
```json
[
  {
    "identifier": "location",
    "name": "Location",
    "description": "Selects location with country and state fields..."
  }
]
```

#### Get Node Schema
```http
GET /api/nodes/{identifier}/schema/
POST /api/nodes/{identifier}/schema/
```

**Response:**
```json
{
  "fields": [
    {
      "name": "country",
      "type": "select",
      "label": "Country",
      "required": true,
      "options": [...]
    }
  ],
  "icon": "https://example.com/icon.png"
}
```

#### Get Dependent Field Values
```http
POST /api/nodes/{identifier}/dependent/
```

**Request:**
```json
{
  "field": "state",
  "values": {
    "country": "USA"
  }
}
```

**Response:**
```json
{
  "data": [
    {"value": "California", "label": "California"},
    {"value": "New York", "label": "New York"}
  ]
}
```

#### List Node Instances
```http
GET /api/nodes/
```

**Query Parameters:**
- `folder`: Filter by folder name
- `version`: Filter by version

**Response:**
```json
[
  {
    "id": 1,
    "name": "My Node Instance",
    "node_type": "location",
    "data": {...},
    "folder": "location",
    "version": "0.1",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
]
```

#### Create Node Instance
```http
POST /api/nodes/
```

**Request:**
```json
{
  "name": "My Node Instance",
  "node_type": "location",
  "data": {
    "country": "USA",
    "state": "California"
  }
}
```

#### Get Folder Structure
```http
GET /api/nodes/folders/
```

**Response:**
```json
{
  "gmail": {
    "name": "gmail",
    "versions": ["1.0", "1.1"],
    "node_count": 4,
    "nodes": ["gmail_send_v1", "gmail_listener_v1", ...],
    "node_versions": {
      "gmail_send_v1": "1.0",
      "gmail_send_v1_1": "1.1"
    }
  }
}
```

## 🎨 Frontend Features

### Node Selection
- Browse nodes organized by folders
- Filter by version
- See icons, display names, and descriptions
- Info icon (ℹ️) shows description on hover

### Dynamic Form Rendering
- Forms automatically generated from schema
- Real-time dependency resolution
- Field validation
- Support for all field types

### Icon Display
- Node-specific icons
- Group icons as fallback
- Default icon as final fallback
- Icons displayed in node list and selector

### Version Management
- View version history for node instances
- Restore previous versions
- Automatic version tracking on updates

## 💡 Usage Examples

### Example 1: Single-Field Dependency (Location Node)

```python
# Backend: LocationNode
# State depends on Country

# User selects "USA" → Frontend calls:
POST /api/nodes/location/dependent/
{
  "field": "state",
  "values": {"country": "USA"}
}

# Response: List of US states
```

### Example 2: Multi-Field Dependency (Bank Node)

```python
# Backend: BankNode
# BankInfo depends on AccountNumber, IFSC, and Expiry

# User fills all three fields → Frontend calls:
POST /api/nodes/bankVerification/dependent/
{
  "field": "bankInfo",
  "values": {
    "accountNumber": "123456",
    "ifsc": "IFSC001",
    "expiry": "2025-12-31"
  }
}

# Response: Bank verification result
```

## 🔍 Icon Resolution Hierarchy

Icons are resolved in the following order:

1. **Node Icon**: `node.icon` (if defined)
2. **Group Icon**: `GROUP_ICON` from group's `__init__.py` (if defined)
3. **Default Icon**: `DEFAULT_ICON` from `nodes/nodes/__init__.py`
4. **None**: If no icon is found

### Setting Icons

**Node-level icon:**
```python
class MyNode(BaseNode):
    icon = "https://example.com/node-icon.png"
```

**Group-level icon:**
```python
# In nodes/nodes/my_group/__init__.py
GROUP_ICON = "/icons/my-group.svg"
```

**Default icon:**
```python
# In nodes/nodes/__init__.py
DEFAULT_ICON = "/icons/default-node.svg"
```

## ✅ Identifier Validation

The system automatically validates that all node identifiers are unique:

- **On Registration**: Raises `ValueError` if duplicate identifier is detected
- **On Startup**: Validates all registered nodes in `apps.py.ready()`

**Error Example:**
```
ValueError: Duplicate identifier 'my_node' found. 
Both MyNodeClass1 and MyNodeClass2 use the same identifier.
```

## 🧪 Development Guide

### Adding a New Node

1. Create node class file in appropriate folder
2. Define `identifier`, `schema()`, and `get_dependent_options()`
3. Add optional `display_name`, `description`, and `icon`
4. Register in group's `__init__.py`
5. Restart Django server to validate

### Testing Dependencies

1. Create a node instance via frontend
2. Fill parent field(s)
3. Verify dependent field updates automatically
4. Check browser console for API calls

### Icon Testing

1. Set icon at node, group, or default level
2. Verify icon appears in frontend
3. Test fallback hierarchy by removing icons

## 📚 Example Nodes

The project includes several example nodes:

- **LocationNode**: Single-field dependency (Country → State)
- **BankNode**: Multi-field dependency (Account + IFSC + Expiry → BankInfo)
- **Gmail Nodes**: Email sending and listening (multiple versions)
- **Google Drive Nodes**: File operations (upload, download, list, delete, share)
- **Google Sheet Nodes**: Spreadsheet operations (create, update, delete)

## 🤝 Contributing

When adding new nodes:

1. Ensure `identifier` is unique
2. Add meaningful `display_name` and `description`
3. Test dependencies thoroughly
4. Follow existing code patterns
5. Update documentation if needed

## 🎓 Learning Objectives

This POC was created to understand:

1. **Dynamic Node Architecture**
   - How to build extensible systems where nodes can be added without code changes
   - How generic APIs can serve any node type
   - How to validate and manage node registrations

2. **Folder-Based Organization**
   - How to organize code into logical groups
   - How to handle versioning within organizational structures
   - How to automatically discover and map nodes to their organizational units

3. **Scalability Patterns**
   - How to build systems that scale with new node types
   - How to maintain organization as the number of nodes grows
   - How to support multiple versions of the same functionality

## 📄 License

This is a proof-of-concept project for learning and understanding architectural patterns.

## 🔗 Related Documentation

- See `node_engine_architecture.md` for detailed architecture documentation
- Django documentation: https://docs.djangoproject.com/
- React documentation: https://react.dev/

## 🐛 Troubleshooting

### Duplicate Identifier Error
- Check all node classes for duplicate `identifier` values
- Ensure each node has a unique identifier

### Icons Not Showing
- Verify icon URLs are accessible
- Check browser console for 404 errors
- Ensure icon hierarchy is set correctly

### Dependencies Not Working
- Verify `dependsOn` array in schema
- Check `get_dependent_options()` implementation
- Ensure all parent fields have values before dependent call

### Frontend Not Connecting
- Verify backend is running on port 7878
- Check CORS settings in Django
- Verify API base URL in `frontend/src/services/api.ts`

