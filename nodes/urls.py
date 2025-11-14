"""
URL configuration for nodes app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path("", views.node_list, name="node-list"),
    path("types/", views.node_types, name="node-types"),
    path("<str:node_id>/schema/", views.node_schema, name="node-schema"),
    path("<str:node_id>/dependent/", views.node_dependent, name="node-dependent"),
    path("<int:node_id>/", views.node_detail, name="node-detail"),
]

# Add OPTIONS handler for all paths (handled by middleware, but explicit for clarity)

