<svelte:options css="injected" />

<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";

	let {
		as = "h1",
		class: className,
		children,
		...rest
	}: HTMLAttributes<HTMLHeadingElement> & {
		/** Heading level. Defaults to `h1`. */
		as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
	} = $props();
</script>

<svelte:element this={as} {...rest} class={["heading", as, className]}>
	{@render children?.()}
</svelte:element>

<style>
	.heading {
		margin: 0 0 16px;
		font-family: var(
			--mailemon-font,
			-apple-system,
			BlinkMacSystemFont,
			"Segoe UI",
			Roboto,
			Helvetica,
			Arial,
			sans-serif
		);
		font-weight: 700;
		color: var(--mailemon-ink, #1a1a1a);
	}

	.h1 {
		font-size: 32px;
		line-height: 40px;
	}

	.h2 {
		font-size: 24px;
		line-height: 32px;
	}

	.h3 {
		font-size: 20px;
		line-height: 28px;
	}

	.h4 {
		font-size: 18px;
		line-height: 26px;
	}

	.h5 {
		font-size: 16px;
		line-height: 24px;
	}

	.h6 {
		font-size: 14px;
		line-height: 20px;
	}
</style>
