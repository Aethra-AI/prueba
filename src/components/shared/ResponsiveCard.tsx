import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface ResponsiveCardProps {
  title?: string;
  children: ReactNode;
  className?: string;
  headerActions?: ReactNode;
  onClick?: () => void;
  hoverable?: boolean;
}

export function ResponsiveCard({ 
  title, 
  children, 
  className,
  headerActions,
  onClick,
  hoverable = false
}: ResponsiveCardProps) {
  return (
    <Card 
      className={cn(
        "w-full transition-all duration-200 flex flex-col h-full overflow-hidden",
        hoverable && "hover:shadow-md hover:scale-[1.02] cursor-pointer",
        onClick && "cursor-pointer hover:shadow-md",
        className
      )}
      onClick={onClick}
    >
      {(title || headerActions) && (
        <CardHeader className="pb-3 flex-shrink-0">
          <div className="flex items-center justify-between">
            {title && (
              <CardTitle className="text-sm md:text-base font-medium truncate">
                {title}
              </CardTitle>
            )}
            {headerActions && (
              <div className="flex items-center gap-2 flex-shrink-0">
                {headerActions}
              </div>
            )}
          </div>
        </CardHeader>
      )}
      <CardContent className="pt-0 flex-1 flex flex-col overflow-hidden">
        {children}
      </CardContent>
    </Card>
  );
}
