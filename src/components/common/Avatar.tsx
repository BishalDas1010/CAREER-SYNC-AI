import { useState } from 'react';
import userAvatarUrl from '../../assets/images/avatar_career_user_1795769371397.jpg';

interface AvatarProps {
  name: string;
  size?: 'md' | 'lg';
}

export function Avatar({ name, size = 'md' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className={`avatar${size === 'lg' ? ' lg' : ''}`} aria-label={name}>
      {!imgFailed ? (
        <img
          src={userAvatarUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span>{initials || 'CS'}</span>
      )}
    </div>
  );
}
