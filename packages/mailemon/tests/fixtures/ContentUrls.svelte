<script lang="ts">
	import { Body, Button, Img, Link, Raw, WithUrl } from "../../src/index.ts";
</script>

<Body label="Urls">
	<WithUrl base="https://cdn.example.com/" parameters="utm_source=email">
		<Raw html={'<img src="a.png" srcset="a.png 1x, b.png 2x" alt="">'} />
		<WithUrl parameters="utm_campaign=inner">
			<Link href="https://example.com/inner">Inner</Link>
		</WithUrl>
		<Button href="sessions/night?group=public#reserve" width={200} height={44}>Reserve</Button>
		<Raw html={'<!--[if mso]><v:roundrect href="book#now"></v:roundrect><![endif]-->'} />
		<Link href="#section">Anchor</Link>
		<Img src="https://images.example.com/full.png" alt="" />
	</WithUrl>
</Body>
