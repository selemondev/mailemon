"use client";
import { Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type View = "preview" | "code";
type Scheme = "light" | "dark";

export function EmailExample({
	src,
	children,
}: {
	src: string;
	children: ReactNode;
}) {
	const [view, setView] = useState<View>("preview");
	const [scheme, setScheme] = useState<Scheme>("light");
	const [height, setHeight] = useState(160);
	const frame = useRef<HTMLIFrameElement>(null);

	const measure = () => {
		const document = frame.current?.contentDocument;
		if (document?.readyState === "complete")
			setHeight(document.documentElement.scrollHeight);
	};

	useEffect(measure, []);

	return (
		<figure className="email-example not-prose">
			<div className="email-example-bar">
				<div
					className="email-example-switch"
					role="group"
					aria-label="Example view"
				>
					<button
						type="button"
						aria-pressed={view === "preview"}
						onClick={() => setView("preview")}
					>
						Preview
					</button>
					<button
						type="button"
						aria-pressed={view === "code"}
						onClick={() => setView("code")}
					>
						Code
					</button>
				</div>
				{view === "preview" ? (
					<div
						className="email-example-switch"
						role="group"
						aria-label="Email color scheme"
					>
						<button
							type="button"
							aria-pressed={scheme === "light"}
							aria-label="Light"
							onClick={() => setScheme("light")}
						>
							<Sun aria-hidden="true" />
						</button>
						<button
							type="button"
							aria-pressed={scheme === "dark"}
							aria-label="Dark"
							onClick={() => setScheme("dark")}
						>
							<Moon aria-hidden="true" />
						</button>
					</div>
				) : null}
			</div>
			<div className="email-example-stage" hidden={view !== "preview"}>
				<iframe
					ref={frame}
					src={scheme === "dark" ? src.replace(/\.html$/, ".dark.html") : src}
					title="Rendered email"
					style={{ height }}
					onLoad={measure}
				/>
			</div>
			<div className="email-example-code" hidden={view !== "code"}>
				{children}
			</div>
		</figure>
	);
}
