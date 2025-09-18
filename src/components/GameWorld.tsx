import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Text, Plane, Box, Sphere, Float, Environment, Grid, Stars } from '@react-three/drei';
import * as THREE from 'three';

// Pixel Art Textures (Base64 encoded for immediate use)
const createPixelTexture = (data: number[][], colors: string[]) => {
  const size = data.length;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  
  data.forEach((row, y) => {
    row.forEach((colorIndex, x) => {
      if (colorIndex > 0) {
        ctx.fillStyle = colors[colorIndex - 1];
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  return texture;
};

// Student Character Sprite Data (16x16 pixel art)
const studentSpriteData = [
  [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
  [0,0,0,0,1,1,2,2,2,2,1,1,0,0,0,0],
  [0,0,0,1,2,2,2,2,2,2,2,2,1,0,0,0],
  [0,0,1,2,2,3,2,2,2,2,3,2,2,1,0,0],
  [0,0,1,2,2,2,2,4,4,2,2,2,2,1,0,0],
  [0,0,1,2,2,2,4,4,4,4,2,2,2,1,0,0],
  [0,0,0,1,2,2,2,4,4,2,2,2,1,0,0,0],
  [0,0,0,0,1,1,2,2,2,2,1,1,0,0,0,0],
  [0,0,0,0,0,5,5,5,5,5,5,0,0,0,0,0],
  [0,0,0,0,5,5,6,5,5,6,5,5,0,0,0,0],
  [0,0,0,5,5,5,5,5,5,5,5,5,5,0,0,0],
  [0,0,5,5,7,5,5,5,5,5,5,7,5,5,0,0],
  [0,0,5,5,7,7,5,5,5,5,7,7,5,5,0,0],
  [0,0,0,5,8,8,5,5,5,5,8,8,5,0,0,0],
  [0,0,0,0,8,8,0,0,0,0,8,8,0,0,0,0],
  [0,0,0,0,8,8,0,0,0,0,8,8,0,0,0,0],
];

const studentColors = ['#8B4513', '#FDB462', '#4169E1', '#000000', '#FFB6C1', '#1E90FF', '#FF6347', '#32CD32'];

// Coin Sprite Data (8x8)
const coinSpriteData = [
  [0,0,1,1,1,1,0,0],
  [0,1,2,2,2,2,1,0],
  [1,2,3,2,2,3,2,1],
  [1,2,2,2,2,2,2,1],
  [1,2,2,2,2,2,2,1],
  [1,2,3,2,2,3,2,1],
  [0,1,2,2,2,2,1,0],
  [0,0,1,1,1,1,0,0],
];

const coinColors = ['#FFD700', '#FFFF00', '#FFA500'];

// Career Island Sprites (12x12)
const islandSpriteData = [
  [0,0,0,0,0,1,1,0,0,0,0,0],
  [0,0,0,1,1,2,2,1,1,0,0,0],
  [0,0,1,2,2,2,2,2,2,1,0,0],
  [0,1,2,2,3,3,3,3,2,2,1,0],
  [0,1,2,3,3,4,4,3,3,2,1,0],
  [1,2,2,3,4,4,4,4,3,2,2,1],
  [1,2,2,3,4,4,4,4,3,2,2,1],
  [0,1,2,3,3,4,4,3,3,2,1,0],
  [0,1,2,2,3,3,3,3,2,2,1,0],
  [0,0,1,2,2,2,2,2,2,1,0,0],
  [0,0,0,1,1,2,2,1,1,0,0,0],
  [0,0,0,0,0,1,1,0,0,0,0,0],
];

const islandColors = ['#32CD32', '#228B22', '#8B4513', '#654321'];

// PixelTree Component
function PixelTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <Box args={[0.5, 2, 0.5]} position={[0, 1, 0]}>
        <meshStandardMaterial color="#8B4513" />
      </Box>
      <Box args={[1.5, 1.5, 1.5]} position={[0, 2.5, 0]}>
        <meshStandardMaterial color="#228B22" />
      </Box>
    </group>
  );
}

// SchoolBuilding Component
function SchoolBuilding({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, -Math.PI / 8, 0]}>
      {/* Main Building */}
      <Box args={[4, 3, 2]} position={[0, 1.5, 0]}>
        <meshStandardMaterial color="#F5DEB3" />
      </Box>
      {/* Roof */}
      <Box args={[4.2, 0.5, 2.2]} position={[0, 3.25, 0]}>
        <meshStandardMaterial color="#A52A2A" />
      </Box>
      {/* Door */}
      <Box args={[0.8, 1.2, 0.2]} position={[0, 0.6, 1.01]}>
        <meshStandardMaterial color="#8B4513" />
      </Box>
       {/* Windows */}
      <Box args={[0.5, 0.5, 0.1]} position={[-1, 1.8, 1.01]}><meshStandardMaterial color="#87CEEB" /></Box>
      <Box args={[0.5, 0.5, 0.1]} position={[1, 1.8, 1.01]}><meshStandardMaterial color="#87CEEB" /></Box>
    </group>
  );
}

// Cloud Component
function Cloud({ position }: { position: [number, number, number] }) {
  return (
    <Float speed={0.5} floatIntensity={0.2}>
      <group position={position}>
        <Sphere args={[0.8]} position={[-0.5, 0, 0]}>
          <meshStandardMaterial color="white" transparent opacity={0.8} />
        </Sphere>
        <Sphere args={[1]} position={[0.5, 0, 0.2]}>
          <meshStandardMaterial color="white" transparent opacity={0.8} />
        </Sphere>
        <Sphere args={[0.7]} position={[0, 0, -0.5]}>
          <meshStandardMaterial color="white" transparent opacity={0.8} />
        </Sphere>
      </group>
    </Float>
  )
}

interface PixelCharacterProps {
  position: [number, number, number];
  targetPosition: [number, number, number];
  isMoving: boolean;
  coins: number;
  level: number;
}

function PixelCharacter({ position, targetPosition, isMoving, coins, level }: PixelCharacterProps) {
  const meshRef = useRef<THREE.Group>(null);
  const [currentPosition, setCurrentPosition] = useState<THREE.Vector3>(new THREE.Vector3(...position));
  const [bobOffset, setBobOffset] = useState(0);
  
  const studentTexture = useMemo(() => createPixelTexture(studentSpriteData, studentColors), []);

  useFrame((state, delta) => {
    if (meshRef.current) {
      // Smooth movement to target
      if (isMoving) {
        const target = new THREE.Vector3(...targetPosition);
        currentPosition.lerp(target, delta * 3);
        meshRef.current.position.copy(currentPosition);
      }
      
      // Continuous bobbing animation
      setBobOffset(Math.sin(state.clock.elapsedTime * 4) * 0.1);
      meshRef.current.position.y = currentPosition.y + bobOffset + 0.5;
      
      // Rotation while moving
      if (isMoving) {
        meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 8) * 0.1;
      }
    }
  });

  return (
    <group ref={meshRef}>
      {/* Character Sprite */}
      <Plane args={[1, 1]} position={[0, 0.5, 0]}>
        <meshBasicMaterial map={studentTexture} transparent alphaTest={0.1} />
      </Plane>
      
      {/* Graduation Cap */}
      <Box args={[0.8, 0.1, 0.8]} position={[0, 1.1, 0]}>
        <meshBasicMaterial color="#1a1a1a" />
      </Box>
      
      {/* Level Badge */}
      <Plane args={[0.3, 0.3]} position={[0.7, 1.2, 0]}>
        <meshBasicMaterial color="#FFD700" />
      </Plane>
      <Text
        fontSize={0.15}
        position={[0.7, 1.2, 0.01]}
        color="#000"
        anchorX="center"
        anchorY="middle"
      >
        {level}
      </Text>
      
      {/* Progress Aura */}
      <Sphere args={[1.2]} position={[0, 0.5, 0]}>
        <meshBasicMaterial 
          color={level > 3 ? "#00FF00" : level > 1 ? "#FFFF00" : "#FF6347"} 
          transparent 
          opacity={0.1} 
        />
      </Sphere>
      
      {/* Floating Coins Display */}
      <Text
        fontSize={0.2}
        position={[0, 1.8, 0]}
        color="#FFD700"
        anchorX="center"
        anchorY="middle"
      >
        🪙 {coins}
      </Text>
    </group>
  );
}

interface GameCoinProps {
  position: [number, number, number];
  collected: boolean;
  onCollect: () => void;
}

function GameCoin({ position, collected, onCollect }: GameCoinProps) {
  const meshRef = useRef<THREE.Group>(null);
  const coinTexture = useMemo(() => createPixelTexture(coinSpriteData, coinColors), []);
  
  useFrame((state) => {
    if (meshRef.current && !collected) {
      meshRef.current.rotation.y += 0.05;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 3 + position[0]) * 0.2;
    }
  });

  if (collected) return null;

  return (
    <group 
      ref={meshRef} 
      position={position}
      onClick={onCollect}
    >
      <Plane args={[0.5, 0.5]}>
        <meshBasicMaterial map={coinTexture} transparent alphaTest={0.1} />
      </Plane>
      <Sphere args={[0.4]} position={[0, 0, 0]}>
        <meshBasicMaterial color="#FFD700" transparent opacity={0.2} />
      </Sphere>
    </group>
  );
}

