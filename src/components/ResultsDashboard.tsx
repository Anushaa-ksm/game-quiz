import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface CareerResults {
  topPaths: Array<{ path: string; score: number; percentage: number }>;
  totalScore: number;
  answeredQuestions: number;
}

interface ResultsDashboardProps {
  results: CareerResults;
  onRestart: () => void;
}

const careerInfo = {
  tech: {
    title: 'Technology & Engineering',
    description: 'Build the future with code, AI, and innovative solutions.',
    icon: '💻',
    careers: ['Software Developer', 'AI Engineer', 'Data Scientist', 'Cybersecurity Analyst'],
    color: 'tech',
  },
  healthcare: {
    title: 'Healthcare & Medicine',
    description: 'Heal, care, and improve lives through medical science.',
    icon: '🏥',
    careers: ['Doctor', 'Nurse', 'Medical Researcher', 'Therapist'],
    color: 'healthcare',
  },
  arts: {
    title: 'Arts & Design',
    description: 'Create, inspire, and express through visual and performing arts.',
    icon: '🎨',
    careers: ['Graphic Designer', 'Artist', 'Animator', 'Creative Director'],
    color: 'arts',
  },
  business: {
    title: 'Business & Finance',
    description: 'Lead, strategize, and drive economic growth.',
    icon: '💼',
    careers: ['Business Analyst', 'Marketing Manager', 'Entrepreneur', 'Financial Advisor'],
    color: 'business',
  },
  science: {
    title: 'Science & Research',
    description: 'Discover, experiment, and advance human knowledge.',
    icon: '🔬',
    careers: ['Research Scientist', 'Environmental Scientist', 'Physicist', 'Biologist'],
    color: 'science',
  },
};

export default function ResultsDashboard({ results, onRestart }: ResultsDashboardProps) {
  const topPath = results.topPaths[0];
  const topCareerInfo = careerInfo[topPath.path as keyof typeof careerInfo];

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-8 font-pixel text-foreground">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl md:text-4xl font-bold text-accent animate-retro-glow mb-4">
          Quest Complete!
        </h1>
        <p className="text-lg text-secondary mb-8">
          You've discovered your destiny!
        </p>
      </div>

      {/* Top Career Match */}
      <div className={`pixel-card p-6 md:p-8 border-secondary`}>
        <div className="text-center mb-6">
          <div className="text-6xl mb-4 animate-floating">{topCareerInfo.icon}</div>
          <h2 className="text-2xl md:text-3xl font-bold mb-2 text-secondary">{topCareerInfo.title}</h2>
          <p className="text-sm text-muted-foreground mb-4 font-sans">{topCareerInfo.description}</p>
          <Badge className="text-lg px-4 py-2 bg-secondary text-secondary-foreground rounded-none">
            {topPath.percentage}% MATCH
          </Badge>
        </div>

        <div className="font-sans grid md:grid-cols-2 gap-6 text-left">
          <div>
            <h3 className="font-pixel text-lg font-semibold mb-3 text-foreground">Potential Job Classes:</h3>
            <ul className="space-y-2">
              {topCareerInfo.careers.map((career, index) => (
                <li key={index} className="flex items-center">
                  <span className="text-secondary mr-2">›</span>
                  {career}
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h3 className="font-pixel text-lg font-semibold mb-3 text-foreground">Character Strengths:</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><span className="text-green-400 mr-2">✓</span> Strong alignment with interests</li>
              <li><span className="text-green-400 mr-2">✓</span> Matches natural talents</li>
              <li><span className="text-green-400 mr-2">✓</span> High growth potential</li>
            </ul>
          </div>
        </div>
      </div>

      {/* All Career Paths */}
      <div>
        <h2 className="text-2xl font-bold mb-6 text-center">Your Skill Tree</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.topPaths.map((pathResult, index) => {
            const info = careerInfo[pathResult.path as keyof typeof careerInfo];
            return (
              <div key={pathResult.path} className="pixel-card p-4">
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">{info.icon}</div>
                  <h3 className="font-semibold text-sm">{info.title}</h3>
                </div>
                <div className="space-y-2">
                  <Progress value={pathResult.percentage} className="h-4 border-2 border-foreground rounded-none" />
                  <div className="flex justify-between text-xs font-sans">
                    <span>MATCH</span>
                    <span className="font-semibold">{pathResult.percentage}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="text-center space-y-4">
        <div className="flex flex-wrap justify-center gap-4">
          <Button className="pixel-button">
            Explore Class
          </Button>
          <Button variant="outline" onClick={onRestart} className="pixel-button">
            New Game+
          </Button>
        </div>
      </div>
    </div>
  );
}