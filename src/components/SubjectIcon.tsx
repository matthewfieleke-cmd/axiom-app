import React from 'react';
import type { SubjectId } from '../types/curriculum';

interface SubjectIconProps {
  subjectId: SubjectId;
  className?: string;
}

export const SubjectIcon: React.FC<SubjectIconProps> = ({ subjectId, className = 'w-6 h-6' }) => {
  switch (subjectId) {
    case 'math':
      // Curve with tangent line and point of tangency
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M4 22H24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" opacity="0.35" />
          <path d="M6 20C10 20 15 16 21 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M9 21L23 11" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2.5 2.5" strokeLinecap="round" />
          <circle cx="15.5" cy="15.3" r="2.6" fill="currentColor" />
        </svg>
      );
    case 'cs':
      // Balanced binary decision tree
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M14 7L8 15M14 7L20 15M8 15L5 21M8 15L11 21M20 15L17 21M20 15L23 21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.5" />
          <circle cx="14" cy="7" r="2.6" fill="currentColor" />
          <circle cx="8" cy="15" r="2.2" fill="currentColor" opacity="0.85" />
          <circle cx="20" cy="15" r="2.2" fill="currentColor" opacity="0.85" />
          <circle cx="5" cy="21" r="1.7" fill="currentColor" opacity="0.55" />
          <circle cx="11" cy="21" r="1.7" fill="currentColor" opacity="0.55" />
          <circle cx="17" cy="21" r="1.7" fill="currentColor" opacity="0.55" />
          <circle cx="23" cy="21" r="1.7" fill="currentColor" opacity="0.55" />
        </svg>
      );
    case 'ce':
      // Logic gate symbol with dual inputs and single output
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M3 10H8M3 18H8M20 14H25" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M8 7H13C17.2 7 20 10.1 20 14C20 17.9 17.2 21 13 21H8V7Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="23.5" cy="14" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'ee':
      // Clean resistor & electric potential loop
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M3 14H7L9 9L12.5 19L16 9L19.5 19L21.5 14H25" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="4.5" cy="14" r="1.6" fill="currentColor" />
          <circle cx="23.5" cy="14" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'physics':
      // Planetary orbit around central body
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <ellipse cx="14" cy="14" rx="10.5" ry="6.2" transform="rotate(-24 14 14)" stroke="currentColor" strokeWidth="1.8" opacity="0.55" />
          <circle cx="14" cy="14" r="3.4" fill="currentColor" />
          <circle cx="21.8" cy="10.4" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'chemistry':
      // Shared valence electron bond between two nuclei
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <circle cx="10" cy="14" r="6.5" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
          <circle cx="18" cy="14" r="6.5" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
          <circle cx="9.2" cy="14" r="1.8" fill="currentColor" />
          <circle cx="18.8" cy="14" r="1.8" fill="currentColor" />
          <circle cx="14" cy="11.4" r="1.3" fill="currentColor" />
          <circle cx="14" cy="16.6" r="1.3" fill="currentColor" />
        </svg>
      );
    case 'biology':
      // Minimalist DNA helix twist
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <path d="M8 5C8 10.5 20 10.5 20 16C20 19.5 16 21.5 12 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M20 5C20 10.5 8 10.5 8 16C8 19.5 12 21.5 16 23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <path d="M9.8 8.5H18.2M10.2 19.5H17.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
        </svg>
      );
    case 'bighistory':
      // Expanding concentric cosmic thresholds & star core
      return (
        <svg viewBox="0 0 28 28" fill="none" className={className} aria-hidden="true">
          <circle cx="14" cy="14" r="10" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2.5" opacity="0.45" />
          <circle cx="14" cy="14" r="6" stroke="currentColor" strokeWidth="1.7" opacity="0.75" />
          <path d="M14 9.5V18.5M9.5 14H18.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <circle cx="14" cy="14" r="2.2" fill="currentColor" />
        </svg>
      );
  }
};
