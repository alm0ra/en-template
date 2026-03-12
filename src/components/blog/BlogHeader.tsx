// BlogHeader - shared sticky header for blog pages (matches shop header style)
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, X, ShoppingCart } from 'lucide-react';
import { UserMenu } from '@/components/auth/UserMenu';
import { cn } from '@/lib/utils';

interface BlogHeaderProps {
  showSearch?: boolean;
  onSearch?: (query: string) => void;
  searchValue?: string;
  className?: string;
}

export function BlogHeader({ showSearch = false, onSearch, searchValue = '', className }: BlogHeaderProps) {
  const navigate = useNavigate();

  return (
    <header className={cn('sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b', className)}>
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-14 gap-4">
          {/* Left: nav */}
          <div className="flex items-center gap-3 shrink-0">
            <button onClick={() => navigate('/')} className="text-lg font-bold">
              Blog
            </button>
            <Link
              to="/shop"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
            >
              Shop
            </Link>
          </div>

          {/* Center: search */}
          {showSearch && onSearch && (
            <div className="flex-1 max-w-md relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                value={searchValue}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Search articles..."
                className="pl-9 h-9 text-sm"
              />
              {searchValue && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
                  onClick={() => onSearch('')}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          )}

          {/* Right: actions */}
          <div className="flex items-center gap-1 shrink-0">
            <Button variant="ghost" size="icon" onClick={() => navigate('/shop')}>
              <ShoppingCart className="h-5 w-5" />
            </Button>
            <UserMenu />
          </div>
        </div>
      </div>
    </header>
  );
}

export default BlogHeader;