interface CareerIslandProps {
  position: [number, number, number];
  type: 'tech' | 'healthcare' | 'arts' | 'business' | 'science';
  isActive: boolean;
  isUnlocked: boolean;
  onClick: () => void;
}

function CareerIsland({ position, type, isActive, isUnlocked, onClick }: CareerIslandProps) {
  const meshRef = useRef<THREE.Group>(null);
  const islandTexture = useMemo(() => createPixelTexture(islandSpriteData, islandColors), []);
  
  const careerData = {
    tech: { icon: '💻', color: '#3B82F6', name: 'Tech' },
    healthcare: { icon: '🏥', color: '#10B981', name: 'Healthcare' },
    arts: { icon: '🎨', color: '#8B5CF6', name: 'Arts' },
    business: { icon: '💼', color: '#F59E0B', name: 'Business' },
    science: { icon: '🔬', color: '#06B6D4', name: 'Science' },
  };
  
  const data = careerData[type];
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += isActive ? 0.02 : 0.005;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * (isActive ? 0.3 : 0.1);
    }
  });

  return (
    <Float speed={2} rotationIntensity={isActive ? 1 : 0.3} floatIntensity={isActive ? 0.8 : 0.3}>
      <group 
        ref={meshRef} 
        position={position} 
        onClick={isUnlocked ? onClick : undefined}
      >
        {/* Island Base */}
        <Box args={[2, 0.5, 2]} position={[0, 0, 0]}>
          <meshBasicMaterial color={isUnlocked ? data.color : '#666'} />
        </Box>
        
        {/* Island Surface Texture */}
        <Plane args={[2, 2]} position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <meshBasicMaterial 
            map={islandTexture} 
            transparent 
            alphaTest={0.1}
            opacity={isUnlocked ? 1 : 0.5}
          />
        </Plane>
        
        {/* Career Icon */}
        <Text
          fontSize={1.2}
          position={[0, 1, 0]}
          color={isUnlocked ? '#FFFFFF' : '#999'}
          anchorX="center"
          anchorY="middle"
        >
          {data.icon}
        </Text>
        
        {/* Career Name */}
        <Text
          fontSize={0.3}
          position={[0, 0.5, 0]}
          color={isUnlocked ? '#FFFFFF' : '#999'}
          anchorX="center"
          anchorY="middle"
        >
          {data.name}
        </Text>
        
        {/* Unlock Effect */}
        {isActive && isUnlocked && (
          <>
            <Sphere args={[3]} position={[0, 0.5, 0]}>
              <meshBasicMaterial color={data.color} transparent opacity={0.1} />
            </Sphere>
            {/* Particle effects could be added here */}
          </>
        )}
        
        {/* Lock Icon for locked islands */}
        {!isUnlocked && (
          <Text
            fontSize={0.5}
            position={[0, -0.3, 0]}
            color="#666"
            anchorX="center"
            anchorY="middle"
          >
            🔒
          </Text>
        )}
      </group>
    </Float>
  );
}

