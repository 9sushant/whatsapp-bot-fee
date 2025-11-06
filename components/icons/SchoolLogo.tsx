import React from 'react';
import logoDataUri from '../../logo1 2.png';

export const SchoolLogo: React.FC<{ className?: string }> = ({ className }) => (
  <img
    src={logoDataUri}
    alt="DALIMSS School Logo"
    className={className}
  />
);
