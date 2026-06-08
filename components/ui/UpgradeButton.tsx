'use client';

import React from 'react';
import Button from './Button';
import { useToast } from './Toast';

interface UpgradeButtonProps {
  className?: string;
}

export default function UpgradeButton({ className = '' }: UpgradeButtonProps) {
  const { showToast } = useToast();

  const handleUpgrade = () => {
    showToast('Pro Plan subscription checkout is coming soon!', 'info');
  };

  return (
    <Button
      variant="primary"
      onClick={handleUpgrade}
      className={className}
    >
      Upgrade to Pro
    </Button>
  );
}
