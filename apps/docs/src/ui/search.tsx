"use client";
import { useRouter } from "fumadocs-core/framework";
import {
	useFlexsearchStatic,
	type FlexsearchStaticOptions,
} from "fumadocs-core/search/client/flexsearch-static";
import {
	SearchDialog as Dialog,
	SearchDialogClose,
	SearchDialogContent,
	SearchDialogFooter,
	SearchDialogHeader,
	SearchDialogIcon,
	SearchDialogInput,
	SearchDialogList,
	SearchDialogListItem,
	SearchDialogOverlay,
	useSearch,
	type SearchItemType,
	type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import {
	AlignLeft,
	BookOpen,
	Braces,
	FileText,
	Hash,
	ListChecks,
	MousePointerClick,
	Moon,
	Table2,
} from "lucide-react";
import type { ReactNode } from "react";

const suggestions: {
	url: string;
	title: string;
	section: string;
	icon: ReactNode;
}[] = [
	{
		url: "/tutorials/first-email",
		title: "Build your first email",
		section: "Tutorials",
		icon: <BookOpen />,
	},
	{
		url: "/components/button",
		title: "Button",
		section: "Components",
		icon: <MousePointerClick />,
	},
	{
		url: "/guides/dark-mode",
		title: "Configure dark mode",
		section: "Guides",
		icon: <Moon />,
	},
	{
		url: "/testing/check-in-ci",
		title: "Run email checks in CI",
		section: "Testing",
		icon: <ListChecks />,
	},
	{
		url: "/reference/render-api",
		title: "render()",
		section: "Reference",
		icon: <Braces />,
	},
];

type Props = SharedProps & FlexsearchStaticOptions;

const plainText = (markdown: string): string =>
	markdown
		.replaceAll(/\]\([^)]*\)/g, "]")
		.replaceAll(/^>\s?/gm, "")
		.replaceAll(/[`*_[\]]/g, "")
		.replaceAll(/[#|]/g, " ")
		.replaceAll(/\s+/g, " ")
		.trim();

const escapeRegExp = (text: string): string =>
	text.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Highlighted({ text, query }: { text: string; query: string }) {
	const terms = query
		.split(/\s+/)
		.filter((term) => term.length > 1)
		.map(escapeRegExp);
	if (terms.length === 0) return text;
	const parts = text.split(new RegExp(`(${terms.join("|")})`, "gi"));
	return parts.map((part, index) =>
		index % 2 === 1 ? <mark key={index}>{part}</mark> : part,
	);
}

const resultIcon = (item: SearchItemType, inTable: boolean): ReactNode => {
	if (inTable) return <Table2 />;
	if (item.type === "page") return <FileText />;
	if (item.type === "heading") return <Hash />;
	return <AlignLeft />;
};

function ResultItem({
	item,
	onClick,
	inTable,
}: {
	item: SearchItemType;
	onClick: () => void;
	inTable: boolean;
}) {
	const { search } = useSearch();
	if (item.type === "action")
		return (
			<SearchDialogListItem
				item={item}
				onClick={onClick}
				className="search-item"
			/>
		);
	return (
		<SearchDialogListItem item={item} onClick={onClick} className="search-item">
			<span
				className={`search-result search-result-${inTable ? "text" : item.type}`}
			>
				{resultIcon(item, inTable)}
				<span className="search-result-label">
					{"hastContent" in item ? (
						<Highlighted text={plainText(item.content)} query={search} />
					) : (
						item.content
					)}
				</span>
			</span>
		</SearchDialogListItem>
	);
}

export function SearchDialog({ from, locale, ...props }: Props) {
	const router = useRouter();
	const defaultItems: SearchItemType[] = suggestions.map((suggestion) => ({
		id: suggestion.url,
		type: "action",
		node: (
			<span className="search-suggestion">
				{suggestion.icon}
				<span>{suggestion.title}</span>
				<span className="search-suggestion-section">{suggestion.section}</span>
			</span>
		),
		onSelect: () => router.push(suggestion.url),
	}));

	return (
		<Dialog {...props} {...useFlexsearchStatic({ from, locale })}>
			<SearchDialogOverlay className="search-overlay" />
			<SearchDialogContent className="search-content">
				<SearchDialogHeader className="search-header">
					<SearchDialogIcon />
					<SearchDialogInput placeholder="Search the docs" />
					<SearchDialogClose className="search-key">Esc</SearchDialogClose>
				</SearchDialogHeader>
				<SearchDialogList
					className="search-list"
					defaultItems={defaultItems}
					Table={({ table, onSelect }) => {
						const [first] = table.rows;
						return first === undefined ? null : (
							<ResultItem
								item={first}
								onClick={() => onSelect(first)}
								inTable
							/>
						);
					}}
					Item={({ item, onClick }) => (
						<ResultItem item={item} onClick={onClick} inTable={false} />
					)}
				/>
				<SearchDialogFooter className="search-footer">
					<span>
						<kbd>↑</kbd>
						<kbd>↓</kbd>
						to move
					</span>
					<span>
						<kbd>↵</kbd>
						to open
					</span>
					<span>
						<kbd>Esc</kbd>
						to close
					</span>
				</SearchDialogFooter>
			</SearchDialogContent>
		</Dialog>
	);
}
