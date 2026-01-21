import React, { useState } from 'react';
import { FolderOpen, FileCode, Loader2, CheckCircle, AlertCircle, BarChart3, Package, Database } from 'lucide-react';

const FolderAnalyzer = () => {
  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });

  const detectLanguageAndTech = (content, filename) => {
    const extension = filename.split('.').pop().toLowerCase();
    const lines = content.split('\n');
    
    let language = 'Unknown';
    const frameworks = new Set();
    const imports = [];
    
    const extensionMap = {
      'py': 'Python', 'js': 'JavaScript', 'jsx': 'JavaScript (React)', 
      'ts': 'TypeScript', 'tsx': 'TypeScript (React)', 'java': 'Java',
      'html': 'HTML', 'css': 'CSS', 'scss': 'SCSS', 'sass': 'SASS',
      'cpp': 'C++', 'c': 'C', 'rb': 'Ruby', 'php': 'PHP', 'go': 'Go',
      'rs': 'Rust', 'swift': 'Swift', 'kt': 'Kotlin', 'cs': 'C#',
      'sql': 'SQL', 'json': 'JSON', 'xml': 'XML', 'yaml': 'YAML',
      'yml': 'YAML', 'md': 'Markdown', 'sh': 'Shell Script',
      'vue': 'Vue', 'svelte': 'Svelte'
    };
    
    language = extensionMap[extension] || 'Unknown';
    
    // Python detection
    if (extension === 'py') {
      const pythonPatterns = {
        'Django': [/from django/, /import django/],
        'Flask': [/from flask/, /import flask/],
        'FastAPI': [/from fastapi/, /import fastapi/],
        'NumPy': [/import numpy/, /from numpy/],
        'Pandas': [/import pandas/, /from pandas/],
        'TensorFlow': [/import tensorflow/, /from tensorflow/],
        'PyTorch': [/import torch/, /from torch/],
        'Scikit-learn': [/from sklearn/, /import sklearn/],
        'Requests': [/import requests/],
        'BeautifulSoup': [/from bs4/],
        'SQLAlchemy': [/from sqlalchemy/],
        'Pytest': [/import pytest/, /@pytest/],
        'Streamlit': [/import streamlit/],
        'Keras': [/from keras/, /import keras/]
      };
      
      for (const [tech, patterns] of Object.entries(pythonPatterns)) {
        if (patterns.some(pattern => content.match(pattern))) {
          frameworks.add(tech);
        }
      }
      
      lines.forEach(line => {
        const importMatch = line.match(/^(?:from|import)\s+([\w.]+)/);
        if (importMatch) imports.push(importMatch[1]);
      });
    }
    
    // JavaScript/TypeScript detection
    if (['js', 'jsx', 'ts', 'tsx'].includes(extension)) {
      const jsPatterns = {
        'React': [/from ['"]react['"]/, /import React/, /useState|useEffect/],
        'Vue': [/from ['"]vue['"]/],
        'Angular': [/@angular/, /import.*@angular/],
        'Next.js': [/from ['"]next/, /import.*next/],
        'Express': [/from ['"]express['"]/, /require\(['"]express['"]\)/],
        'Node.js': [/require\(/, /module\.exports/],
        'jQuery': [/\$\(/, /jQuery/],
        'Lodash': [/from ['"]lodash['"]/, /_\./],
        'Axios': [/from ['"]axios['"]/],
        'D3.js': [/from ['"]d3['"]/],
        'Three.js': [/from ['"]three['"]/],
        'Redux': [/from ['"]redux['"]/, /from ['"]react-redux['"]/],
        'GraphQL': [/from ['"]graphql['"]/],
        'Socket.io': [/from ['"]socket\.io['"]/],
        'Webpack': [/webpack/],
        'Vite': [/from ['"]vite['"]/],
        'Jest': [/from ['"]jest['"]/],
        'Mocha': [/from ['"]mocha['"]/]
      };
      
      for (const [tech, patterns] of Object.entries(jsPatterns)) {
        if (patterns.some(pattern => content.match(pattern))) {
          frameworks.add(tech);
        }
      }
      
      lines.forEach(line => {
        const importMatch = line.match(/(?:import|from)\s+['"]([^'"]+)['"]/);
        if (importMatch) imports.push(importMatch[1]);
      });
    }
    
    // Java detection
    if (extension === 'java') {
      const javaPatterns = {
        'Spring Boot': [/@SpringBootApplication/],
        'Spring': [/import org\.springframework/],
        'Hibernate': [/import org\.hibernate/],
        'JUnit': [/import org\.junit/, /@Test/],
        'Android': [/import android\./]
      };
      
      for (const [tech, patterns] of Object.entries(javaPatterns)) {
        if (patterns.some(pattern => content.match(pattern))) {
          frameworks.add(tech);
        }
      }
    }
    
    // HTML/CSS detection
    if (extension === 'html') {
      const htmlPatterns = {
        'Bootstrap': [/bootstrap\.css/, /bootstrap\.js/, /class="[^"]*\b(container|row|col-)/],
        'Tailwind CSS': [/tailwindcss/, /class="[^"]*\b(flex|grid|p-|m-|bg-)/],
        'jQuery': [/jquery\.js/],
        'React': [/react\.js/, /ReactDOM/],
        'Vue': [/vue\.js/],
        'Angular': [/angular\.js/]
      };
      
      for (const [tech, patterns] of Object.entries(htmlPatterns)) {
        if (patterns.some(pattern => content.match(pattern))) {
          frameworks.add(tech);
        }
      }
    }
    
    if (extension === 'css' || extension === 'scss') {
      if (content.match(/@import|@use/)) frameworks.add('CSS Modules');
      if (content.match(/@tailwind/)) frameworks.add('Tailwind CSS');
    }
    
    // Ruby detection
    if (extension === 'rb') {
      const rubyPatterns = {
        'Rails': [/require ['"]rails['"]/, /Rails\.application/],
        'Sinatra': [/require ['"]sinatra['"]/],
        'RSpec': [/require ['"]rspec['"]/],
        'Rake': [/require ['"]rake['"]/]
      };
      
      for (const [tech, patterns] of Object.entries(rubyPatterns)) {
        if (patterns.some(pattern => content.match(pattern))) {
          frameworks.add(tech);
        }
      }
    }
    
    // PHP detection
    if (extension === 'php') {
      const phpPatterns = {
        'Laravel': [/use Illuminate/, /Laravel/],
        'Symfony': [/use Symfony/],
        'WordPress': [/wp_/, /wordpress/],
        'Composer': [/composer/]
      };
      
      for (const [tech, patterns] of Object.entries(phpPatterns)) {
        if (patterns.some(pattern => content.match(pattern))) {
          frameworks.add(tech);
        }
      }
    }
    
    return {
      language,
      frameworks: Array.from(frameworks),
      imports: [...new Set(imports)].slice(0, 10),
      lineCount: lines.length
    };
  };

  const analyzeConfigFiles = (filename, content) => {
    const configs = {
      frameworks: new Set(),
      dependencies: []
    };
    
    try {
      if (filename === 'package.json') {
        const json = JSON.parse(content);
        if (json.dependencies) {
          Object.keys(json.dependencies).forEach(dep => {
            configs.dependencies.push({ name: dep, version: json.dependencies[dep] });
            
            if (dep === 'react') configs.frameworks.add('React');
            if (dep === 'vue') configs.frameworks.add('Vue');
            if (dep === 'angular') configs.frameworks.add('Angular');
            if (dep === 'express') configs.frameworks.add('Express');
            if (dep === 'next') configs.frameworks.add('Next.js');
          });
        }
        if (json.devDependencies) {
          Object.keys(json.devDependencies).forEach(dep => {
            if (dep === 'webpack') configs.frameworks.add('Webpack');
            if (dep === 'vite') configs.frameworks.add('Vite');
            if (dep === 'jest') configs.frameworks.add('Jest');
          });
        }
      }
      
      if (filename === 'requirements.txt') {
        content.split('\n').forEach(line => {
          const match = line.trim().match(/^([^=<>]+)/);
          if (match) {
            configs.dependencies.push({ name: match[1].trim(), version: 'specified' });
          }
        });
      }
      
      if (filename === 'Gemfile') {
        const gems = content.match(/gem ['"]([^'"]+)['"]/g);
        if (gems) {
          gems.forEach(gem => {
            const match = gem.match(/gem ['"]([^'"]+)['"]/);
            if (match) {
              configs.dependencies.push({ name: match[1], version: 'specified' });
            }
          });
        }
      }
      
      if (filename === 'composer.json') {
        const json = JSON.parse(content);
        if (json.require) {
          Object.keys(json.require).forEach(dep => {
            configs.dependencies.push({ name: dep, version: json.require[dep] });
          });
        }
      }
      
      if (filename === 'pom.xml') {
        configs.frameworks.add('Maven');
        const dependencies = content.match(/<artifactId>([^<]+)<\/artifactId>/g);
        if (dependencies) {
          dependencies.forEach(dep => {
            const match = dep.match(/<artifactId>([^<]+)<\/artifactId>/);
            if (match) {
              configs.dependencies.push({ name: match[1], version: 'specified' });
            }
          });
        }
      }
      
      if (filename === 'build.gradle' || filename === 'build.gradle.kts') {
        configs.frameworks.add('Gradle');
      }
      
      if (filename === 'Cargo.toml') {
        configs.frameworks.add('Cargo');
      }
      
      if (filename === 'go.mod') {
        const requires = content.match(/require\s+([^\s]+)/g);
        if (requires) {
          requires.forEach(req => {
            const match = req.match(/require\s+([^\s]+)/);
            if (match) {
              configs.dependencies.push({ name: match[1], version: 'specified' });
            }
          });
        }
      }
    } catch (e) {
      console.error('Error parsing config file:', e);
    }
    
    return configs;
  };

  const handleFolderUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;
    
    setAnalyzing(true);
    setError(null);
    setResults(null);
    setProgress({ current: 0, total: files.length });
    
    try {
      const fileAnalysis = [];
      const languageStats = {};
      const allFrameworks = new Set();
      const allDependencies = [];
      const configFiles = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgress({ current: i + 1, total: files.length });
        
        const reader = new FileReader();
        
        await new Promise((resolve, reject) => {
          reader.onload = (event) => {
            const content = event.target.result;
            const filename = file.webkitRelativePath || file.name;
            
            const configFileNames = [
              'package.json', 'requirements.txt', 'Gemfile', 'composer.json',
              'pom.xml', 'build.gradle', 'build.gradle.kts', 'Cargo.toml', 'go.mod'
            ];
            
            const baseFilename = filename.split('/').pop();
            
            if (configFileNames.includes(baseFilename)) {
              const configData = analyzeConfigFiles(baseFilename, content);
              configFiles.push({
                filename: baseFilename,
                path: filename,
                ...configData
              });
              configData.frameworks.forEach(f => allFrameworks.add(f));
              allDependencies.push(...configData.dependencies);
            }
            
            const analysis = detectLanguageAndTech(content, filename);
            
            if (analysis.language !== 'Unknown') {
              fileAnalysis.push({
                filename: baseFilename,
                path: filename,
                ...analysis
              });
              
              if (languageStats[analysis.language]) {
                languageStats[analysis.language].count++;
                languageStats[analysis.language].lines += analysis.lineCount;
              } else {
                languageStats[analysis.language] = {
                  count: 1,
                  lines: analysis.lineCount
                };
              }
              
              analysis.frameworks.forEach(f => allFrameworks.add(f));
            }
            
            resolve();
          };
          
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsText(file);
        });
      }
      
      const totalLines = Object.values(languageStats).reduce((sum, stat) => sum + stat.lines, 0);
      Object.keys(languageStats).forEach(lang => {
        languageStats[lang].percentage = ((languageStats[lang].lines / totalLines) * 100).toFixed(1);
      });
      
      setResults({
        files: fileAnalysis,
        languageStats,
        frameworks: Array.from(allFrameworks),
        dependencies: allDependencies.slice(0, 50),
        configFiles,
        totalFiles: files.length,
        totalLines
      });
      
      setAnalyzing(false);
    } catch (err) {
      setError('An error occurred while analyzing the folder: ' + err.message);
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2 flex items-center justify-center gap-3">
            <FolderOpen className="w-10 h-10 text-indigo-600" />
            Project Folder Analyzer AI Agent
          </h1>
          <p className="text-gray-600">Upload a project folder to analyze languages, frameworks, and dependencies</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-8 mb-6">
          <label className="block">
            <div className="border-2 border-dashed border-indigo-300 rounded-lg p-12 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all">
              <FolderOpen className="w-16 h-16 text-indigo-400 mx-auto mb-4" />
              <p className="text-xl font-medium text-gray-700 mb-2">
                Select Project Folder
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Click to browse and select your project folder
              </p>
              <p className="text-xs text-gray-400">
                Analyzes: Python, JavaScript, TypeScript, Java, Ruby, PHP, HTML, CSS, and more
              </p>
              <input
                type="file"
                className="hidden"
                onChange={handleFolderUpload}
                webkitdirectory=""
                directory=""
                multiple
              />
            </div>
          </label>
        </div>

        {analyzing && (
          <div className="bg-white rounded-xl shadow-lg p-8">
            <div className="text-center">
              <Loader2 className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-700 mb-2">Analyzing Project...</p>
              <p className="text-gray-500">
                Processing file {progress.current} of {progress.total}
              </p>
              <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${(progress.current / progress.total) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-800 mb-1">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {results && !analyzing && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl p-6 shadow-lg">
                <FileCode className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-sm opacity-80 mb-1">Total Files Analyzed</p>
                <p className="text-3xl font-bold">{results.totalFiles}</p>
              </div>
              
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-xl p-6 shadow-lg">
                <BarChart3 className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-sm opacity-80 mb-1">Total Lines of Code</p>
                <p className="text-3xl font-bold">{results.totalLines.toLocaleString()}</p>
              </div>
              
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 text-white rounded-xl p-6 shadow-lg">
                <Package className="w-8 h-8 mb-2 opacity-80" />
                <p className="text-sm opacity-80 mb-1">Languages Detected</p>
                <p className="text-3xl font-bold">{Object.keys(results.languageStats).length}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-indigo-600" />
                Language Distribution
              </h2>
              <div className="space-y-4">
                {Object.entries(results.languageStats)
                  .sort((a, b) => b[1].lines - a[1].lines)
                  .map(([lang, stats]) => (
                    <div key={lang} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-700">{lang}</span>
                        <span className="text-sm text-gray-600">
                          {stats.count} files • {stats.lines.toLocaleString()} lines • {stats.percentage}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="bg-gradient-to-r from-indigo-500 to-purple-600 h-3 rounded-full transition-all"
                          style={{ width: `${stats.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            {results.frameworks.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Package className="w-6 h-6 text-indigo-600" />
                  Detected Frameworks & Technologies
                </h2>
                <div className="flex flex-wrap gap-3">
                  {results.frameworks.map((tech, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 rounded-full text-sm font-medium border border-indigo-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {results.dependencies.length > 0 && (
              <div className="bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                  <Database className="w-6 h-6 text-indigo-600" />
                  Project Dependencies ({results.dependencies.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {results.dependencies.slice(0, 30).map((dep, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <p className="font-mono text-sm text-gray-800 font-semibold">{dep.name}</p>
                      <p className="font-mono text-xs text-gray-500">{dep.version}</p>
                    </div>
                  ))}
                </div>
                {results.dependencies.length > 30 && (
                  <p className="mt-4 text-sm text-gray-500 text-center">
                    + {results.dependencies.length - 30} more dependencies
                  </p>
                )}
              </div>
            )}

            <div className="bg-white rounded-xl shadow-lg p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <FileCode className="w-6 h-6 text-indigo-600" />
                File Analysis ({results.files.length} files)
              </h2>
              <div className="max-h-96 overflow-y-auto space-y-3">
                {results.files.slice(0, 50).map((file, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-indigo-300 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold text-gray-800">{file.filename}</p>
                        <p className="text-xs text-gray-500 font-mono">{file.path}</p>
                      </div>
                      <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-medium">
                        {file.language}
                      </span>
                    </div>
                    {file.frameworks.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {file.frameworks.map((fw, i) => (
                          <span key={i} className="px-2 py-1 bg-purple-50 text-purple-600 rounded text-xs">
                            {fw}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-xs text-gray-600">{file.lineCount} lines</p>
                  </div>
                ))}
              </div>
              {results.files.length > 50 && (
                <p className="mt-4 text-sm text-gray-500 text-center">
                  Showing first 50 of {results.files.length} files
                </p>
              )}
            </div>

            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-green-800 mb-2">Analysis Complete!</h3>
                  <p className="text-sm text-green-700">
                    Your project has been successfully analyzed. The report above shows all detected languages,
                    frameworks, dependencies, and file details.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FolderAnalyzer;