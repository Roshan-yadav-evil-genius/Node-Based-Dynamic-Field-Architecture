from django.contrib import admin
from .models import NodeInstance


@admin.register(NodeInstance)
class NodeInstanceAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'node_type', 'created_at', 'updated_at']
    list_filter = ['node_type', 'created_at']
    search_fields = ['name', 'node_type']
    readonly_fields = ['created_at', 'updated_at']
