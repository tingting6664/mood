import { useState } from 'react';
import { MoonStar } from 'lucide-react';
import { AVATAR_ASSETS } from '@/src/data/islandData';
import type { AvatarKey } from '@/src/types/island';

interface AvatarProps {
  avatarKey: AvatarKey;
  size?: 'sm' | 'md';
  altOverride?: string;
}

export function Avatar({ avatarKey, size = 'md', altOverride }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const asset = AVATAR_ASSETS[avatarKey] ?? AVATAR_ASSETS.otter;
  const dimension = size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';

  if (failed) {
    return (
      <div
        className={`${dimension} shrink-0 rounded-full bg-light-surface-container-high border border-light-outline-variant/40 flex items-center justify-center text-light-primary`}
        aria-label={altOverride ?? asset.alt}
      >
        <MoonStar className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div
      className={`${dimension} shrink-0 rounded-full overflow-hidden bg-light-surface-container border border-light-outline-variant/40`}
    >
      <img
        src={asset.src}
        alt={altOverride ?? asset.alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${asset.insetCrop ? 'scale-[1.24]' : 'scale-[1.06]'}`}
      />
    </div>
  );
}