interface PowerUpProps {
  position: [number, number, number];
  type: 'speed' | 'wisdom' | 'star';
  collected: boolean;
  onCollect: () => void;
}

function PowerUp({ position, type, collected, onCollect }: PowerUpProps) {
  const meshRef = useRef<THREE.Group>(null);
  
  const powerUpData = {
    speed: { icon: '⚡', color: '#FFFF00' },
    wisdom: { icon: '📚', color: '#8B5CF6' },
    star: { icon: '⭐', color: '#FFD700' },
  };
  
  const data = powerUpData[type];
  
  useFrame((state) => {
    if (meshRef.current && !collected) {
      meshRef.current.rotation.y += 0.1;
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 4 + position[0]) * 0.3;
    }
  });

  if (collected) return null;

  return (
    <group 
      ref={meshRef} 
      position={position}
      onClick={onCollect}
    >
      <Text
        fontSize={0.8}
        position={[0, 0, 0]}
        color={data.color}
        anchorX="center"
        anchorY="middle"
      >
        {data.icon}
      </Text>
      <Sphere args={[0.6]} position={[0, 0, 0]}>
        <meshBasicMaterial color={data.color} transparent opacity={0.2} />
      </Sphere>
    </group>
  );
}

interface GameWorldProps {
  gameState: 'welcome' | 'quiz' | 'results';
  currentQuestion: number;
  totalQuestions: number;
  activePaths: string[];
  dominantPath: string;
  pathScores: Record<string, number>;
  onPathSelect?: (pathId: string) => void;
  onCoinCollect?: () => void;
  onPowerUpCollect?: (type: string) => void;
}

