export type Crumb = {
	label: string | number;
	href?: string;
};

type Props = {
	items: readonly Crumb[];
	label?: string;
	ariaLabel?: string;
};

/** Semantic ordered-list breadcrumbs that hide slash dividers from screen readers. */
export default function Breadcrumbs({ items, label, ariaLabel = 'Breadcrumb' }: Props) {
	return (
		<nav className="crumbs" aria-label={label ?? ariaLabel}>
			<ol>
				{items.map((item, index) => {
					const isLast = index === items.length - 1;
					return (
						<li key={`${item.label}-${index}`}>
							{index > 0 ? <span aria-hidden="true">/</span> : null}
							{item.href && !isLast ? (
								<a href={item.href}>{item.label}</a>
							) : (
								<span aria-current={isLast ? 'page' : undefined}>{item.label}</span>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
