"""
URL configuration for nodes app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path("", views.node_list, name="node-list"),
    path("types/", views.node_types, name="node-types"),
    path("folders/", views.folders_list, name="folders-list"),
    path("folders/sync/", views.folders_sync, name="folders-sync"),
    path("folders/<str:folder_name>/versions/", views.folder_versions, name="folder-versions"),
    path("<str:node_id>/schema/", views.node_schema, name="node-schema"),
    path("<str:node_id>/dependent/", views.node_dependent, name="node-dependent"),
    path("<int:node_id>/", views.node_detail, name="node-detail"),
    path("<int:node_id>/versions/", views.node_versions, name="node-versions"),
    path("<int:node_id>/versions/restore/", views.node_version_restore, name="node-version-restore"),
]

# Add OPTIONS handler for all paths (handled by middleware, but explicit for clarity)

