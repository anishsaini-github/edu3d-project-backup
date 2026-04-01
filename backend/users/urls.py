from django.urls import path
from .views import RegisterView, Model3DListCreateView, StudentListView

urlpatterns = [
    path('register/', RegisterView.as_view()),
    path("models/", Model3DListCreateView.as_view()),
    path("students/", StudentListView.as_view()),
]
