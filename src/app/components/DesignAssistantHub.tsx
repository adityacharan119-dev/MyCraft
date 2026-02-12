import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Card } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import AIBot from './AIBot';
import AdvancedCustomizer from './AdvancedCustomizer';
import EffectsEditor from './EffectsEditor';
import LayerBlendingEditor from './LayerBlendingEditor';
import { Palette, Layers, Sparkles, Wand2, MessageCircle } from 'lucide-react';

interface DesignProject {
  id: string;
  name: string;
  productType: string;
  createdAt: Date;
}

/**
 * DesignAssistantHub
 * 
 * Complete design suite combining all customization tools with AI assistance
 * Features:
 * - Layer-based design creation
 * - Advanced effects editing
 * - Blend mode management
 * - AI design suggestions
 * - Project management
 */
export const DesignAssistantHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState('design');
  const [projects, setProjects] = useState<DesignProject[]>([
    {
      id: '1',
      name: 'Summer Collection',
      productType: 'tshirt',
      createdAt: new Date()
    }
  ]);
  const [currentProject, setCurrentProject] = useState<DesignProject | null>(projects[0] || null);
  const [showNewProjectDialog, setShowNewProjectDialog] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectType, setNewProjectType] = useState('tshirt');

  const createProject = () => {
    if (!newProjectName.trim()) return;

    const project: DesignProject = {
      id: Date.now().toString(),
      name: newProjectName,
      productType: newProjectType,
      createdAt: new Date()
    };

    setProjects([...projects, project]);
    setCurrentProject(project);
    setNewProjectName('');
    setShowNewProjectDialog(false);
  };

  const deleteProject = (id: string) => {
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    if (currentProject?.id === id) {
      setCurrentProject(updated[0] || null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Design Assistant Hub</h1>
              <p className="text-gray-600 mt-1">Create stunning custom designs with AI assistance</p>
            </div>
            {currentProject && (
              <div className="text-right">
                <p className="text-sm text-gray-600">Current Project</p>
                <p className="text-lg font-semibold text-gray-900">{currentProject.name}</p>
                <p className="text-xs text-gray-500 capitalize">{currentProject.productType}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Projects */}
          <div className="lg:col-span-1">
            <Card className="p-4 sticky top-4">
              <h2 className="font-semibold text-lg mb-4 flex items-center gap-2">
                <Palette className="w-5 h-5" />
                Projects
              </h2>

              {/* Project List */}
              <div className="space-y-2 mb-4">
                {projects.length === 0 ? (
                  <p className="text-sm text-gray-500">No projects yet</p>
                ) : (
                  projects.map(project => (
                    <div
                      key={project.id}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition ${
                        currentProject?.id === project.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setCurrentProject(project)}
                    >
                      <p className="font-medium text-sm">{project.name}</p>
                      <p className="text-xs text-gray-500 capitalize">{project.productType}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full mt-2 text-xs h-6"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteProject(project.id);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  ))
                )}
              </div>

              {/* New Project */}
              {!showNewProjectDialog ? (
                <Button
                  onClick={() => setShowNewProjectDialog(true)}
                  className="w-full"
                  size="sm"
                >
                  + New Project
                </Button>
              ) : (
                <div className="space-y-2 p-2 bg-gray-50 rounded">
                  <input
                    type="text"
                    placeholder="Project name"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm"
                  />
                  <select
                    value={newProjectType}
                    onChange={(e) => setNewProjectType(e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm"
                  >
                    <option value="tshirt">T-Shirt</option>
                    <option value="pillow">Pillow</option>
                    <option value="chain">Chain</option>
                  </select>
                  <div className="flex gap-2">
                    <Button
                      onClick={createProject}
                      size="sm"
                      className="flex-1 text-xs"
                    >
                      Create
                    </Button>
                    <Button
                      onClick={() => setShowNewProjectDialog(false)}
                      variant="outline"
                      size="sm"
                      className="flex-1 text-xs"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Quick Stats */}
              <div className="mt-6 pt-6 border-t space-y-2">
                <div className="text-sm">
                  <p className="text-gray-600">Total Projects</p>
                  <p className="text-2xl font-bold text-blue-600">{projects.length}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {!currentProject ? (
              <Card className="p-8 text-center">
                <Palette className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Project Selected</h3>
                <p className="text-gray-600 mb-4">Create or select a project to get started</p>
                <Button onClick={() => setShowNewProjectDialog(true)}>
                  Create Your First Project
                </Button>
              </Card>
            ) : (
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5">
                  <TabsTrigger value="design" className="flex items-center gap-1 text-xs">
                    <Layers className="w-4 h-4" />
                    <span className="hidden sm:inline">Design</span>
                  </TabsTrigger>
                  <TabsTrigger value="effects" className="flex items-center gap-1 text-xs">
                    <Sparkles className="w-4 h-4" />
                    <span className="hidden sm:inline">Effects</span>
                  </TabsTrigger>
                  <TabsTrigger value="blending" className="flex items-center gap-1 text-xs">
                    <Wand2 className="w-4 h-4" />
                    <span className="hidden sm:inline">Blend</span>
                  </TabsTrigger>
                  <TabsTrigger value="ai" className="flex items-center gap-1 text-xs">
                    <MessageCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">AI</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="design" className="mt-4">
                  <AdvancedCustomizer />
                </TabsContent>

                <TabsContent value="effects" className="mt-4">
                  <EffectsEditor />
                </TabsContent>

                <TabsContent value="blending" className="mt-4">
                  <LayerBlendingEditor />
                </TabsContent>

                <TabsContent value="ai" className="mt-4">
                  <Card className="p-6">
                    <h3 className="text-xl font-semibold mb-4">AI Design Assistant</h3>
                    <p className="text-gray-600 mb-4">
                      Get AI-powered suggestions for your {currentProject.productType} design
                    </p>
                    <AIBot
                      productType={currentProject.productType}
                      onDesignSuggestion={(design) => {
                        console.log('Design suggestion received:', design);
                        // Switch to design tab to apply suggestions
                        setActiveTab('design');
                      }}
                    />
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </div>

      {/* Help Banner */}
      <div className="bg-blue-50 border-t border-blue-200 py-4 mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-semibold text-blue-900">Design Tab</p>
              <p className="text-blue-700">Add layers, shapes, patterns, and text</p>
            </div>
            <div>
              <p className="font-semibold text-blue-900">Effects Tab</p>
              <p className="text-blue-700">Apply filters, shadows, and glow effects</p>
            </div>
            <div>
              <p className="font-semibold text-blue-900">Blend Tab</p>
              <p className="text-blue-700">Mix layers with advanced blend modes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignAssistantHub;
