import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-project-template',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './project-template.component.html',
  styleUrls: ['./project-template.component.scss']
})
export class ProjectTemplateComponent implements OnInit {
  templates: any[] = [];
  filteredTemplates: any[] = [];
  selectedTemplate: any = null;
  searchTerm = '';
  selectedCategory: any = 'all';
  isLoading = false;
  successMessage = '';

  categories = ['all', 'Web Development', 'Mobile App', 'Data Science', 'DevOps', 'Custom'];

  ngOnInit(): void {
    this.loadTemplates();
  }

  loadTemplates(): void {
    this.templates = [
      {
        id: '1',
        name: 'Web Development',
        description: 'Standard web development project setup',
        category: 'Web Development',
        tasks: 12,
        duration: '3-6 months',
        icon: '🌐'
      },
      {
        id: '2',
        name: 'Mobile App Development',
        description: 'iOS and Android app development',
        category: 'Mobile App',
        tasks: 15,
        duration: '4-8 months',
        icon: '📱'
      },
      {
        id: '3',
        name: 'Data Science Project',
        description: 'Machine learning and data analysis',
        category: 'Data Science',
        tasks: 10,
        duration: '2-4 months',
        icon: '📊'
      }
    ];
    this.applyFilters();
  }

  applyFilters(): void {
    this.filteredTemplates = this.templates.filter(template => {
      const matchesSearch = template.name.toLowerCase().includes(this.searchTerm.toLowerCase());
      const matchesCategory = this.selectedCategory === 'all' || !this.selectedCategory || template.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  getFilteredTemplates(): any[] {
    return this.filteredTemplates;
  }

  selectTemplate(template: any): void {
    this.selectedTemplate = template;
  }

  useTemplate(template: any): void {
    this.successMessage = `Using template: ${template.name}. Redirecting to project creation...`;
    setTimeout(() => {
      this.successMessage = '';
      // Navigate to project creation with template
    }, 2000);
  }

  previewTemplate(template: any): void {
    alert(`Preview: ${template.name}\n\nCategory: ${template.category}\nTasks: ${template.tasks}\nDuration: ${template.duration}`);
  }

  editTemplate(template: any): void {
    alert(`Editing: ${template.name}`);
  }

  deleteTemplate(template: any): void {
    if (confirm(`Delete template: ${template.name}?`)) {
      this.templates = this.templates.filter(t => t.id !== template.id);
      this.applyFilters();
      this.successMessage = 'Template deleted successfully';
      setTimeout(() => this.successMessage = '', 3000);
    }
  }
}