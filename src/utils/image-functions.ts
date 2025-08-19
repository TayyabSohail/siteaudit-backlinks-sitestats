export function getVercelAvatar(id: string, initials?: string) {
  if (!initials) return `https://avatar.vercel.sh/${id}`;
  return `https://avatar.vercel.sh/${id}.svg?text=${initials}`;
}

export function getUserInitials(name: string) {
  const initials = name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase();
  return initials;
}

export function getFavicon(domain: string) {
  const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
  return faviconUrl;
}