export default function GameWorld({ 
  gameState,
  currentQuestion, 
  totalQuestions, 
  activePaths,
  dominantPath,
  pathScores,
  onPathSelect,
  onCoinCollect,
  onPowerUpCollect
}: GameWorldProps) {
  const [studentPosition, setStudentPosition] = useState<[number, number, number]>([0, 0, 0]);
  const [coins, setCoins] = useState(0);
  const [collectedCoins, setCollectedCoins] = useState<Set<string>>(new Set());
  const [collectedPowerUps, setCollectedPowerUps] = useState<Set<string>>(new Set());
  const [level, setLevel] = useState(1);
  
  // Calculate progress and update student position
  useEffect(() => {
    if (dominantPath && careerPaths[dominantPath]) {
      const progress = currentQuestion / totalQuestions;
      const pathDirection = careerPaths[dominantPath].direction;
      const distance = progress * 8; // Maximum distance along path
      
      setStudentPosition([
        pathDirection[0] * distance,
        0,
        pathDirection[2] * distance
      ]);
    } else {
      setStudentPosition([0, 0, 0]); // Stay at center if no dominant path
    }
    
    setLevel(Math.floor((currentQuestion / totalQuestions) * 5) + 1);
  }, [currentQuestion, totalQuestions, dominantPath]);

  // Career paths - radiating from center like spokes
  const careerPaths: Record<string, {
    id: string; 
    type: 'tech' | 'healthcare' | 'arts' | 'business' | 'science'; 
    direction: [number, number, number];
    goalPosition: [number, number, number];
    color: string;
  }> = {
    'tech': { 
      id: 'tech', 
      type: 'tech', 
      direction: [1, 0, 0], 
      goalPosition: [10, 0, 0],
      color: '#3B82F6'
    },
    'healthcare': { 
      id: 'healthcare', 
      type: 'healthcare', 
      direction: [0.6, 0, 0.8], 
      goalPosition: [6, 0, 8],
      color: '#10B981'
    },
    'arts': { 
      id: 'arts', 
      type: 'arts', 
      direction: [-0.6, 0, 0.8], 
      goalPosition: [-6, 0, 8],
      color: '#8B5CF6'
    },
    'business': { 
      id: 'business', 
      type: 'business', 
      direction: [-1, 0, 0], 
      goalPosition: [-10, 0, 0],
      color: '#F59E0B'
    },
    'science': { 
      id: 'science', 
      type: 'science', 
      direction: [0, 0, 1], 
      goalPosition: [0, 0, 10],
      color: '#06B6D4'
    },
  };

  // Collectible coins positions
  const coinPositions: Array<[number, number, number]> = [
    [2, 1, 1], [-2, 1, 1], [1, 1, -2], [-1, 1, -2],
    [4, 1, 2], [-4, 1, 2], [2, 1, 4], [-2, 1, 4],
    [5, 1, 0], [-5, 1, 0], [0, 1, 5], [3, 1, -3],
  ];

  // Power-up positions
  const powerUpPositions = [
    { id: 'speed1', type: 'speed' as const, position: [3, 1.5, 3] as [number, number, number] },
    { id: 'wisdom1', type: 'wisdom' as const, position: [-3, 1.5, 3] as [number, number, number] },
    { id: 'star1', type: 'star' as const, position: [0, 1.5, -4] as [number, number, number] },
  ];

  const handleCoinCollect = (coinId: string) => {
    if (!collectedCoins.has(coinId)) {
      setCollectedCoins(prev => new Set([...prev, coinId]));
      setCoins(prev => prev + 10);
      onCoinCollect?.();
    }
  };

  const handlePowerUpCollect = (powerUpId: string, type: string) => {
    if (!collectedPowerUps.has(powerUpId)) {
      setCollectedPowerUps(prev => new Set([...prev, powerUpId]));
      onPowerUpCollect?.(type);
    }
  };

  return (
    <div className="h-full w-full bg-background">
      <Canvas camera={{ position: [0, 12, 12], fov: 75 }}>
        <Environment preset="night" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        {/* Lighting */}
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={0.5} />
        <pointLight position={[0, 5, 0]} intensity={1.5} color="#8B5CF6" />
        <pointLight position={[-10, 5, -10]} intensity={1.5} color="#10B981" />
        <pointLight position={[10, 5, 10]} intensity={1.5} color="#F59E0B" />
        
        {/* Central Platform */}
        <Box args={[2, 0.2, 2]} position={[0, -0.1, 0]}>
          <meshStandardMaterial color="#32CD32" emissive="#32CD32" emissiveIntensity={0.2} />
        </Box>
        
        {/* Synthwave Grid Floor */}
        <Grid 
          infiniteGrid 
          position={[0, -0.01, 0]}
          args={[100, 100]} 
          cellSize={2} 
          sectionSize={10} 
          cellThickness={1} 
          sectionThickness={1.5}
          cellColor={"#8B5CF6"}
          sectionColor={"#F59E0B"}
          fadeDistance={50}
        />

        {/* Trees, School, and Clouds */}
        <group scale={1.2}>
            <SchoolBuilding position={[10, 0, 2]} />
        </group>
        <group scale={1.2}>
            <PixelTree position={[-10, 0, 2]} />
            <PixelTree position={[-12, 0, 6]} />
        </group>
         <group scale={1.2}>
            <PixelTree position={[12, 0, 6]} />
        </group>
        <Cloud position={[-15, 10, -20]} />
        <Cloud position={[0, 11, -25]} />
        <Cloud position={[18, 9, -18]} />
        
        {/* Student Character */}
        <PixelCharacter 
          position={[0, 0, 0]}
          targetPosition={studentPosition}
          isMoving={currentQuestion > 0}
          coins={coins}
          level={level}
        />
        
        {/* Career Goal Destinations */}
        {Object.values(careerPaths).map((path) => (
          <CareerIsland
            key={path.id}
            position={path.goalPosition}
            type={path.type}
            isActive={dominantPath === path.id}
            isUnlocked={activePaths.includes(path.id)}
            onClick={() => onPathSelect?.(path.id)}
          />
        ))}
        
        {/* Floating path markers */}
        {Object.values(careerPaths).map((path) => {
          const isActive = activePaths.includes(path.id);
          if (!isActive) return null;
          
          return Array.from({ length: 10 }, (_, i) => {
            const progress = (i + 1) / 10;
            const position: [number, number, number] = [
              path.direction[0] * progress * 10,
              0.2,
              path.direction[2] * progress * 10
            ];
            return (
              <Float key={`${path.id}-node-${i}`} speed={5}>
                <Sphere args={[0.1]} position={position}>
                  <meshStandardMaterial color={path.color} emissive={path.color} emissiveIntensity={1} />
                </Sphere>
              </Float>
            )
          });
        })}
        
        {/* Collectible Coins */}
        {coinPositions.map((position, index) => (
          <GameCoin
            key={`coin-${index}`}
            position={position}
            collected={collectedCoins.has(`coin-${index}`)}
            onCollect={() => handleCoinCollect(`coin-${index}`)}
          />
        ))}
        
        {/* Power-ups */}
        {powerUpPositions.map((powerUp) => (
          <PowerUp
            key={powerUp.id}
            position={powerUp.position}
            type={powerUp.type}
            collected={collectedPowerUps.has(powerUp.id)}
            onCollect={() => handlePowerUpCollect(powerUp.id, powerUp.type)}
          />
        ))}
        
        {/* Progress Markers on Dominant Path */}
        {dominantPath && Array.from({ length: currentQuestion }, (_, i) => {
          const path = careerPaths[dominantPath];
          const progress = (i + 1) / totalQuestions;
          const markerPosition: [number, number, number] = [
            path.direction[0] * progress * 8,
            0.5,
            path.direction[2] * progress * 8
          ];
          
          return (
            <Float key={`marker-${i}`} speed={3} rotationIntensity={0.5}>
              <Sphere args={[0.2]} position={markerPosition}>
                <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.5} />
              </Sphere>
            </Float>
          );
        })}
        
        {/* Game UI Elements in 3D Space */}
        {gameState !== 'welcome' && (
          <Text
            fontSize={0.5}
            position={[0, 8, -5]}
            color="#FFD700"
            anchorX="center"
            anchorY="middle"
          >
            Level {level} • Question {currentQuestion}/{totalQuestions}
          </Text>
        )}
        
        {/* Starting Platform Sign */}
        <Text
          fontSize={0.4}
          position={[0, 2, 0]}
          color="#333"
          anchorX="center"
          anchorY="middle"
        >
          🎓 START YOUR JOURNEY
        </Text>
        
        {/* Controls */}
        <OrbitControls 
          enablePan={true} 
          maxPolarAngle={Math.PI / 2.2} 
          minDistance={8} 
          maxDistance={35} 
        />
      </Canvas>
    </div>
  );
}