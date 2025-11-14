"""
Gmail node implementations.
All versions are imported here and automatically registered.
"""
import importlib.util
import sys
from pathlib import Path

# Group icon for Gmail nodes (file path/URL)
# Not set - will use default icon from nodes/nodes/__init__.py
# GROUP_ICON = None

# Get the gmail directory path
gmail_dir = Path(__file__).parent

# Import version 1.0
try:
    v1_0_init = gmail_dir / "1.0" / "__init__.py"
    if v1_0_init.exists():
        spec = importlib.util.spec_from_file_location("nodes.nodes.gmail.v1_0", v1_0_init)
        if spec and spec.loader:
            v1_0_module = importlib.util.module_from_spec(spec)
            sys.modules["nodes.nodes.gmail.v1_0"] = v1_0_module
            spec.loader.exec_module(v1_0_module)
except Exception as e:
    pass

# Import version 1.1
try:
    v1_1_init = gmail_dir / "1.1" / "__init__.py"
    if v1_1_init.exists():
        spec = importlib.util.spec_from_file_location("nodes.nodes.gmail.v1_1", v1_1_init)
        if spec and spec.loader:
            v1_1_module = importlib.util.module_from_spec(spec)
            sys.modules["nodes.nodes.gmail.v1_1"] = v1_1_module
            spec.loader.exec_module(v1_1_module)
except Exception as e:
    pass

