from django.db import models
import json


class NodeInstance(models.Model):
    """
    Model to store node instances.
    Each instance represents a configured node with its data.
    """
    name = models.CharField(max_length=255, help_text="User-friendly name for this node instance")
    node_type = models.CharField(max_length=100, help_text="Node identifier (e.g., 'location', 'bank')")
    data = models.JSONField(default=dict, help_text="Field values stored as JSON")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} ({self.node_type})"
