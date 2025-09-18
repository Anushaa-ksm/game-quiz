import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface Question {
  id: number;
  question: string;
  image: string;
  options: Option[];
  category: 'skills' | 'interests' | 'strengths';
}

interface Option {
  text: string;
  value: string;
  careerPaths: string[];
  points: number;
}

const quizQuestions: Question[] = [
  {
    id: 1,
    question: "A treasure map appears! What's your first move?",
    image: "🗺️",
    category: 'interests',
    options: [
      { text: "Analyze the map's code and patterns", value: "technical", careerPaths: ["tech", "science"], points: 10 },
      { text: "Prepare a first-aid kit for the journey", value: "health", careerPaths: ["healthcare"], points: 10 },
      { text: "Illustrate the journey in your journal", value: "creative", careerPaths: ["arts"], points: 10 },
      { text: "Organize a team and delegate tasks", value: "business", careerPaths: ["business"], points: 10 },
    ]
  },
  {
    id: 2,
    question: "You find a rare, glowing flower. What do you do?",
    image: "🌸",
    category: 'strengths',
    options: [
      { text: "Try to understand its energy source", value: "building", careerPaths: ["tech"], points: 8 },
      { text: "Study its medicinal properties", value: "research", careerPaths: ["healthcare", "science"], points: 8 },
      { text: "Sketch it before it wilts", value: "designing", careerPaths: ["arts"], points: 8 },
      { text: "Calculate its potential market value", value: "leading", careerPaths: ["business"], points: 8 },
    ]
  },
  {
    id: 3,
    question: "Choose your guild headquarters:",
    image: "🏰",
    category: 'skills',
    options: [
      { text: "A high-tech lab with blinking servers", value: "startup", careerPaths: ["tech"], points: 9 },
      { text: "A clean, serene healing sanctuary", value: "medical", careerPaths: ["healthcare", "science"], points: 9 },
      { text: "An inspiring studio filled with color", value: "studio", careerPaths: ["arts"], points: 9 },
      { text: "A bustling marketplace command center", value: "corporate", careerPaths: ["business"], points: 9 },
    ]
  },
  {
    id: 4,
    question: "Which skill book would you choose to study?",
    image: "📚",
    category: 'skills',
    options: [
      { text: "Tome of Artificial Intelligence", value: "programming", careerPaths: ["tech"], points: 10 },
      { text: "Encyclopedia of Anatomy", value: "medical", careerPaths: ["healthcare"], points: 10 },
      { text: "The Art of Chromatic Magic", value: "artistic", careerPaths: ["arts"], points: 10 },
      { text: "Ledger of Infinite Wealth", value: "business", careerPaths: ["business"], points: 10 },
    ]
  },
  {
    id: 5,
    question: "What is your ultimate quest?",
    image: "🏆",
    category: 'interests',
    options: [
      { text: "To build a world-changing invention", value: "innovation", careerPaths: ["tech", "science"], points: 10 },
      { text: "To eradicate a worldwide disease", value: "health", careerPaths: ["healthcare"], points: 10 },
      { text: "To create a timeless masterpiece", value: "expression", careerPaths: ["arts"], points: 10 },
      { text: "To build a legendary business empire", value: "success", careerPaths: ["business"], points: 10 },
    ]
  }
];

interface QuizInterfaceProps {
  onAnswerSelect: (answer: Option, questionId: number) => void;
  onQuizComplete: (results: CareerResults) => void;
  currentQuestion: number;
}

interface CareerResults {
  topPaths: Array<{ path: string; score: number; percentage: number }>;
  totalScore: number;
  answeredQuestions: number;
}

export default function QuizInterface({ onAnswerSelect, onQuizComplete, currentQuestion }: QuizInterfaceProps) {
  const [answers, setAnswers] = useState<Record<number, Option>>({});
  const [scores, setScores] = useState<Record<string, number>>({});
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswering, setIsAnswering] = useState(false);

  const question = quizQuestions[currentQuestion - 1];
  const progress = ((currentQuestion - 1) / quizQuestions.length) * 100;

  const handleOptionClick = async (option: Option) => {
    if (isAnswering) return;
    
    setSelectedOption(option.value);
    setIsAnswering(true);

    // Update answers
    const newAnswers = { ...answers, [question.id]: option };
    setAnswers(newAnswers);

    // Update scores
    const newScores = { ...scores };
    option.careerPaths.forEach(path => {
      newScores[path] = (newScores[path] || 0) + option.points;
    });
    setScores(newScores);

    // Call parent callback
    onAnswerSelect(option, question.id);

    // Wait for animation, then proceed
    setTimeout(() => {
      setIsAnswering(false);
      setSelectedOption(null);

      // Check if quiz is complete
      if (currentQuestion >= quizQuestions.length) {
        const totalScore = Object.values(newScores).reduce((sum, score) => sum + score, 0);
        const sortedPaths = Object.entries(newScores)
          .map(([path, score]) => ({
            path,
            score,
            percentage: totalScore > 0 ? Math.round((score / totalScore) * 100) : 0
          }))
          .sort((a, b) => b.score - a.score);

        const results: CareerResults = {
          topPaths: sortedPaths,
          totalScore,
          answeredQuestions: Object.keys(newAnswers).length
        };

        onQuizComplete(results);
      }
    }, 1500);
  };
  
  if (!question) return null;

  return (
    <div className="max-w-2xl mx-auto p-4 font-pixel">
      {/* Progress Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2 text-sm">
          <Badge variant="outline" className="border-secondary text-secondary rounded-none">
             {question.category.toUpperCase()}
          </Badge>
          <span>
            QUESTION {currentQuestion} / {quizQuestions.length}
          </span>
        </div>
        <Progress value={progress} className="h-4 border-2 border-foreground rounded-none" />
      </div>

      {/* Question Card */}
      <div className="pixel-card p-6 mb-6">
        <div className="text-6xl text-center mb-4 animation-floating">{question.image}</div>
        <h2 className="text-xl text-center mb-6 text-secondary leading-relaxed">
          {question.question}
        </h2>

        {/* Answer Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {question.options.map((option) => (
            <Button
              key={option.value}
              variant="outline"
              size="lg"
              className={`
                w-full p-4 text-left h-auto justify-start text-wrap text-xs leading-snug
                border-2 rounded-none transition-all duration-200 font-sans
                hover:bg-accent hover:text-accent-foreground
                ${selectedOption === option.value 
                  ? 'bg-accent text-accent-foreground animate-pulse' 
                  : 'bg-background/50'
                }
                ${isAnswering && selectedOption !== option.value ? 'opacity-30' : ''}
              `}
              onClick={() => handleOptionClick(option)}
              disabled={isAnswering}
            >
              {option.text}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}