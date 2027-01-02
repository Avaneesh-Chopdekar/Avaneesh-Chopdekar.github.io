export const site = {
	name: 'Avaneesh Chopdekar',
	role: 'Full-stack developer',
	// TODO: buy avaneeshc.in, connect it to GitHub Pages, then switch url to
	// https://avaneeshc.in and regenerate static/og.png with the new hostname.
	domain: 'avaneeshc.in',
	url: 'https://avaneesh-chopdekar.github.io',
	ogImage: '/og.png',
	email: 'avaneeshchopdekar42@gmail.com',
	links: {
		github: 'https://github.com/Avaneesh-Chopdekar',
		linkedin: 'https://linkedin.com/in/avaneesh-chopdekar'
	},
	// TODO: add the real resume PDF in Week 2 (About, contact, resume).
	resumeHref: '/resume.pdf'
} as const;

export type Site = typeof site;

export const socialLinks = [
	{ id: 'github', label: 'GitHub', href: site.links.github },
	{ id: 'linkedin', label: 'LinkedIn', href: site.links.linkedin }
] as const;

export type SocialLink = (typeof socialLinks)[number];

export const workspaces = [
	{ id: 'home', shortcut: '1', label: 'Home', shortLabel: 'Home', href: '/' },
	{ id: 'projects', shortcut: '2', label: 'Projects', shortLabel: 'Projects', href: '/projects' },
	{
		id: 'case-studies',
		shortcut: '3',
		label: 'Case Studies',
		shortLabel: 'Cases',
		href: '/case-studies'
	},
	{ id: 'about', shortcut: '4', label: 'About', shortLabel: 'About', href: '/about' }
] as const;

export type Workspace = (typeof workspaces)[number];

/** The workspace a pathname belongs to (detail routes belong to their section). */
export function getActiveWorkspace(pathname: string): Workspace | undefined {
	return workspaces.find((workspace) =>
		workspace.href === '/'
			? pathname === '/'
			: pathname === workspace.href || pathname.startsWith(`${workspace.href}/`)
	);
}
