import React from 'react';
import { Award, Building2, Landmark, Megaphone, Users } from 'lucide-react';
import type { Institution } from '../types/portal';

interface PageBannerProps {
  kicker: string;
  title: string;
  subtitle?: string;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  kicker,
  title,
  subtitle,
}) => {
  return (
    <section className="bg-[#F6F7F5] border-b border-[#D9DDD8]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#991B1B]">
          {kicker}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141A16] mt-2 text-balance max-w-3xl">
          {title}
        </h1>
        {subtitle && (
          <p className="text-base text-[#4A534C] leading-relaxed mt-3 max-w-2xl">
            {subtitle}
          </p>
        )}
        <div className="w-16 h-0.5 bg-[#B48A3E] mt-6" aria-hidden="true" />
      </div>
    </section>
  );
};

export const DepartmentIcon: React.FC<{
  iconKey: Institution['iconKey'];
  className?: string;
}> = ({ iconKey, className = 'w-5 h-5 text-[#0D4A2E]' }) => {
  switch (iconKey) {
    case 'award':
      return <Award className={className} strokeWidth={1.75} />;
    case 'users':
      return <Users className={className} strokeWidth={1.75} />;
    case 'megaphone':
      return <Megaphone className={className} strokeWidth={1.75} />;
    case 'building':
      return <Building2 className={className} strokeWidth={1.75} />;
    case 'landmark':
    default:
      return <Landmark className={className} strokeWidth={1.75} />;
  }
};
