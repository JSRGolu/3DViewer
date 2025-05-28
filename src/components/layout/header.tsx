
"use client";

import { Box } from 'lucide-react';
import type React from 'react';

const Header: React.FC = () => {
  return (
    <div className="absolute top-4 left-4 p-3 bg-card/70 backdrop-blur-sm rounded-lg shadow-md z-20">
      <h1 className="text-xl font-semibold text-card-foreground flex items-center">
        <Box className="mr-2 h-6 w-6 text-primary" />
        3DViewer
      </h1>
    </div>
  );
};

export default Header;
