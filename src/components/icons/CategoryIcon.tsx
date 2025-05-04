'use client';

import React from 'react';
// Import all outline icons from heroicons v2
import * as OutlineIcons from '@heroicons/react/24/outline';

// Custom ShirtIcon since it's not in heroicons
const ShirtIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z" />
    </svg>
  );
};

// Custom TreeIcon since it's not available in heroicons
const TreeIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        d="M12 3c0 1.88 0 5.64-5 8.64M12 3c0 1.88 0 5.64 5 8.64M19 14c0 3-7 6-7 6s-7-3-7-6m5-5l2 5m0-5L10 9" 
      />
    </svg>
  );
};

// PawPrintIcon since it's not available in heroicons
const PawPrintIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18 9a3 3 0 11-6 0 3 3 0 016 0zM6 9a3 3 0 11-6 0 3 3 0 016 0zM18 15a3 3 0 11-6 0 3 3 0 016 0zM6 15a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
};

// MountainIcon since it's not available in heroicons
const MountainIcon = (props: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4.5 15.75l7.5-7.5 7.5 7.5"
      />
    </svg>
  );
};

interface CategoryIconProps {
  iconName: string;
  className?: string;
}

export default function CategoryIcon({ iconName, className = '' }: CategoryIconProps) {
  const iconProps = { className };
  
  // Map category icons to available heroicons
  switch (iconName) {
    case 'DevicePhoneMobileIcon':
      return <OutlineIcons.DevicePhoneMobileIcon {...iconProps} />;
    case 'ShirtIcon':
      return <ShirtIcon {...iconProps} />;
    case 'HomeIcon':
      return <OutlineIcons.HomeIcon {...iconProps} />;
    case 'SparklesIcon':
      return <OutlineIcons.SparklesIcon {...iconProps} />;
    case 'BookOpenIcon':
      return <OutlineIcons.BookOpenIcon {...iconProps} />;
    case 'GlobeAmericasIcon':
      // GlobeAmericas isn't available, use GlobeAlt instead
      return <OutlineIcons.GlobeAltIcon {...iconProps} />;
    case 'PuzzlePieceIcon':
      return <OutlineIcons.PuzzlePieceIcon {...iconProps} />;
    case 'TruckIcon':
      return <OutlineIcons.TruckIcon {...iconProps} />;
    case 'TreeIcon':
      return <TreeIcon {...iconProps} />;
    case 'SquareIcon':
      // Use a square-like icon that's available
      return <OutlineIcons.Square2StackIcon {...iconProps} />;
    case 'StarIcon':
      return <OutlineIcons.StarIcon {...iconProps} />;
    case 'CakeIcon':
      return <OutlineIcons.CakeIcon {...iconProps} />;
    case 'HeartIcon':
      return <OutlineIcons.HeartIcon {...iconProps} />;
    case 'FireIcon':
      return <OutlineIcons.FireIcon {...iconProps} />;
    case 'MountainIcon':
      return <MountainIcon {...iconProps} />;
    case 'PawPrintIcon':
      return <PawPrintIcon {...iconProps} />;
    case 'FaceSmileIcon':
      return <OutlineIcons.FaceSmileIcon {...iconProps} />;
    case 'WrenchIcon':
      return <OutlineIcons.WrenchIcon {...iconProps} />;
    case 'PaperAirplaneIcon':
      return <OutlineIcons.PaperAirplaneIcon {...iconProps} />;
    case 'BriefcaseIcon':
      return <OutlineIcons.BriefcaseIcon {...iconProps} />;
    case 'CommandLineIcon':
      return <OutlineIcons.CommandLineIcon {...iconProps} />;
    case 'PaintBrushIcon':
      return <OutlineIcons.PaintBrushIcon {...iconProps} />;
    case 'MusicalNoteIcon':
      return <OutlineIcons.MusicalNoteIcon {...iconProps} />;
    case 'BoltIcon':
      return <OutlineIcons.BoltIcon {...iconProps} />;
    case 'TagIcon':
    default:
      return <OutlineIcons.TagIcon {...iconProps} />;
  }
} 