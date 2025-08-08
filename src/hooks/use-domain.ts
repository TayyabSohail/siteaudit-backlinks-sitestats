import { useRouter } from 'next/navigation';
import { useDomain } from '@/contexts/domain-context';

export function useDomainNavigation() {
  const { currentDomain, setCurrentDomain } = useDomain();
  const router = useRouter();

  const navigateToSection = (section: 'backlinks' | 'site-stats', subsection: string = 'overview') => {
    if (!currentDomain) return;
    
    const encodedDomain = encodeURIComponent(currentDomain);
    router.push(`/${section}/${encodedDomain}/${subsection}`);
  };

  const switchSection = (targetSection: 'backlinks' | 'site-stats', currentPath: string) => {
    if (!currentDomain) return;
    
    // Extract the subsection from current path
    const pathParts = currentPath.split('/');
    const subsection = pathParts[pathParts.length - 1] || 'overview';
    
    navigateToSection(targetSection, subsection);
  };

  const setDomainAndNavigate = (domain: string, section: 'backlinks' | 'site-stats' = 'backlinks') => {
    setCurrentDomain(domain);
    const encodedDomain = encodeURIComponent(domain);
    router.push(`/${section}/${encodedDomain}/overview`);
  };

  return {
    currentDomain,
    setCurrentDomain,
    navigateToSection,
    switchSection,
    setDomainAndNavigate,
  };
}